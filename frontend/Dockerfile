# Use lightweight Node environment
FROM node:18-alpine

WORKDIR /app

# Copy specifically the dependency lockfiles to cache installation layer
COPY package.json package-lock.json* ./

# Install Frontend dependencies cleanly
RUN npm install

# Inject React/Vite source code
COPY . .

# Expose Vite Port
EXPOSE 5173

# Bind Vite explicitly to Network 0.0.0.0 allowing Docker external access
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
