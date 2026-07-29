# Use lightweight Node.js 20 Alpine base image
FROM node:20-alpine

# Set production environment
ENV NODE_ENV=production

# Set working directory
WORKDIR /app

# Copy dependency specifications first for layer caching
COPY package*.json ./

# Install production dependencies reproducibly
RUN npm ci --omit=dev

# Copy application source
COPY --chown=node:node . .

# Use non-root user for enhanced security
USER node

# Expose server port
EXPOSE 4000

# Container healthcheck targeting /health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

# Start application
CMD ["node", "src/app.js"]

