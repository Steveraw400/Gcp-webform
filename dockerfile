# Use official Node.js image
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy all project files
COPY . .

# Expose port
ENV PORT=8080
EXPOSE 8080

# Start the app
CMD ["node", "server.js"]