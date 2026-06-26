FROM node:20-slim

WORKDIR /app

# Copy package lock and configurations
COPY package*.json /app/

# Install node dependencies
RUN npm install

# Copy application files
COPY . /app/

# Expose Vite default dev port
EXPOSE 5173

# Start development server and bind to 0.0.0.0 for external docker routing
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
