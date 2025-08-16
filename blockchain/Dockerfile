FROM node:16-alpine

# Install git and python (needed for some npm packages)
RUN apk add --no-cache git python3 make g++

# Create app directory and set permissions
RUN mkdir -p /app && chown -R node:node /app
RUN mkdir -p /home/node/.config && chown -R node:node /home/node

# Switch to node user
USER node

WORKDIR /app

# Copy package files first for better caching
COPY --chown=node:node package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY --chown=node:node . .

# Wait for ganache and then migrate
CMD ["sh", "-c", "sleep 10 && npm run migrate"]