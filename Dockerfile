FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_BASE_URL
ARG VITE_WEB_URL
ARG VITE_VENDOR_URL
ARG VITE_DASHBOARD_URL
ARG VITE_LOGIN_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_WEB_URL=$VITE_WEB_URL \
    VITE_VENDOR_URL=$VITE_VENDOR_URL \
    VITE_DASHBOARD_URL=$VITE_DASHBOARD_URL \
    VITE_LOGIN_URL=$VITE_LOGIN_URL
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
