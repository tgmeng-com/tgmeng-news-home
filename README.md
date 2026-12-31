# 糖果梦官网首页

基于 Nuxt 3 的卡冈图雅黑洞引力场首页。

## 数据来源

首屏流进黑洞的热点标题来自趋势榜单热门榜：服务端路由 `/api/headlines.json` 在服务端请求开放平台接口 `GET https://api-open.tgmeng.com/v1/trends?list=hot&limit=50&memberLimit=1&compact=true`，取 `data.items[].name`，服务端缓存 5 分钟；浏览器端缓存 10 分钟（`localStorage` 键 `tgmeng:home:headlines`），期间刷新不重复请求。

开放平台地址通过服务端私有配置 `NUXT_NEWS_API_BASE` 覆盖，站内 Key 通过 `NUXT_OPEN_API_KEY` 覆盖；两者默认已在 `nuxt.config.ts` 中配置，均不向浏览器下发。

## 本地运行

```bash
npm install
npm run dev
```

## 生产部署

镜像由 GitHub Actions 构建并推送到 `ghcr.io/tgmeng-com/tgmeng-news-home`，服务器通过 Docker Compose 拉取运行；`NUXT_NEWS_API_BASE` 与 `NUXT_OPEN_API_KEY` 为服务端私有配置，默认走开放平台公网接口。

本地也可以直接构建并启动：

```bash
npm run build
node .output/server/index.mjs
```
