FROM node:16-alpine

# Create app directory and set permissions
RUN mkdir -p /app && chown -R node:node /app
RUN mkdir -p /home/node/.cache && chown -R node:node /home/node

# Switch to node user
USER node

WORKDIR /app

# Copy package files first for better caching
COPY --chown=node:node package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY --chown=node:node . .

# Expose port
EXPOSE 3000

# Start the development server
CMD ["npm", "start"]