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

  const { apple, google } = configuredDownloadLinks(env)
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
  headers.set(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'",
  )

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Download Kouponly</title>
  <link rel="icon" href="/favicon-k.png" type="image/png">
  <style>
    @font-face { font-family: 'Inter Variable'; src: url('/lifestyle/fonts/inter-latin-wght-normal.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }
    @font-face { font-family: 'Passion One'; src: url('/lifestyle/fonts/passion-one-latin-700-normal.woff2') format('woff2'); font-weight: 700; font-display: swap; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f7f9f5; color: #123d27; font: 16px 'Inter Variable', Arial, sans-serif; }
    main { padding: 32px; text-align: center; max-width:620px; }
    .qr { width: 168px; height: 168px; margin: 16px auto 5px; }
    .subtle { color:#49534d; font-size: .9rem; }
    .back { box-shadow:none; background:transparent; color:#087a35; text-decoration:underline; }
    .download-wordmark { display: block; width: 160px; height: auto; margin: 0 auto 24px; }
    h1 { font: 700 clamp(3rem, 8vw, 5.5rem)/.85 'Passion One', Arial, sans-serif; letter-spacing: -0.025em; text-transform: uppercase; margin: 12px 0 20px; }
    nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    a { display: inline-block; padding: 12px 20px; border-radius: 20px; corner-shape: squircle; box-shadow: 0 1px 2px #17251b12, 0 4px 12px #17251b0c; background: #123d27; color: #fff; font-weight: 600; text-decoration: none; }
    a:hover { background: #18b852; color: #000; }
    a:focus-visible { outline: 2px solid #000; outline-offset: 3px; }
  </style>
</head>
<body>
  <main>
    <img class="download-wordmark" src="/kouponly-wordmark.webp" alt="Kouponly">
    <h1>Download Kouponly</h1>
    <p>Get the free student app and explore available discounts.</p>
    <nav aria-label="App stores">
      ${apple ? `<a href="${apple}">Download on the App Store</a>` : ''}
      ${google ? `<a href="${google}">Get it on Google Play</a>` : ''}
    </nav>
    ${!apple && !google ? '<p>Store links are currently unavailable. <a href="/waitlist">Get launch updates</a></p>' : ''}
    ${apple || google ? '<img class="qr" src="/lifestyle/download-qr.png" width="168" height="168" alt="QR code for kouponly.in/download"><p class="subtle">Scan with your phone to open Kouponly.</p>' : ''}
    <p><a href="https://chat.whatsapp.com/LAouVrsKlRxGPVMJWhWYZv?s=sh&amp;p=i&amp;iam=2">Join the Kouponly community</a></p>
    <a class="back" href="/">Back to Kouponly</a>
  </main>
</body>
</html>`
  return new Response(request.method === 'HEAD' ? null : html, { headers })
}
