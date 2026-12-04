FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 5179

CMD ["npx", "vite", "preview", "--port", "5179", "--host", "0.0.0.0"]
