export interface ProjectCard {
  title: string
  description: string
  url: string
  image: string
}

export const PROJECTS: ProjectCard[] = [
  { title: '用户中心', description: '管理你的糖果梦密钥', url: 'https://user.tgmeng.com', image: '/cards/license.webp' },
  { title: '热榜', description: '全网热点实时追踪', url: 'https://x.tgmeng.com', image: '/cards/hot.webp' },
  { title: '开放平台', description: 'API 龙虾 爱马仕 搞起', url: 'https://open.tgmeng.com', image: '/cards/skill.webp' },
  { title: '状态监控', description: '热榜站可用性监控', url: 'https://status.tgmeng.com', image: '/cards/status.webp' },
  { title: '博客', description: '记录技术与生活', url: 'https://blog.tgmeng.com', image: '/cards/blog.webp' },
  { title: '工具站', description: '方便自己用', url: 'https://tools.tgmeng.com', image: '/cards/tools.webp' },
  { title: '群商圈', description: '群友站点和服务', url: 'https://q.tgmeng.com', image: '/cards/shangquandemo.webp' },
  { title: '抽奖', description: '不定期活动抽奖娱乐', url: 'https://lottery.tgmeng.com', image: '/cards/lottery.webp' },
  { title: '修为测试', description: '道友是前辈还是蝼蚁', url: 'https://xiuxian.tgmeng.com', image: '/cards/xiuxian.webp' },
  { title: '糖果网易云', description: '糖糖唱歌给你听🎤', url: 'https://music.tgmeng.com', image: '/cards/wangyimusic.webp' },
  { title: '微信交流群', description: '闲聊、扯皮、技术', url: 'https://wechat.tgmeng.com', image: '/cards/wechat.webp' },
  { title: 'QQ交流群', description: '防失联', url: 'https://qq.tgmeng.com', image: '/cards/qq.webp' }
]
