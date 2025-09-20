FROM node:22.19.0-alpine

WORKDIR /app
# Ensure the workdir is writable by 'node'
RUN chown -R node:node /app

# Copy manifests and install deps as non-root
COPY package.json package-lock.json ./
USER node
RUN npm ci

# Copy the rest
COPY --chown=node:node . .

EXPOSE 4200
CMD ["npm", "run", "start", "--", "--host", "0.0.0.0", "--port", "4200"]
