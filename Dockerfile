# Hulane PR Checks / Gate C 专用镜像：只用公开基础镜像，无 secrets。
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production
# 容器内必须绑定 0.0.0.0，发布端口才能到达；本机直跑默认仍是 127.0.0.1。
ENV HOST=0.0.0.0
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
EXPOSE 4111
CMD ["node", "dist/server.js"]
