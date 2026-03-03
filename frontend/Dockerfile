FROM node:20-alpine

WORKDIR /app

COPY package.json /app/package.json
COPY .npmrc /app/.npmrc
RUN npm install

COPY app /app/app

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start", "--", "-p", "3000"]
