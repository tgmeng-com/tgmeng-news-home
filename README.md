# 糖果梦官网首页

基于 Nuxt 3 的卡冈图雅黑洞引力场首页。

## 数据来源

首屏流进黑洞的热点标题来自趋势榜单热门榜：服务端路由 `/api/headlines.json` 在服务端请求热榜后台内网接口 `GET http://10.0.8.12:4700/api/v1/trends?list=hot&limit=50&memberLimit=1&compact=true`，取 `items[].name`，服务端缓存 5 分钟；浏览器端缓存 10 分钟（`localStorage` 键 `tgmeng:home:headlines`），期间刷新不重复请求。

内网后台地址通过服务端私有配置 `NUXT_NEWS_API_BASE` 覆盖，默认 `http://10.0.8.12:4700`，不向浏览器下发；不经过开放平台，也不使用任何 API Key。

## 本地运行

```bash
npm install
npm run dev
```

## 生产部署

镜像由 GitHub Actions 构建并推送到 `ghcr.io/tgmeng-com/tgmeng-news-home`，服务器通过 Docker Compose 拉取运行；`NUXT_NEWS_API_BASE` 为服务端私有配置，默认 `http://10.0.8.12:4700`。

本地也可以直接构建并启动：

```bash
npm run build
node .output/server/index.mjs
```
