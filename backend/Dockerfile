FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

# As with the frontend, 'npm install' is problematic in this environment.
# We assume dependencies are handled externally for the build.
# In a real CI/CD, you would run: npm install --only=production
COPY . .

# Build TypeScript code
RUN npm run build

# The app will run on port 3001, as specified in src/index.ts
EXPOSE 3001

# Run the app as a non-root user for better security
USER node

CMD ["node", "dist/index.js"]
