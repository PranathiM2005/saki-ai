FROM node:20-slim

WORKDIR /app

# Install deps first so Docker can cache this layer across code changes
COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

# Runs the real Vite dev server (hot-reload friendly) bound to 0.0.0.0 so
# it's reachable from outside the container; vite.config.js already sets
# server.host = true, --host is just a belt-and-braces override.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
