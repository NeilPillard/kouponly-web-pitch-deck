import { whatsappCommunity } from '../src/community-link'
import {
  campusPhoto,
  exploreLinks,
  explorePhone,
  navigation,
} from '../src/lifestyle-shell'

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
    : /Android/i.test(agent) && !apk
      ? google
      : undefined

  if (destination) {
    headers.set('Location', destination)
    return new Response(null, { status: 302, headers })
  }

  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  headers.set(
    'Content-Security-Policy',
    "default-src 'none'; img-src 'self'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  )

  const navLinks = `<details class="life-explore-menu">
    <summary>Explore</summary>
    <div>${exploreLinks.map(({ label, href }) => `<a href="${href}">${label.replaceAll('&', '&amp;')}</a>`).join('')}</div>
  </details>
  ${navigation.map(({ label, href }) => `<a href="${href}">${label}</a>`).join('')}`

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#f7f6ef">
  <meta name="robots" content="noindex">
  <title>Download Kouponly</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/lifestyle/navigation-motion.css">
  <link rel="stylesheet" href="/lifestyle/site.css?v=1">
  <link rel="stylesheet" href="/download.css?v=5">
  <link rel="stylesheet" href="/lifestyle/motion.css?v=1">
</head>
<body class="life life-download">
  <a class="download-skip" href="#main-content">Skip to content</a>
  <header class="life-header">
    <div class="life-header-row life-wrap">
      <a class="life-logo" href="/" aria-label="Kouponly home"><span class="life-wordmark">koup<span>o</span>nly</span></a>
      <nav class="download-desktop-nav" aria-label="Main navigation">${navLinks}</nav>
      <div class="life-header-actions">
        <a class="life-action life-action--lime life-header-join" href="#download-options">
          ${apk ? 'Get the app' : 'Join the waitlist'} <span class="life-arrow" aria-hidden="true">↗</span>
        </a>
        <details class="download-mobile-menu">
          <summary class="life-menu" aria-label="Menu"><span class="life-menu-icon" aria-hidden="true"></span></summary>
          <nav aria-label="Main navigation">${navLinks}</nav>
        </details>
      </div>
    </div>
  </header>
  <main id="main-content" tabindex="-1">
    <section class="life-hero life-wrap" aria-labelledby="download-title" data-motion-hero>
      <div class="life-hero-copy">
        <p class="life-kicker"><span aria-hidden="true">✳</span> ${apk ? 'Kouponly for Android' : 'Kouponly early access'}</p>
        <h1 id="download-title">${apk ? '<span class="life-hero-line">Get the</span> <span class="life-hero-line"><em>app.</em></span>' : 'Kouponly is coming soon'}</h1>
        <p class="life-hero-description">${apk ? 'Find student deals on your Android device.' : 'Join the waitlist and be ready for launch.'}</p>
        <div class="life-actions" id="download-options">
          ${
            apk
              ? `<a class="life-action life-action--lime" href="${apk}">Download for Android (APK) <span class="life-arrow life-arrow--down" aria-hidden="true">↓</span></a>`
              : '<a class="life-action life-action--lime" href="/waitlist">Join the waitlist <span class="life-arrow" aria-hidden="true">↗</span></a>'
          }
          <a id="whatsapp" class="life-text-link" href="${whatsappCommunity.replaceAll('&', '&amp;')}">Join the WhatsApp community <span class="life-arrow" aria-hidden="true">↗</span></a>
        </div>
        <p class="life-platform-note">Get exclusive deals and alerts on WhatsApp.</p>
      </div>
      <div class="life-hero-art">
        <div class="life-hero-photo">
          <img src="${campusPhoto.src}" srcset="${campusPhoto.srcSet}" sizes="${campusPhoto.sizes}" alt="${campusPhoto.alt}" fetchpriority="high">
        </div>
        <figure class="life-hero-phone">
          <img src="${explorePhone.src}" srcset="${explorePhone.srcSet}" sizes="${explorePhone.sizes}" alt="${explorePhone.alt}" width="${explorePhone.width}" height="${explorePhone.height}" fetchpriority="low">
          <figcaption>Explore in Kouponly</figcaption>
        </figure>
        <div class="life-hero-sticker" aria-hidden="true">✳</div>
      </div>
    </section>
    ${
      apk
        ? `<section class="download-install" aria-labelledby="install-title">
        <div class="life-wrap life-section">
          <div class="life-section-heading"><h2 id="install-title">Install on Android</h2></div>
          <ol class="life-steps">
            <li><span aria-hidden="true">01</span><h3>Download the APK</h3><p>Save it on your Android device.</p></li>
            <li><span aria-hidden="true">02</span><h3>Open the downloaded file</h3><p>If prompted, allow installs from your browser.</p></li>
            <li><span aria-hidden="true">03</span><h3>Tap Install</h3><p>Open Kouponly when installation finishes.</p></li>
          </ol>
        </div>
      </section>`
        : ''
    }
  </main>
  <footer class="life-footer">
    <div class="life-wrap">
      <a href="/" aria-label="Kouponly home"><span class="life-wordmark">koup<span>o</span>nly</span></a>
      <div class="life-footer-legal">
        ${apk && !apple ? '<a href="/waitlist">Join the waitlist for app updates</a>' : ''}
        <a href="/support">Support</a>
        <a href="/privacy">Privacy policy</a>
        <a href="/terms">Terms and conditions</a>
      </div>
    </div>
  </footer>
</body>
</html>`
  return new Response(request.method === 'HEAD' ? null : html, { headers })
}
