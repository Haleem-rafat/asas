FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN VITE_USE_MOCKS=true npm run build

# runs as a non-root user and only writes to /tmp, so it works with a read-only fs
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY --chmod=644 deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 8080
