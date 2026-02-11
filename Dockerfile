# Use Node.js LTS version
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install

# Bundle app source
COPY . .

# Build the NestJS app
RUN npm run build

# Expose the port
EXPOSE 3001

# Run the app
CMD ["npm", "run", "start:dev"]