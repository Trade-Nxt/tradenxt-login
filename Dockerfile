FROM node:20-alpine AS builder
ARG BUILD_MODE=development
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=dev
COPY . .
RUN npx tsc -b && npx vite build --mode $BUILD_MODE

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 5000
CMD ["nginx", "-g", "daemon off;"]
