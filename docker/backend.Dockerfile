FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --legacy-peer-deps
COPY . .
# Для NestJS:
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3001
# Если у тебя в package.json есть "start:prod" — предпочтительно так:
CMD ["npm", "run", "start:prod"]
# Иначе:
# CMD ["node", "dist/main.js"]
