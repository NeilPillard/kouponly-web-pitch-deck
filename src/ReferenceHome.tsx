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
          onClick={() => track('download_click')}
        >
          <img
            src={`/lifestyle/preview/${file}.webp`}
            alt={label}
            width="178"
            height="54"
          />
        </a>
      ))}
    </div>
  )
}

function Phone({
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
            src={`/lifestyle/preview/${item}.webp`}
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
  return (
    <section className="pb-partners pb-section" id="partners">
      <h2 className="pb-heading">
        Our <span>partners</span>
      </h2>
      <p className="pb-intro">Explore participating businesses in the Kouponly app.</p>
      <div className={`pb-marquees ${paused ? 'pb-marquees--paused' : ''}`}>
        {[partnerShowcase.slice(0, 12), partnerShowcase.slice(12)].map((row, i) => (
          <div className="pb-marquee" key={i}>
            <div className={`pb-marquee-track pb-marquee-track--${i}`}>
              {[0, 1].map((copy) => (
                <div
                  className="pb-marquee-row"
                  key={copy}
                  aria-hidden={copy === 1 ? true : undefined}
                >
                  {row.map((brand) => (
                    <div
                      className={`pb-partner${brand.fullBleed ? ' pb-partner--full' : ''}`}
                      key={brand.name}
                    >
                      <img
                        width="220"
                        height="220"
                        src={brand.image}
                        loading="lazy"
                        decoding="async"
                        alt={copy ? '' : brand.name}
                      />
                      <span>{brand.name}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button
        className="pb-pause"
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? '▶ Play logos' : 'Ⅱ Pause logos'}
      </button>
      <a
        className="pb-inline-link"
        href="/brands"
        onClick={() => track('vendor_apply_click')}
      >
        Become a partner →
      </a>
    </section>
  )
}

const benefits = [
  ['%', 'Meaningful discounts', 'Save at participating student-friendly businesses.'],
  ['₹', 'Free for students', 'Download and browse offers for free.'],
  ['↗', 'Explore new places', 'Discover cafés, fitness, beauty and more.'],
  ['✦', 'Earn real money', 'Paid creative campaigns and challenges. Coming soon.'],
  ['↑', 'Discover opportunities', 'Internships, workshops and more. Coming soon.'],
  ['♥', 'Meet other students', 'Meet students and connect through our community.'],
] as const
const steps = [
  [
    'Find your next deal',
    'Download Kouponly, create your account and follow the student verification instructions. Explore offers from participating businesses.',
    'home',
  ],
  [
    'Redeem at the business',
    'Choose an eligible offer and follow the in-app instructions at the counter.',
    'redeem-filled',
  ],
  [
    'Enjoy your savings',
    'Show your confirmation to the staff and enjoy the eligible student offer.',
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
      const middle = window.innerHeight * 0.54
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
const faqs = [
  [
    'What is Kouponly?',
    'Kouponly is a free student super app built for India. Discover student discounts today, with paid creative campaigns and growth opportunities in development.',
  ],
  [
    'Who can use Kouponly?',
    'Kouponly is built for students and recent graduates in India. Account and offer eligibility depend on the app’s verification requirements and terms.',
  ],
  [
    'Is Kouponly free?',
    'Yes. Students can download the app and browse offers for free. Individual offers have their own eligibility and terms.',
  ],
  [
    'How do I redeem a discount?',
    'Browse offers in the app, follow the verification and redemption instructions, and show the confirmation to staff at the participating business.',
  ],
  [
    'Can I earn and grow with Kouponly?',
    'Save is available now. We’re developing paid creative campaigns, challenges, events and opportunities. Follow our community for updates.',
  ],
  [
    'How can my business become a partner?',
    'Visit Partner with us to share your business details. Our team will review your application and get in touch.',
  ],
] as const

export function ReferenceHome() {
  const root = useRef<HTMLDivElement>(null)
  const [benefitsPaused, setBenefitsPaused] = useState(false)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const hero = el.querySelector<HTMLElement>('.pb-hero')
    const benefits = el.querySelector<HTMLElement>('.pb-benefits')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    function update() {
      frame = 0
      if (!el || !hero || !benefits) return
      const height = window.innerHeight
      const heroRect = hero.getBoundingClientRect()
      const benefitsRect = benefits.getBoundingClientRect()
      // Match the reference ranges: hero drifts up as the section leaves,
      // and the six benefit banners converge from the sides on entry.
      const heroProgress = reduced.matches
        ? 1
        : clamp(-heroRect.top / Math.max(heroRect.height - height, height * 0.45))
      const benefitProgress = reduced.matches
        ? 1
        : clamp(
            (height - benefitsRect.top) /
              Math.max(height, Math.min(benefitsRect.height, height * 1.25)),
          )
      el.style.setProperty('--hero-progress', String(heroProgress))
      el.style.setProperty('--benefit-progress', String(benefitProgress))
      el.classList.toggle('pb-hero-offscreen', heroRect.bottom <= 0)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div className="pb-home" ref={root}>
      <section className="pb-hero" id="hero">
        <h1 className="pb-heading pb-hero-heading">
          <span className="pb-hero-line pb-hero-line-dark">India’s student</span>{' '}
          <span className="pb-hero-line">super app.</span>{' '}
          <span className="pb-hero-line pb-hero-line-dark">Save. Earn.</span>{' '}
          <span className="pb-hero-line">Grow.</span>
        </h1>
        <div className="pb-hero-stage">
          <Phone screen="home" eager />
          <div className="pb-float pb-float--1">
            <span aria-hidden="true">✦</span> Student discounts
          </div>
          <div className="pb-float pb-float--2">
            <span aria-hidden="true">₹</span> Free for students
          </div>
          <div className="pb-float pb-float--3">
            <span aria-hidden="true">↗</span> Earn &amp; grow
            <br />
            coming soon
          </div>
          <div className="pb-float pb-float--4">
            <span aria-hidden="true">♥</span> Built for India
          </div>
        </div>
        <StoreBadges />
        <p className="pb-intro">
          Find student discounts on food, cafés, fitness and more. Download for free
          today.
        </p>
      </section>
      <Partners />
      <section className="pb-benefits pb-section" id="what-is-it">
        <h2 className="pb-heading">
          Why use
          <br />
          <span>Kouponly?</span>
        </h2>
        <div className="pb-benefit-stage" id="who-is-it-for">
          <div
            className={`pb-benefit-window ${benefitsPaused ? 'pb-benefit-window--paused' : ''}`}
          >
            <div className="pb-benefit-banners">
              {[0, 1].flatMap((copy) =>
                benefits.map(([icon, title, copyText], i) => (
                  <article
                    key={`${copy}-${title}`}
                    className={`pb-benefit pb-benefit--${i}${copy ? ' pb-benefit-repeat' : ''}`}
                    aria-hidden={copy ? true : undefined}
                  >
                    <span className="pb-benefit-symbol" aria-hidden="true">
                      {icon}
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{copyText}</p>
                    </div>
                  </article>
                )),
              )}
            </div>
          </div>
          <Phone screen="offer" />
        </div>
        <button
          className="pb-pause pb-benefit-pause"
          type="button"
          aria-pressed={benefitsPaused}
          onClick={() => setBenefitsPaused((paused) => !paused)}
        >
          {benefitsPaused ? '▶ Play benefits' : 'Ⅱ Pause benefits'}
        </button>
        <a className="pb-inline-link" href="/students">
          Explore Kouponly
        </a>
      </section>
      <Walkthrough />
      <p className="pb-preview-note">
        App screenshots are illustrative; current offers and eligibility may vary.
      </p>
      <section className="pb-faq pb-section" id="faq">
        <h2 className="pb-heading">
          <span>FAQs</span>
        </h2>

        <div className="pb-faq-list">
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="pb-download pb-section" id="contact">
        <h2 className="pb-heading">
          Download
          <br />
          <span>the app</span>
        </h2>
        <p className="pb-intro">Start saving today. Available on iOS and Android.</p>
        <StoreBadges />
        <div className="pb-community-copy" id="why">
          <h3>Meet the Kouponly community.</h3>
          <p>Join our student community for event announcements and app updates.</p>
          <div className="pb-community-links">
            <a
              href={whatsappCommunity}
              target="_blank"
              rel="noreferrer"
              onClick={() => track('whatsapp_click')}
            >
              Join WhatsApp ↗
            </a>
            <a href="/community">See our community ↗</a>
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
            ['crowd', 'The Kouponly community trying the app together'],
          ].map(([name, alt]) => (
            <figure key={name}>
              <img
                src={`/lifestyle/community/${name}-640.webp`}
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
