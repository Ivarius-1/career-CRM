FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm i

COPY . .

RUN npx prisma generate
RUN npx tsc

CMD ["node", "dist/server.js"]