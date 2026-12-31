import { BRAND_LOGO_URLS as logo } from './utils/brandLogo'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: true,
  routeRules: { '/': { prerender: true } },
  runtimeConfig: {
    newsApiBase: process.env.NUXT_NEWS_API_BASE || 'https://api-open.tgmeng.com/v1',
    openApiKey: process.env.NUXT_OPEN_API_KEY || 'tgm_internal_0w4IBdVbBb2o4owoBknnyOyOWMyK0fR4SWHmWxL1gf'
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: '糖果梦',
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
