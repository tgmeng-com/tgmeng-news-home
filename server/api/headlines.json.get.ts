export default defineCachedEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase).replace(/\/$/, '')
  try {
    const response = await $fetch<{ items?: { name?: string }[] }>(`${base}/api/v1/trends`, {
      query: { list: 'hot', limit: 50, memberLimit: 1, compact: true },
      retry: 0,
      timeout: 5000,
      headers: { accept: 'application/json' }
    })
    const items = response?.items
    if (!Array.isArray(items)) return []
    const titles = items.slice(0, 50).map(item => item?.name)
      .filter(name => typeof name === 'string' && name.trim()).map(name => name.trim().slice(0, 100))
    return [...new Set(titles)]
  } catch (error) {
    console.error('[headlines] fetch failed', error)
    return []
  }
}, { maxAge: 300, getKey: () => 'hot' })
