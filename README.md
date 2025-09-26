# Подготовка к запуску

### Установка сертификатов
1. В корте проекта создать папку certs/ и выполнить:
Linux: установить libnss3-tools, затем скачать релиз с GitHub и добавь в PATH → mkcert -install
`mkcert -key-file certs/localhost-key.pem -cert-file certs/localhost.pem localhost 127.0.0.1 ::1`

