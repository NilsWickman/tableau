export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const url = query.url as string

  if (!url) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing required parameter: url',
    })
  }

  // Validate URL is from allowed domains (Swedish public data portals)
  const allowedDomains = [
    'data.jobtechdev.se',
    'dataportalen.se',
    'data.arbetsformedlingen.se',
    'arbetsformedlingen.se',
  ]
  let parsedUrl: URL

  try {
    parsedUrl = new URL(url)
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid URL format',
    })
  }

  const isAllowed = allowedDomains.some(
    (domain) => parsedUrl.hostname === domain || parsedUrl.hostname.endsWith(`.${domain}`)
  )

  if (!isAllowed) {
    throw createError({
      statusCode: 403,
      statusMessage: `URL must be from allowed domains: ${allowedDomains.join(', ')}`,
    })
  }

  try {
    const response = await $fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    })

    return {
      success: true,
      url,
      data: response,
      fetchedAt: new Date().toISOString(),
    }
  } catch (error: unknown) {
    const fetchError = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: fetchError.statusCode || 500,
      statusMessage: fetchError.message || 'Failed to fetch data from URL',
    })
  }
})
