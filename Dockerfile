# Stage 1: Build the React application
FROM node:20-alpine AS builder

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json (or yarn.lock)
# to leverage Docker cache for dependency installation
COPY package.json ./
COPY package-lock.json ./
# If using Yarn, uncomment the line below and comment out the package-lock.json line:
# COPY yarn.lock ./

# Install dependencies
# `npm ci` for clean and fast install based on package-lock.json
# `--only=production` to install only production dependencies
# `npm cache clean --force` to reduce image size
RUN npm ci --only=production && npm cache clean --force
# If using Yarn, uncomment the line below and comment out the npm ci line:
# RUN yarn install --frozen-lockfile --production --cache-folder ./.cache && yarn cache clean

# Copy the rest of the application source code
COPY . .

# Build the React application for production
# This command typically creates a 'build' or 'dist' directory
# Make sure your project's `package.json` has a 'build' script defined
RUN npm run build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine AS runner

# Remove the default Nginx configuration file
RUN rm /etc/nginx/conf.d/default.conf

# --- Custom Nginx Configuration ---
# Create a file named `nginx.conf` in the same directory as this Dockerfile
# with content similar to the following for React SPAs:
#
# server {
#     listen 80;
#     listen [::]:80;
#
#     root /usr/share/nginx/html;
#     index index.html index.htm;
#
#     # This is crucial for client-side routing (e.g., React Router)
#     location / {
#         try_files $uri $uri/ /index.html;
#     }
#
#     # Optional: Cache control for static assets
#     location ~* \.(js|css|png|jpg|jpeg|gif|ico|woff|woff2|ttf|svg|eot)$ {
#         expires 30d;
#         add_header Cache-Control "public, no-transform";
#     }
# }
#
# Copy the custom Nginx configuration file into the container
# Ensure you have a `nginx.conf` file in the same directory as your Dockerfile.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the built React application from the builder stage to Nginx's web root
COPY --from=builder /app/build /usr/share/nginx/html

# Set proper permissions for the web files
# The `nginx` user (default for nginx:alpine) needs read access
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chmod -R 755 /usr/share/nginx/html

# Expose port 80 to the outside world
EXPOSE 80

# Start Nginx in the foreground
CMD ["nginx", "-g", "daemon off;"]