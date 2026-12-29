import { BRAND_LOGO_URLS as logo } from './utils/brandLogo'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: true,
  routeRules: { '/': { prerender: true } },
  runtimeConfig: {
    // 热榜后端内网地址，仅服务端使用；与热榜前端保持同一调用方式
    newsApiBase: process.env.NUXT_NEWS_API_BASE || 'http://10.0.8.12:4700'
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: '糖果梦 TGMENG · 全网热点，汇聚于此',
      meta: [
        { name: 'description', content: '探索糖果梦的全网热榜、网址导航、在线工具、开放平台与技术博客。' },
        { name: 'theme-color', content: '#030304' },
        { property: 'og:image', content: logo.seo }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: logo.faviconDark },
        { rel: 'apple-touch-icon', href: logo.appleTouch }
      ]
    }
  }
})
