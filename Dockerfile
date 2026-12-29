
# Stage 1: Build React application
FROM node:22-bookworm-slim AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install project dependencies
RUN npm ci --include=optional

# Explicitly install the matching Linux Rollup binary
RUN npm install --no-save --package-lock=false \
    @rollup/rollup-linux-x64-gnu@$(node -p "require('./node_modules/rollup/package.json').version")

# Copy source code
COPY . .

# Build application
RUN npm run build


# Stage 2: Nginx production server
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
