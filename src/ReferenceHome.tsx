import { useEffect, useRef, useState } from 'react'
import { partnerShowcase } from './partner-showcase'
import { whatsappCommunity } from './community-link'
import { track } from './lib/enquiry'

const storeLinks = [
  [
    'https://play.google.com/store/apps/details?id=com.kouponly.app',
    'google-play',
    'Get it on Google Play',
  ],
  [
    'https://apps.apple.com/in/app/kouponly/id6804283601',
    'app-store',
    'Download on the App Store',
  ],
] as const
const screens = {
  home: 'Kouponly home screen with student offers and categories',
  offer: 'Kouponly vendor page with offers and redemption options',
  'redeem-filled': 'Redeem an offer in the Kouponly app at checkout',
  confirmation: 'Kouponly redemption confirmation, with example code hidden',
} as const

function StoreBadges() {
  return (
    <div className="pb-stores">
      {storeLinks.map(([href, file, label]) => (
        <a
          key={file}
          href={href}
          aria-label={label}
          onClick={() =>
            track(file === 'app-store' ? 'ios_store_click' : 'android_store_click')
          }
        >
          <img
            src={`/lifestyle/preview/${file}.${file === 'app-store' ? 'svg' : 'png'}`}
            alt={label}
            width={file === 'app-store' ? 120 : 564}
            height={file === 'app-store' ? 40 : 168}
          />
        </a>
      ))}
    </div>
  )
}

export function Phone({
  screen,
  eager = false,
  className = '',
  alternateScreens,
}: {
  alternateScreens?: readonly (keyof typeof screens)[]
  screen: keyof typeof screens
  eager?: boolean
  className?: string
}) {
  return (
    <div className={`pb-phone ${className}`}>
      <div className="pb-phone-screen">
        {(alternateScreens ?? [screen]).map((item) => (
          <img
            key={item}
            className={item === screen ? 'pb-screen-active' : 'pb-screen-inactive'}
            data-screen={item}
            src={`/lifestyle/preview/${item}.webp`}
            srcSet={`/lifestyle/preview/${item}-480.webp 480w, /lifestyle/preview/${item}.webp 720w`}
            sizes="(max-width: 600px) 235px, (max-width: 900px) 270px, 360px"
            alt={item === screen ? screens[item] : ''}
            aria-hidden={item !== screen || undefined}
            width="720"
            height="1559"
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            decoding="async"
          />
        ))}
      </div>
    </div>
  )
}

function Partners() {
  const [paused, setPaused] = useState(false)
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const node = section.current
    if (!node || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        node.classList.toggle('pb-marquee-offscreen', !entry.isIntersecting)
      },
      { rootMargin: '120px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <section className="pb-partners pb-section" id="partners" ref={section}>
      <h2 className="pb-heading">
        A few of our <span>partners</span>
      </h2>
      <div
        className={`pb-marquees pb-circle-marquee ${paused ? 'pb-marquees--paused' : ''}`}
      >
        <div className="pb-marquee">
          <div className="pb-marquee-track">
            {[0, 1].map((copy) => (
              <div
                className="pb-marquee-row"
                key={copy}
                aria-hidden={copy === 1 || undefined}
              >
                {partnerShowcase.map((brand) => (
                  <div
                    className={`pb-partner${brand.fullBleed ? ' pb-partner--full' : ''}`}
                    key={brand.name}
                  >
                    <img
                      src={brand.image}
                      alt={copy ? '' : brand.name}
                      width="220"
                      height="220"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <button
        className="pb-pause pb-logo-pause"
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? 'Play logos' : 'Pause logos'}
      </button>
      <div className="kp-partner-actions">
        <a className="pb-inline-link" href="/brands#partners">
          View partners
        </a>
        <a
          className="pb-inline-link"
          href="/brands#apply"
          onClick={() => track('vendor_apply_click')}
        >
          Become a Partner
        </a>
      </div>
    </section>
  )
}

const steps = [
  [
    'Find your next deal',
    'Download the app, verify your student account and browse offers.',
    'home',
  ],
  [
    'Redeem at the business',
    'Choose an offer and follow the redemption instructions at checkout.',
    'redeem-filled',
  ],
  [
    'Enjoy your savings',
    'Show your confirmation to staff and enjoy your savings.',
    'confirmation',
  ],
] as const

function Walkthrough() {
  const [active, setActive] = useState(0)
  const cards = useRef<(HTMLElement | null)[]>([])
  useEffect(() => {
    let frame = 0
    function update() {
      frame = 0
      if (
        window.innerWidth <= 900 ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return
      const middle = window.innerHeight * 0.5
      const first = cards.current[0]?.getBoundingClientRect()
      const last = cards.current[steps.length - 1]?.getBoundingClientRect()
      if (!first || !last || first.top > window.innerHeight || last.bottom < 0) return
      const positions = cards.current.map((e) =>
        e
          ? Math.abs(
              e.getBoundingClientRect().top +
                e.getBoundingClientRect().height / 2 -
                middle,
            )
          : Infinity,
      )
      setActive(positions.indexOf(Math.min(...positions)))
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <section className="pb-walk pb-section" id="how-it-works">
      <h2 className="pb-heading">
        How it <span>works</span>
      </h2>
      <div className="pb-walk-grid">
        <div className="pb-walk-sticky">
          <Phone
            screen={steps[active]?.[2] ?? 'home'}
            alternateScreens={['home', 'redeem-filled', 'confirmation']}
          />
        </div>
        <div className="pb-walk-steps">
          {steps.map(([title, description, screen], i) => (
            <article
              key={title}
              ref={(e) => {
                cards.current[i] = e
              }}
              className={`pb-step pb-step--${i}`}
            >
              <div className="pb-step-mobile">
                <Phone screen={screen} />
              </div>
              <div className="pb-step-card">
                <p className="pb-step-number">Step 0{i + 1}</p>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
export function ReferenceHome() {
  return (
    <div className="pb-home">
      <section className="pb-hero pb-hero--editorial" id="hero">
        <h1 className="pb-heading pb-hero-heading">
          <span className="pb-hero-line pb-hero-line-dark">India’s student</span>{' '}
          <span className="pb-hero-line">super app.</span>{' '}
        </h1>
        <p className="pb-intro">
          Discover exclusive student discounts at local restaurants, cafés, gyms and more.
          Download Kouponly for free.
        </p>
        <StoreBadges />
      </section>
      <Partners />
      <div id="what-is-it" className="pb-section-anchor">
        <span id="who-is-it-for" className="pb-section-anchor" />
      </div>
      <Walkthrough />
      <section className="pb-download pb-section" id="contact">
        <h2 className="pb-heading">
          Download
          <br />
          <span>the app</span>
        </h2>
        <p className="pb-intro">Start saving today. Available on iOS and Android.</p>
        <div className="pb-download-options">
          <StoreBadges />
          <div className="pb-download-qr pb-desktop-only">
            <a
              href="/download"
              aria-label="Open Kouponly download page"
              onClick={() => track('download_click')}
            >
              <img
                src="/lifestyle/download-qr.png"
                width="100"
                height="100"
                loading="lazy"
                alt="QR code for kouponly.in/download"
              />
            </a>
            <span>Scan to download</span>
          </div>
        </div>
        <div className="pb-community-copy kp-home-social" id="why">
          <h3>Follow Kouponly.</h3>
          <p>New offers, campus events and app updates. Stay in the loop.</p>
          <div className="pb-community-links">
            <a
              href="https://www.instagram.com/kouponly/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('instagram_main_click')}
            >
              Instagram · @kouponly
            </a>
            <a
              href="https://www.instagram.com/kouponly.in/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('instagram_india_click')}
            >
              Instagram · @kouponly.in
            </a>
            <a
              href={whatsappCommunity}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click')}
            >
              Join the WhatsApp community
            </a>
          </div>
          <div className="pb-community-secondary">
            <a href="/community">Explore our community</a>
            <a href="/events">Upcoming events</a>
          </div>
        </div>
        <div className="pb-polaroids">
          {[
            [
              'friends',
              'Students spending time together at the first Kouponly community event',
            ],
            ['app', 'Students showing their Kouponly app at the first event'],
            ['red-bull', 'Red Bull at the Kouponly community event'],
          ].map(([name, alt]) => (
            <figure key={name}>
              <img
                src={`/lifestyle/community/${name}-640.webp`}
                srcSet={`/lifestyle/community/${name}-640.webp 640w, /lifestyle/community/${name}-1280.webp 1280w`}
                sizes="(max-width: 600px) 90vw, 33vw"
                alt={alt}
                width="640"
                height="360"
                loading="lazy"
                decoding="async"
              />
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}
