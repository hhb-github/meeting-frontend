# 多阶段构建
# 构建阶段
FROM node:18-alpine AS builder

# 设置工作目录
WORKDIR /app

# 复制package.json和package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 生产阶段
FROM nginx:alpine

# 复制构建产物到nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制nginx配置（生产环境）
COPY nginx.conf /etc/nginx/nginx.conf

# 创建启动脚本以支持不同的后端配置
RUN echo '#!/bin/sh' > /docker-entrypoint.sh && \
    echo 'sed -i "s/backend:8080/${BACKEND_HOST:-backend:8080}/g" /etc/nginx/nginx.conf' >> /docker-entrypoint.sh && \
    echo 'nginx -g "daemon off;"' >> /docker-entrypoint.sh && \
    chmod +x /docker-entrypoint.sh

# 设置环境变量（可在docker-compose中覆盖）
ENV BACKEND_HOST=backend:8080

# 暴露端口
EXPOSE 80

# 启动脚本
CMD ["/docker-entrypoint.sh"]