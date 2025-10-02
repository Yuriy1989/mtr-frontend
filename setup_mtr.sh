#!/usr/bin/env bash
# setup_mtr.sh — подготовка и запуск MTR через Docker Compose (OpenSSL-only)
# - Клонирует репозитории фронта/бэка
# - Спрашивает про внешнюю БД или локальную
# - Генерирует .env для backend и .env для docker-compose (во фронте)
# - Создаёт TLS-сертификаты через OpenSSL в нужных путях
# - Гарантирует, что docker-демон запущен; при необходимости использует sudo
# - Запускает стек и печатает итоговые ссылки/пути

set -euo pipefail

# ------------------- Пути и порты -------------------
FRONTEND_REPO_URL="https://github.com/Yuriy1989/mtr.git"
BACKEND_REPO_URL="https://github.com/Yuriy1989/mtr-backend.git"

WORKDIR="$(pwd)"
FRONTEND_DIR="${WORKDIR}/mtr"
BACKEND_DIR="${WORKDIR}/mtr-backend"
COMPOSE_FILE="${FRONTEND_DIR}/docker-compose.yml"

PGDATA_DIR="${FRONTEND_DIR}/data/postgres"   # данные Postgres на ХОСТЕ
FRONTEND_HTTPS_PORT=8443
BACKEND_PORT=3001

FRONT_CERT_DIR="${FRONTEND_DIR}/src/utils/certs"
BACK_CERT_DIR="${BACKEND_DIR}/certs"
FRONT_CERT="${FRONT_CERT_DIR}/localhost.pem"
FRONT_KEY="${FRONT_CERT_DIR}/localhost-key.pem"
BACK_CERT="${BACK_CERT_DIR}/localhost.pem"
BACK_KEY="${BACK_CERT_DIR}/localhost-key.pem"

# ------------------- Проверки и хелперы -------------------
need_cmd() { command -v "$1" >/dev/null 2>&1 || { echo "❌ Требуется команда: $1"; exit 1; }; }
need_cmd git
need_cmd docker
need_cmd openssl

DOCKER="docker"

ensure_docker_running() {
  # Если docker уже работает без sudo — отлично
  if $DOCKER info >/dev/null 2>&1; then return; fi

  # Пытаемся стартовать демон через systemd
  if command -v systemctl >/dev/null 2>&1; then
    if ! systemctl is-active --quiet docker; then
      echo "🛠  Запускаю docker-демон…"
      if command -v sudo >/dev/null 2>&1; then
        sudo systemctl enable --now docker || true
      else
        systemctl start docker || true
      fi
    fi
  fi

  # Проверяем снова без sudo
  if $DOCKER info >/dev/null 2>&1; then return; fi

  # Пробуем работать через sudo docker …
  if command -v sudo >/dev/null 2>&1; then
    if sudo docker info >/dev/null 2>&1; then
      DOCKER="sudo docker"
      return
    fi
  fi

  echo "❌ Docker-демон не запущен или недоступен. Запусти: 'sudo systemctl enable --now docker' и повтори."
  exit 1
}

ensure_compose_v2() {
  if ! $DOCKER compose version >/dev/null 2>&1; then
    echo "❌ Нужен Docker Compose V2 (команда 'docker compose'). Обнови Docker."
    exit 1
  fi
}

clone_or_pull () {
  local url="$1" dir="$2"
  if [ -d "$dir/.git" ]; then
    echo "➡️  Обновляю $dir"
    git -C "$dir" pull --rebase --autostash
  else
    echo "⬇️  Клонирую $url → $dir"
    git clone "$url" "$dir"
  fi
}

gen_hex () { openssl rand -hex 32; }
gen_b64 () { openssl rand -base64 24; }

gen_selfsigned_openssl () {
  local target_dir="$1"
  local key_path="$2"
  local cert_path="$3"
  mkdir -p "$target_dir"
  openssl req -x509 -newkey rsa:2048 -nodes \
    -keyout "$key_path" \
    -out "$cert_path" \
    -days 365 \
    -subj "/CN=localhost" >/dev/null 2>&1
  echo "   ↳ Создано: $cert_path"
  echo "   ↳ Создано: $key_path"
}

# ------------------- Клон/обновление репозиториев -------------------
clone_or_pull "$FRONTEND_REPO_URL" "$FRONTEND_DIR"
clone_or_pull "$BACKEND_REPO_URL" "$BACKEND_DIR"

# ------------------- Выбор БД и .env backend -------------------
echo "────────────────────────────────────────"
echo "Подключение к PostgreSQL:"
read -r -p "Использовать ВАШУ внешнюю БД PostgreSQL? (y/N): " USE_EXTERNAL_DB
USE_EXTERNAL_DB=${USE_EXTERNAL_DB:-N}

DB_HOST="db"
DB_PORT="5432"
DB_USER="admin"
DB_NAME="mtr_project"
DB_PASS=""
JWT_SECRET="$(gen_hex)"
JWT_REFRESH_SECRET="$(gen_hex)"

if [[ "$USE_EXTERNAL_DB" =~ ^[Yy]$ ]]; then
  read -r -p "Адрес сервера БД (host): " DB_HOST
  read -r -p "Порт БД (по умолчанию 5432): " DB_PORT_IN
  DB_PORT=${DB_PORT_IN:-5432}
  read -r -p "Логин (default: admin): " DB_USER_IN
  DB_USER=${DB_USER_IN:-admin}
  read -r -s -p "Пароль: " DB_PASS; echo
else
  DB_PASS="$(gen_b64)"    # для локальной DB в контейнере
fi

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
echo "✅ Создан backend .env: ${BACKEND_DIR}/.env"

# ------------------- Сертификаты (OpenSSL) -------------------
echo "────────────────────────────────────────"
echo "TLS/HTTPS сертификаты (создам недостающие):"
echo "  frontend: ${FRONT_CERT}"
echo "            ${FRONT_KEY}"
echo "  backend : ${BACK_CERT}"
echo "            ${BACK_KEY}"
read -r -p "Сертификаты уже подложены по указанным путям? (y/N): " HAVE_CERTS
HAVE_CERTS=${HAVE_CERTS:-N}

if [[ ! -f "$FRONT_CERT" || ! -f "$FRONT_KEY" ]]; then
  gen_selfsigned_openssl "$FRONT_CERT_DIR" "$FRONT_KEY" "$FRONT_CERT"
fi
if [[ ! -f "$BACK_CERT" || ! -f "$BACK_KEY" ]]; then
  gen_selfsigned_openssl "$BACK_CERT_DIR" "$BACK_KEY" "$BACK_CERT"
fi
echo "✅ Сертификаты готовы."

# ------------------- Docker готовность -------------------
ensure_docker_running
ensure_compose_v2

# ------------------- .env для docker-compose (во фронте) -------------------
# Это убирает WARN про DATABASE_PASSWORD и гарантирует старт db
COMPOSE_ENV="${FRONTEND_DIR}/.env"
{
  echo "DATABASE_USERNAME=${DB_USER}"
  echo "DATABASE_PASSWORD=${DB_PASS}"
} > "$COMPOSE_ENV"
echo "✅ Создан compose .env: ${COMPOSE_ENV}"

# ------------------- Запуск контейнеров -------------------
echo "────────────────────────────────────────"
echo "Запуск контейнеров…"
pushd "$FRONTEND_DIR" >/dev/null
mkdir -p "$PGDATA_DIR"

if [[ "$USE_EXTERNAL_DB" =~ ^[Yy]$ ]]; then
  $DOCKER compose -f "$COMPOSE_FILE" up -d --build
else
  $DOCKER compose -f "$COMPOSE_FILE" --profile localdb up -d --build

  echo "⏳ Ожидание готовности PostgreSQL…"
  # ждём готовности db (до 60 сек)
  for i in {1..60}; do
    if $DOCKER compose exec -T db pg_isready -U "${DB_USER}" -d "${DB_NAME}" >/dev/null 2>&1; then
      echo "✅ PostgreSQL готов."
      break
    fi
    sleep 1
    if [ "$i" -eq 60 ]; then
      echo "⚠️  Не дождались готовности PostgreSQL — продолжаю, backend может стартовать дольше."
    fi
  done
fi

sleep 3
$DOCKER compose ps
popd >/dev/null

# ------------------- Итоги -------------------
echo "────────────────────────────────────────"
FRONT_URL="https://localhost:${FRONTEND_HTTPS_PORT}"
BACK_HTTP_URL="http://localhost:${BACKEND_PORT}"
BACK_HTTPS_URL="https://localhost:${BACKEND_PORT}"

echo "✅ Готово!"
echo "Фронтенд:  ${FRONT_URL}"
echo "Бэкенд:    ${BACK_HTTP_URL}  (если backend по HTTP)"
echo "           ${BACK_HTTPS_URL} (если backend по HTTPS)"
if [[ ! "$USE_EXTERNAL_DB" =~ ^[Yy]$ ]]; then
  echo "Каталог данных PostgreSQL (на хосте): ${PGDATA_DIR}"
fi

echo "ℹ️  Подсказки:"
echo "   • Перезапуск (локальная БД): (cd ${FRONTEND_DIR} && ${DOCKER} compose down && ${DOCKER} compose --profile localdb up -d)"
echo "   • Логи backend:              (cd ${FRONTEND_DIR} && ${DOCKER} compose logs -f backend)"
echo "   • Логи db:                   (cd ${FRONTEND_DIR} && ${DOCKER} compose logs -f db)"
