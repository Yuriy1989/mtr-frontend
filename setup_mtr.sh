#!/usr/bin/env bash
# setup_mtr.sh — подготовка и запуск MTR через Docker Compose
# - Клонирует репозитории фронта/бэка
# - Спрашивает про внешнюю БД или локальную
# - Генерирует .env для backend
# - Проверяет/создаёт TLS сертификаты (OpenSSL) в ожидаемых путях
# - Запускает docker compose (с профилем localdb или без)
# - Показывает итоговые ссылки и путь к данным PostgreSQL на хосте

set -euo pipefail

# ------------------- Настройки путей/портов -------------------
FRONTEND_REPO_URL="https://github.com/Yuriy1989/mtr.git"
BACKEND_REPO_URL="https://github.com/Yuriy1989/mtr-backend.git"

WORKDIR="$(pwd)"
FRONTEND_DIR="${WORKDIR}/mtr"
BACKEND_DIR="${WORKDIR}/mtr-backend"

COMPOSE_FILE="${FRONTEND_DIR}/docker-compose.yml"

# Где храним данные PostgreSQL на ХОСТЕ (вне контейнера)
PGDATA_DIR="${FRONTEND_DIR}/data/postgres"

# Порты публикации
FRONTEND_HTTPS_PORT=8443
BACKEND_PORT=3001

# Пути сертификатов (обязательные имена/локации)
FRONT_CERT_DIR="${FRONTEND_DIR}/src/utils/certs"
BACK_CERT_DIR="${BACKEND_DIR}/certs"
FRONT_CERT="${FRONT_CERT_DIR}/localhost.pem"
FRONT_KEY="${FRONT_CERT_DIR}/localhost-key.pem"
BACK_CERT="${BACK_CERT_DIR}/localhost.pem"
BACK_KEY="${BACK_CERT_DIR}/localhost-key.pem"

# ------------------- Утилиты и проверки -------------------
need_cmd() { command -v "$1" >/dev/null 2>&1 || { echo "❌ Требуется команда: $1"; exit 1; }; }

need_cmd git
need_cmd docker
need_cmd openssl

if ! docker compose version >/dev/null 2>&1; then
  echo "❌ Нужен Docker Compose V2 (команда 'docker compose'). Обновите Docker."
  exit 1
fi

# ------------------- Клон или обновление репозиториев -------------------
clone_or_pull () {
  local url="$1" dir="$2"
  if [ -d "$dir/.git" ]; then
    echo "➡️  Репозиторий найден: $dir — выполняю git pull"
    git -C "$dir" pull --rebase --autostash
  else
    echo "⬇️  Клонирую $url → $dir"
    git clone "$url" "$dir"
  fi
}

clone_or_pull "$FRONTEND_REPO_URL" "$FRONTEND_DIR"
clone_or_pull "$BACKEND_REPO_URL" "$BACKEND_DIR"

# ------------------- Выбор БД и генерация .env для backend -------------------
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
  # Локальная БД в контейнере — сгенерируем пароль
  DB_PASS="$(gen_b64)"
fi

JWT_SECRET="$(gen_hex)"
JWT_REFRESH_SECRET="$(gen_hex)"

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

echo "✅ Сгенерирован файл окружения: ${BACKEND_DIR}/.env"

# ------------------- Сертификаты (OpenSSL) -------------------
echo "────────────────────────────────────────"
echo "TLS/HTTPS сертификаты:"
echo "Ожидаемые пути:"
echo "  frontend: ${FRONT_CERT}"
echo "            ${FRONT_KEY}"
echo "  backend : ${BACK_CERT}"
echo "            ${BACK_KEY}"
read -r -p "Сертификаты уже подложены по указанным путям? (y/N): " HAVE_CERTS
HAVE_CERTS=${HAVE_CERTS:-N}

gen_selfsigned_openssl () {
  local target_dir="$1"
  local key_path="$2"
  local cert_path="$3"

  mkdir -p "$target_dir"
  # Простой самоподписанный сертификат для CN=localhost
  openssl req -x509 -newkey rsa:2048 -nodes \
    -keyout "$key_path" \
    -out "$cert_path" \
    -days 365 \
    -subj "/CN=localhost" >/dev/null 2>&1

  echo "   ↳ Создано: $cert_path"
  echo "   ↳ Создано: $key_path"
}

if [[ "$HAVE_CERTS" =~ ^[Yy]$ ]]; then
  # Дополнительная проверка наличия файлов
  for f in "$FRONT_CERT" "$FRONT_KEY" "$BACK_CERT" "$BACK_KEY"; do
    if [ ! -f "$f" ]; then
      echo "⚠️  Файл $f не найден — будет создан автоматически."
    fi
  done
fi

# Создадим недостающие сертификаты
[ -f "$FRONT_CERT" ] && [ -f "$FRONT_KEY" ] || gen_selfsigned_openssl "$FRONT_CERT_DIR" "$FRONT_KEY" "$FRONT_CERT"
[ -f "$BACK_CERT" ]  && [ -f "$BACK_KEY" ]  || gen_selfsigned_openssl "$BACK_CERT_DIR"  "$BACK_KEY"  "$BACK_CERT"

echo "✅ Сертификаты готовы."

# ------------------- Запуск docker compose -------------------
echo "────────────────────────────────────────"
echo "Запуск контейнеров…"

pushd "$FRONTEND_DIR" >/dev/null
mkdir -p "$PGDATA_DIR"

if [[ "$USE_EXTERNAL_DB" =~ ^[Yy]$ ]]; then
  # Без локальной БД
  docker compose -f "$COMPOSE_FILE" up -d --build
else
  # С локальной БД
  docker compose -f "$COMPOSE_FILE" --profile localdb up -d --build

  echo "⏳ Ожидание готовности PostgreSQL…"
  # Ждём, пока pg_isready не вернёт 0 (max ~60 сек)
  for i in {1..60}; do
    if docker compose exec -T db pg_isready -U "${DB_USER}" -d "${DB_NAME}" >/dev/null 2>&1; then
      echo "✅ PostgreSQL готов."
      break
    fi
    sleep 1
    if [ "$i" -eq 60 ]; then
      echo "⚠️  Не дождались готовности PostgreSQL — продолжаем, но backend может стартовать дольше."
    fi
  done
fi

# Небольшая пауза на старт backend
sleep 3
docker compose ps
popd >/dev/null

# ------------------- Итоговая информация -------------------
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
echo "   • Перезапуск:   (cd ${FRONTEND_DIR} && docker compose down && docker compose --profile localdb up -d)  # с локальной БД"
echo "   • Логи backend: (cd ${FRONTEND_DIR} && docker compose logs -f backend)"
echo "   • Логи db:      (cd ${FRONTEND_DIR} && docker compose logs -f db)"
