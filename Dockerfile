FROM node:26-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

FROM httpd:2.4-alpine
ENV API_UPSTREAM=http://central:8082
COPY apache/httpd.conf conf/httpd.conf
RUN rm -r htdocs
COPY --from=builder /app/build htdocs
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:8080/
