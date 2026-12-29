FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000 \
    TZ=Asia/Shanghai

COPY .output ./.output

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
