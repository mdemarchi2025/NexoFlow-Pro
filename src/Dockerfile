# Use Node 20
FROM node:20-alpine

WORKDIR /app

# Copia dependências
COPY package.json package-lock.json ./
RUN npm install

# Copia restante do código
COPY . .

# Build do Next
RUN npm run build

# Porta padrão do Cloud Run
ENV PORT=8080
EXPOSE 8080

# Inicia Next em produção
CMD ["npm", "start"]
ENTRYPOINT ["/app/node_modules/.bin/next", "start"]