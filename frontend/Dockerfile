FROM node:20-alpine AS builder

WORKDIR /frontend

COPY package.json package-lock.json ./

RUN npm i

COPY . .

RUN npm run build