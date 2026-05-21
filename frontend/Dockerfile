FROM node:18-alpine

WORKDIR /app

# Copy package lists and install
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

EXPOSE 3000

# Start Vite dev server on host 0.0.0.0 for container mapping
CMD ["npm", "run", "dev", "--", "--host"]
