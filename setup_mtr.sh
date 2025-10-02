#!/usr/bin/env bash
set -euo pipefail

# ---------- Настройки/пути ----------
FRONTEND_REPO_URL="https://github.com/Yuriy1989/mtr.git"
BACKEND_REPO_URL="https://github.com/Yuriy1989/mtr-backend.git"

WORKDIR="$(pwd)"
FRONTEND_DIR="${WORKDIR}/mtr"
BACKEND_DIR="${WORKDIR}/mtr-backend"

COMPOSE_FILE="${FRONTEND_DIR}/docker-compose.yml"
FRONT_CERT_DIR="${FRONTEND_DIR}/src/utils/certs"
BACK_CERT_DIR="${BACKEND_DIR}/certs"
PGDATA_DIR="${FRONTEND_DIR}/data/postgres" # как в docker-compose

FRONTEND_HTTPS_PORT=8443
BACKEND_PORT=3001

# ---------- Проверки окружения ----------
need_cmd() { command -v "$1" >/dev/null 2>&1 || { echo "❌ Требуется команда: $1"; exit 1; }; }
need_cmd git
need_cmd docker

if ! docker compose version >/dev/null 2>&1; then
  echo "❌ Нужен Docker Compose V2 (команда 'docker compose'). Обнови Docker Desktop/Engine."
  exit 1
fi

# ---------- Клон/обновление репозиториев ----------
clone_or_pull () {
  local url="$1" dir="$2"
  if [ -d "$dir/.git" ]; then
    echo "➡️  Репозиторий уже есть: $dir — делаю git pull"
    git -C "$dir" pull --rebase --autostash
  else
    echo "⬇️  Клонирую $url в $dir"
    git clone "$url" "$dir"
  fi
}
clone_or_pull "$FRONTEND_REPO_URL" "$FRONTEND_DIR"
clone_or_pull "$BACKEND_REPO_URL" "$BACKEND_DIR"

# ---------- .env backend ----------
echo "────────────────────────────────────────"
echo "Подключение к PostgreSQL:"
read -r -p "Использовать ВАШУ внешнюю БД PostgreSQL? (y/N): " USE_EXTERNAL_DB
USE_EXTERNAL_DB=${USE_EXTERNAL_DB:-N}

DB_HOST="db"
DB_PORT="5432"
DB_USER="admin"
DB_NAME="mtr_project"
DB_PASS=""
JWT_SECRET=""
JWT_REFRESH_SECRET=""

gen_hex () { openssl rand -hex 32; }
gen_b64 () { openssl rand -base64 24; }

if [[ "$USE_EXTERNAL_DB" =~ ^[Yy]$ ]]; then
  read -r -p "Адрес сервера БД (host): " DB_HOST
  read -r -p "Порт БД (по умолчанию 5432): " DB_PORT_IN
  DB_PORT=${DB_PORT_IN:-5432}
  read -r -p "Логин (default: admin): " DB_USER_IN
  DB_USER=${DB_USER_IN:-admin}
  read -r -s -p "Пароль: " DB_PASS; echo
else
  # Локальная БД в docker — генерируем пароль
  DB_PASS="$(gen_b64)"
fi

JWT_SECRET="$(gen_hex)"
JWT_REFRESH_SECRET="$(gen_hex)"

mkdir -p "$BACKEND_DIR"
cat > "${BACKEND_DIR}/.env" <<EOF
DATABASE_TYPE=postgres
DATABASE_HOST=${DB_HOST}
DATABASE_PORT=${DB_PORT}
DATABASE_USERNAME=${DB_USER}
DATABASE_PASSWORD=${DB_PASS}
DATABASE_NAME=${DB_NAME}
PORT=${BACKEND_PORT}
JWT_SECRET=${JWT_SECRET}
JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
EOF
echo "✅ Сгенерирован ${BACKEND_DIR}/.env"

# ---------- Сертификаты ----------
echo "────────────────────────────────────────"
echo "TLS/HTTPS сертификаты:"
echo "Ожидаемые пути:"
echo "  frontend: ${FRONT_CERT_DIR}/localhost.pem"
echo "            ${FRONT_CERT_DIR}/localhost-key.pem"
echo "  backend : ${BACK_CERT_DIR}/localhost.pem"
echo "            ${BACK_CERT_DIR}/localhost-key.pem"
read -r -p "Сертификаты уже подложены по указанным путям? (y/N): " HAVE_CERTS
HAVE_CERTS=${HAVE_CERTS:-N}

ensure_mkcert() {
  if command -v mkcert >/dev/null 2>&1; then return; fi
  echo "🔧 Устанавливаю mkcert..."

  UNAME="$(uname -s)"
  if [[ "$UNAME" == "Darwin" ]]; then
    if ! command -v brew >/dev/null 2>&1; then
      echo "❌ Homebrew не найден. Поставь brew или установи mkcert вручную."
      exit 1
    fi
    brew install mkcert nss
    return
  fi

  if [[ "$UNAME" == "Linux" ]]; then
    # Попытка установить инструменты NSS (название пакета отличается на дистрибутивах)
    if command -v apt-get >/dev/null 2>&1; then
      # ALT Linux, Debian, Ubuntu (apt-rpm/apt-deb) — пробуем оба названия
      sudo apt-get update || true
      sudo apt-get install -y nss-tools || sudo apt-get install -y libnss3-tools || true
    elif command -v dnf >/dev/null 2>&1; then
      sudo dnf install -y nss-tools || true
    elif command -v zypper >/dev/null 2>&1; then
      sudo zypper --non-interactive in mozilla-nss-tools || true
    elif command -v pacman >/dev/null 2>&1; then
      sudo pacman -Sy --noconfirm nss || true
    fi

    # Скачиваем бинарник mkcert
    TMP_BIN="$(mktemp)"
    curl -fsSL "https://github.com/FiloSottile/mkcert/releases/latest/download/mkcert-$(uname -s | tr '[:upper:]' '[:lower:]')-amd64" -o "$TMP_BIN"
    chmod +x "$TMP_BIN"
    sudo mv "$TMP_BIN" /usr/local/bin/mkcert

    return
  fi

  echo "❌ Неподдерживаемая ОС для автоустановки mkcert. Установи вручную или используй OpenSSL (вариант A)."
  exit 1
}

gen_localhost_cert () {
  local target_dir="$1"
  mkdir -p "$target_dir"
  (cd "$target_dir"
    mkcert -install || true
    mkcert -key-file localhost-key.pem -cert-file localhost.pem localhost 127.0.0.1 ::1
  )
}

if [[ "$HAVE_CERTS" =~ ^[Yy]$ ]]; then
  echo "✅ Используем существующие сертификаты."
else
  ensure_mkcert
  echo "🔐 Генерирую self-signed сертификаты для localhost..."
  gen_localhost_cert "$FRONT_CERT_DIR"
  gen_localhost_cert "$BACK_CERT_DIR"
  echo "✅ Сертификаты созданы."
fi

# ---------- docker-compose: выбор профиля ----------
echo "────────────────────────────────────────"
echo "Стартую контейнеры…"
pushd "$FRONTEND_DIR" >/dev/null

mkdir -p "$PGDATA_DIR"

if [[ "$USE_EXTERNAL_DB" =~ ^[Yy]$ ]]; then
  # Внешняя БД: профиль localdb НЕ включаем
  docker compose -f "$COMPOSE_FILE" up -d --build
else
  # Локальная БД в контейнере
  docker compose -f "$COMPOSE_FILE" --profile localdb up -d --build

  echo "⏳ Жду готовности PostgreSQL…"
  # простая проверка по healthy (healthcheck в compose)
  for i in {1..30}; do
    state=$(docker compose ps --format json | jq -r '.[] | select(.Service=="db") | .State' 2>/dev/null || true)
    if [[ "$state" == "running" || "$state" == "healthy" ]]; then break; fi
    sleep 2
  done
fi

# небольшая пауза для backend
sleep 3
docker compose ps

popd >/dev/null

# ---------- Вывод итоговой информации ----------
echo "────────────────────────────────────────"
FRONT_URL="https://localhost:${FRONTEND_HTTPS_PORT}"
BACK_HTTP_URL="http://localhost:${BACKEND_PORT}"
BACK_HTTPS_URL="https://localhost:${BACKEND_PORT}"

echo "✅ Готово!"
echo "Фронтенд:  ${FRONT_URL}"
echo "Бэкенд:    ${BACK_HTTP_URL}  (если бэкенд поднят по HTTP)"
echo "           ${BACK_HTTPS_URL} (если бэкенд поднят по HTTPS)"
if [[ ! "$USE_EXTERNAL_DB" =~ ^[Yy]$ ]]; then
  echo "Каталог данных PostgreSQL (на хосте): ${PGDATA_DIR}"
fi
