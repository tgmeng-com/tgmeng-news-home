export default defineCachedEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase).replace(/\/$/, '')
  try {
    const response = await $fetch<{ data?: { items?: { name?: string }[] }, items?: { name?: string }[] }>(`${base}/trends`, {
      query: { list: 'hot', limit: 50, memberLimit: 1, compact: true },
      retry: 0,
      timeout: 8000,
      headers: { accept: 'application/json', authorization: `Bearer ${config.openApiKey}` }
    })
    const items = response?.data?.items ?? response?.items
    if (!Array.isArray(items)) return []
    const titles = items.slice(0, 50).map(item => item?.name)
      .filter(name => typeof name === 'string' && name.trim()).map(name => name.trim().slice(0, 100))
    return [...new Set(titles)]
  } catch (error) {
    console.error('[headlines] fetch failed', base, error)
    return []
  }
}, { maxAge: 300, getKey: () => 'hot' })
