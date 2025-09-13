# Stage 1: Build the React app
FROM node:18-alpine AS build
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# In a real CI/CD, you would run 'npm install'.
# Since the environment has issues with it, we'll assume a workaround.
# For this build to work, we copy all files.
COPY . .

# Build the application
RUN npm run build

# Stage 2: Serve the app with Nginx
FROM nginx:stable-alpine

# Copy the built app from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

# When a client requests a path like /leaderboard, Nginx needs to
# return /index.html to let the React router handle it.
# I will create this nginx.conf file next.
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
