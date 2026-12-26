type DownloadContext = {
  request: Request
  env: Pick<DownloadEnv, 'APP_STORE_URL' | 'GOOGLE_PLAY_URL'> &
    Partial<Pick<DownloadEnv, 'ANDROID_APK_URL'>>
}

function approvedUrl(value: string | undefined, pattern: RegExp) {
  // Only approved HTTPS links may enter redirects or HTML.
  return value && pattern.test(value) ? value : undefined
}

export function configuredDownloadLinks(env: DownloadContext['env']) {
  const apple = approvedUrl(
    env.APP_STORE_URL,
    /^https:\/\/apps\.apple\.com\/(?:[a-z]{2}\/)?app\/(?:[a-zA-Z0-9-]+\/)?id[0-9]+$/,
  )
  const google = approvedUrl(
    env.GOOGLE_PLAY_URL,
    /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+$/,
  )
  const apk = approvedUrl(
    env.ANDROID_APK_URL,
    /^https:\/\/github\.com\/aazam-gh\/Kouponlyappv3\/releases\/download\/android-v[0-9]+\.[0-9]+\.[0-9]+-[0-9]+\/Kouponly\.apk$/,
  )
  return { apple, google, apk }
}

export const onRequest = ({ request, env }: DownloadContext) => {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    Vary: 'User-Agent',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  })

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    headers.set('Allow', 'GET, HEAD')
    return new Response(null, { status: 405, headers })
  }

  const { apple, google, apk } = configuredDownloadLinks(env)
  const agent = request.headers.get('User-Agent') ?? ''
  // shortcut: iPads using a desktop user agent see store choices; add client detection if needed.
  const destination = /iPhone|iPad|iPod/i.test(agent)
    ? apple
    : /Android/i.test(agent)
      ? google
      : undefined

  if (destination) {
    headers.set('Location', destination)
    return new Response(null, { status: 302, headers })
  }


  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'")

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Download Kouponly</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f7f6ef; color: #202020; font: 16px system-ui, sans-serif; }
    main { padding: 32px; text-align: center; }
    h1 { font-size: 2rem; }
    nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    a { display: inline-block; padding: 12px 20px; border-radius: 8px; background: #d4fa64; color: #202020; font-weight: 600; text-decoration: none; }
    a:focus-visible { outline: 2px solid #202020; outline-offset: 3px; }
  </style>
</head>
<body>
  <main>
    <h1>Download Kouponly</h1>
    <nav aria-label="App stores">
      ${apple ? `<a href="${apple}">App Store</a>` : ''}
      ${google ? `<a href="${google}">Google Play</a>` : ''}
    </nav>
    ${!apple && !google ? '<p>Store links are currently unavailable.</p>' : ''}
  </main>
</body>
</html>`
  return new Response(request.method === 'HEAD' ? null : html, { headers })
}
