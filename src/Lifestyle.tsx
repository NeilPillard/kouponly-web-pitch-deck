import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { BrandMarquee } from './BrandMarquee'
import { useLifestyleMotion } from './lifestyle-motion'
import { whatsappCommunity } from './community-link'
import { getStudentAction } from './student-availability'
import { lifestyleMetadata } from './lifestyle-metadata'
import { campusPhoto, exploreLinks, navigation } from './lifestyle-shell'
import { ProductOnboarding } from './StudentProduct'
import './lifestyle.css'

const contactEmail = 'info@kouponly.in'
const photoPath = '/lifestyle/'
const discover = [
  {
    id: 'deals',
    name: 'Save',
    status: 'In the app',
    title: 'Big plans. Student budget.',
    copy: 'Browse student offers in the app and check what’s available in your city.',
    image: 'cafe',
    alt: 'Iced coffees and snacks on a café table',
    href: '/download',
    action: 'Find deals in the app',
    categories: ['Food & cafés', 'Fitness', 'Shopping', 'Entertainment'],
  },
  {
    id: 'workshops',
    name: 'Grow',
    status: 'Explore',
    title: 'Learn outside class.',
    copy: 'Explore hands-on workshops and opportunities to learn outside class.',
    image: 'workshop',
    alt: 'Students learning how to screen-print at a workshop',
    href: '/workshops',
    action: 'Explore workshops',
    categories: null,
  },
  {
    id: 'events',
    name: 'Live & belong',
    status: 'Explore',
    title: 'Your weekends deserve better plans.',
    copy: 'Explore Kouponly events and experiences for students.',
    image: 'event',
    alt: 'Friends at an outdoor campus music event',
    href: '/events',
    action: 'Explore events',
    categories: ['Music', 'Sports', 'Meetups', 'Creative activities'],
  },
] as const

function Wordmark() {
  return (
    <img className="life-logo-image" src="/kouponly-logo.webp" alt="" />
  )
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <span className="life-arrow" aria-hidden="true">
      {diagonal ? '↗' : '→'}
    </span>
  )
}

function Action({
  href,
  children,
  tone = 'dark',
  magnetic = false,
}: {
  href: string
  children: ReactNode
  tone?: 'dark' | 'lime' | 'outline'
  magnetic?: boolean
}) {
  const link = (
    <a className={`life-action life-action--${tone}`} href={href}>
      {children}
      <Arrow diagonal />
    </a>
  )
  return magnetic ? <span data-motion-magnetic>{link}</span> : link
}

function SiteHeader() {
  const studentAction = getStudentAction()
  const currentPath = window.location.pathname.replace(/\/$/, '')
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLElement>(null)
  const explore = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>('summary, a')?.focus()
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        if (explore.current) explore.current.open = false
        trigger.current?.focus()
      }
    }
    function closeOnOutsidePress(event: PointerEvent) {
      if (!(event.target instanceof Node)) return
      if (menu.current?.contains(event.target) || trigger.current?.contains(event.target))
        return
      setOpen(false)
      if (explore.current) explore.current.open = false
    }

    window.addEventListener('keydown', closeOnEscape)
    window.addEventListener('pointerdown', closeOnOutsidePress)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('pointerdown', closeOnOutsidePress)
    }
  }, [open])

  return (
    <header className="life-header">
      <div className="life-wrap life-header-row">
        <a href="/" className="life-logo" aria-label="Kouponly home">
          <Wordmark />
        </a>
        <nav ref={menu} aria-label="Main navigation" id="life-nav" data-open={open}>
          <details
            className="life-explore-menu"
            ref={explore}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && event.currentTarget.open) {
                event.stopPropagation()
                event.currentTarget.open = false
                event.currentTarget.querySelector('summary')?.focus()
              }
            }}
          >
            <summary>Explore</summary>
            <div>
              {exploreLinks.map(({ label, href }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => {
                    if (explore.current) explore.current.open = false
                    setOpen(false)
                  }}
                >
                  {label}
                </a>
              ))}
            </div>
          </details>
          {navigation.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              aria-current={currentPath === href ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="life-header-actions">
          <a
            className="life-action life-action--lime life-header-join"
            href={studentAction.href}
          >
            {studentAction.label} <Arrow diagonal />
          </a>
          <button
            ref={trigger}
            type="button"
            className="life-menu"
            aria-expanded={open}
            aria-controls="life-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            <span className="life-menu-icon" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="life-footer">
      <div className="life-wrap">
        <div className="life-footer-grid">
          <div className="life-footer-brand" data-motion="heading">
            <a href="/" aria-label="Kouponly home">
              <Wordmark />
            </a>
            <p>Made for life beyond the classroom.</p>
          </div>
          <nav aria-label="For students">
            <strong>Students</strong>
            <a href="/#deals">Student deals</a>
            <a href="/events">Events</a>
            <a href="/community">Community</a>
            <a href="/download">Get the app</a>
            <a href="/waitlist">Get launch updates</a>
            <a href="/community#apply">Campus ambassador program</a>
          </nav>
          <nav aria-label="For businesses">
            <strong>Businesses</strong>
            <a href="/brands">Partner with us</a>
            <a href="/brands#partner">List a venue or create an offer</a>
            <a href="/brands#partner-faq">Partnership FAQs</a>
          </nav>
          <nav aria-label="For brands">
            <strong>Brands</strong>
            <a href="/ugc-marketing">UGC marketing</a>
            <a href="/ugc-marketing#formats">Campaign formats</a>
            <a href="/ugc-marketing#campaign">Campaign enquiries</a>
          </nav>
          <nav aria-label="Company and support">
            <strong>Kouponly</strong>
            <a href="/founders">Meet the founders</a>
            <a href="/investors">Investors</a>
            <a href="/#faq">FAQs</a>
            <a href="/support">Support</a>
            <a href="https://www.instagram.com/kouponly.in/">Instagram</a>
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </nav>
        </div>
        <div className="life-footer-legal">
          <span>© {new Date().getFullYear()} Kouponly</span>
          <a href="/privacy">Privacy policy</a>
          <a href="/terms">Terms and conditions</a>
          <a href="/delete-account">Delete account</a>
        </div>
      </div>
    </footer>
  )
}

function PublicPage({
  children,
  metadata,
}: {
  children: ReactNode
  metadata: (typeof lifestyleMetadata)[keyof typeof lifestyleMetadata]
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  useLifestyleMotion(rootRef)

  useEffect(() => {
    document.title = metadata.title
    const canonicalPath =
      metadata === lifestyleMetadata['/brands']
        ? '/brands'
        : window.location.pathname.replace(/\/$/, '') || '/'
    const url = `https://kouponly.in${canonicalPath}`
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    const tags = {
      'meta[name="description"]': metadata.description,
      'meta[property="og:title"]': metadata.title,
      'meta[property="og:description"]': metadata.description,
      'meta[property="og:url"]': url,
      'meta[name="twitter:title"]': metadata.title,
      'meta[name="twitter:description"]': metadata.description,
    }
    Object.entries(tags).forEach(([selector, content]) => {
      document.querySelector(selector)?.setAttribute('content', content)
    })
  }, [metadata])

  return (
    <div className="life" ref={rootRef}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}

function Photo({ image, alt }: { image: string; alt: string }) {
  return <img src={`${photoPath}${image}.webp`} alt={alt} loading="lazy" />
}

function Hero() {
  const studentAction = getStudentAction()
  return (
    <section
      className="life-hero life-wrap"
      id="hero"
      aria-labelledby="life-title"
      data-motion-hero
    >
      <div className="life-hero-copy">
        <p className="life-kicker">Built for student life in India</p>
        <h1 id="life-title">
          <span className="life-hero-line">College life.</span>{' '}
          <span className="life-hero-line">
            But <em>better.</em>
          </span>
        </h1>
        <p className="life-hero-description">
          Find student deals in the app, explore current events and discover workshops and
          opportunities.
        </p>
        <div className="life-actions">
          <Action href={studentAction.href} tone="lime" magnetic>
            {studentAction.label}
          </Action>
          <a className="life-text-link" href="#explore">
            Explore Kouponly <span aria-hidden="true">↓</span>
          </a>
        </div>
        {studentAction.href === '/waitlist' && (
          <p className="life-platform-note">
            Get an update when you can download Kouponly.
          </p>
        )}
      </div>
      <div className="life-hero-art" data-motion-pointer data-motion-loop>
        <div className="life-hero-photo">
          <img {...campusPhoto} fetchPriority="high" />
        </div>
      </div>
    </section>
  )
}

function Discovery() {
  return (
    <section
      className="life-section life-wrap life-discovery"
      id="explore"
      aria-labelledby="explore-title"
    >
      <div className="life-section-heading" id="what-is-it" data-motion="heading">
        <div>
          <p className="life-kicker">The Kouponly life</p>
          <h2 id="explore-title">
            Everything college
            <br /> life should be.
          </h2>
        </div>
        <p>
          Discover student deals in the app and explore events, workshops and
          opportunities.
        </p>
      </div>
      <div className="life-discovery-grid">
        {discover.map((card) => (
          <article
            className={`life-discovery-card life-feature--${card.id}`}
            key={card.id}
            id={card.id}
            data-motion="bento"
          >
            <div className="life-card-photo">
              <Photo image={card.image} alt={card.alt} />
            </div>
            <div className="life-card-copy">
              <p className="life-card-category">
                {card.name}
                <span>{card.status}</span>
              </p>
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
              {card.categories && (
                <ul className="life-category-list" aria-label={`${card.name} categories`}>
                  {card.categories.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              )}
              <a href={card.href} className="life-text-link">
                {card.action} <Arrow />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

const studentDay = [
  {
    time: '12:30',
    label: '12:30 pm',
    title: 'Lunch near campus',
    copy: 'Check the app for student deals before you pick a spot.',
    image: 'day-lunch',
    alt: 'Friends sharing lunch and iced drinks',
  },
  {
    time: '15:00',
    label: '3:00 pm',
    title: 'Make something',
    copy: 'Tell us the kind of content you’d like to create.',
    image: 'day-create',
    alt: 'A student editing a video on their phone',
  },
  {
    time: '17:00',
    label: '5:00 pm',
    title: 'Get out after class',
    copy: 'Think football, workshops or a new skill to try with friends.',
    image: 'day-sports',
    alt: 'Students with a football on a campus court',
  },
  {
    time: '20:00',
    label: '8:00 pm',
    title: 'Make plans with friends',
    copy: 'Find a reason to stick around after the last lecture.',
    image: 'day-evening',
    alt: 'Friends meeting on a rooftop at blue hour',
  },
]

function StudentDay() {
  return (
    <section className="life-day" aria-labelledby="day-title">
      <div className="life-wrap life-section">
        <div className="life-section-heading" data-motion="heading">
          <h2 id="day-title">
            From the first coffee
            <br /> to the last plan.
          </h2>
          <p>
            An illustrated student day, with a look at what’s available and what’s still
            to come.
          </p>
        </div>
        <ol data-motion="timeline">
          {studentDay.map((item) => (
            <li key={item.time} data-motion="step">
              <time dateTime={item.time}>{item.label}</time>
              <div className="life-day-photo">
                <Photo image={item.image} alt={item.alt} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const studentQuestions = [
  {
    question: 'Where can I get Kouponly?',
    answer: (
      <>
        Get Kouponly from the App Store or Google Play on the{' '}
        <a href="/download">download page</a>.
      </>
    ),
  },
  {
    question: 'Where do I see student deals and eligibility?',
    answer: (
      <>
        Browse Explore in the app. Availability varies by location. Open an offer to check
        its eligibility, validity and how to redeem it.
      </>
    ),
  },
  {
    question: 'How do I get verified as a student?',
    answer: (
      <>
        Create an account and follow the student verification instructions in the app. If
        you need help with your university or proof of enrollment,{' '}
        <a href="/support">contact support</a>.
      </>
    ),
  },
  {
    question: 'How do I hear about events and workshops?',
    answer: (
      <>
        Join the <a href="/waitlist">waitlist</a> for launch updates. You can also join
        the <a href={whatsappCommunity}>WhatsApp community</a> for deals and alerts.
      </>
    ),
  },
]

function Faq({
  id,
  title,
  questions,
}: {
  id: string
  title: string
  questions: { question: string; answer: ReactNode }[]
}) {
  return (
    <section
      id={id}
      className="life-faq"
      aria-labelledby={`${id}-title`}
      data-motion="heading"
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <div>
        {questions.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

const creatorFormats = [
  {
    title: 'Short-form UGC',
    image: 'format-video',
    alt: 'Illustrative format showing a student filming in a café',
  },
  {
    title: 'Product storytelling',
    image: 'format-product',
    alt: 'Illustrative format showing a student photographing a product',
  },
  {
    title: 'Campus activations',
    image: 'format-campus',
    alt: 'Illustrative format showing student hosts at a campus event',
  },
]

function CreatorFormats({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`life-formats${compact ? ' life-formats--compact' : ''}`}>
      {creatorFormats.map((format) => (
        <figure key={format.image} data-motion="portfolio">
          <Photo image={format.image} alt={format.alt} />
          <figcaption>{format.title}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export function StudentHome() {
  const studentAction = getStudentAction()
  return (
    <PublicPage metadata={lifestyleMetadata['/']}>
      <Hero />
      <BrandMarquee />
      <Discovery />
      <StudentDay />
      <ProductOnboarding />
      <section
        className="life-business-band"
        id="contact"
        aria-labelledby="business-title"
      >
        <div className="life-wrap life-split">
          <div className="life-split-copy" data-motion="heading">
            <p className="life-kicker">For businesses</p>
            <h2 id="business-title">Become their next favourite spot.</h2>
            <p>
              Bring your venue, student offer or local experience to Kouponly so students
              can discover what you do.
            </p>
            <Action href="/brands" tone="lime">
              Partner with Kouponly
            </Action>
          </div>
          <div className="life-feature-venue" data-motion="image">
            <Photo
              image="venue"
              alt="An independent café with warm lighting and a counter"
            />
          </div>
        </div>
      </section>
      <section className="life-ugc-band" aria-labelledby="ugc-preview-title">
        <div className="life-wrap life-split">
          <div className="life-split-copy" data-motion="heading">
            <p className="life-kicker">For brands</p>
            <h2 id="ugc-preview-title">
              Made by students.
              <br /> Built for brands.
            </h2>
            <p>
              Plan student-led short-form content, product stories and campus activations.
            </p>
            <Action href="/ugc-marketing">Explore UGC marketing</Action>
          </div>
          <div>
            <CreatorFormats compact />
            <p className="life-format-note">Illustrative campaign formats</p>
          </div>
        </div>
      </section>
      <div className="life-wrap life-section">
        <Faq id="faq" title="Good to know." questions={studentQuestions} />
      </div>
      <section className="life-final" aria-labelledby="join-title">
        <div className="life-wrap life-section" id="why" data-motion="final">
          <h2 id="join-title">
            The best years of your life
            <br /> deserve better plans.
          </h2>
          <div className="life-actions">
            <Action href={studentAction.href} magnetic>
              {studentAction.label}
            </Action>
            <a className="life-text-link" href="/brands">
              Partner with us <Arrow />
            </a>
          </div>
        </div>
      </section>
    </PublicPage>
  )
}

type EnquiryKind = 'partner' | 'campaign' | 'creator' | 'ambassador'

const enquiries = {
  ambassador: {
    title: 'Apply for the campus ambassador program.',
    subject: 'Kouponly campus ambassador application',
    prompt: 'Tell us about your availability and why you want to join.',
    organization: 'College name',
  },
  partner: {
    title: 'Tell us about your business.',
    subject: 'Kouponly business partnership',
    prompt: 'What would you like to offer students?',
    organization: 'Business name',
  },
  campaign: {
    title: 'Tell us about your campaign.',
    subject: 'Kouponly student creator campaign',
    prompt: 'What are your campaign goals and timing?',
    organization: 'Brand or organization',
  },
  creator: {
    title: 'Tell us what you make.',
    subject: 'Kouponly creator interest',
    prompt: 'What kind of content do you make?',
    organization: '',
  },
}

function EnquiryForm({ kind, id }: { kind: EnquiryKind; id: string }) {
  const details = enquiries[kind]

  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const body = [...data.entries()]
      .filter(([, value]) => String(value).trim())
      .map(([label, value]) => `${label}: ${String(value).trim()}`)
      .join('\n\n')
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(details.subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <section className="life-enquiry" id={id} aria-labelledby={`${id}-title`}>
      <div>
        <h2 id={`${id}-title`}>{details.title}</h2>
        <p>
          Your answers open as a draft in your email app. Review it and send it to{' '}
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      </div>
      <form onSubmit={openDraft}>
        <label>
          Your name
          <input name="Name" autoComplete="name" maxLength={100} required />
        </label>
        <label>
          Email address
          <input
            name="Email"
            type="email"
            autoComplete="email"
            maxLength={160}
            required
          />
        </label>
        {details.organization && (
          <label>
            {details.organization}
            <input
              name={details.organization}
              autoComplete="organization"
              maxLength={120}
              required
            />
          </label>
        )}
        <label>
          City
          <input name="City" autoComplete="address-level2" maxLength={80} required />
        </label>
        {kind === 'partner' && (
          <label>
            Business category
            <select name="Business category" defaultValue="" required>
              <option value="" disabled>
                Choose a category
              </option>
              <option>Food and cafés</option>
              <option>Fitness and sports</option>
              <option>Retail and services</option>
              <option>Events and entertainment</option>
              <option>Other</option>
            </select>
          </label>
        )}
        <label>
          Website or social profile <small>(optional)</small>
          <input name="Website or social profile" maxLength={200} />
        </label>
        <label className="life-form-wide">
          {details.prompt}
          <textarea name="Details" rows={4} maxLength={800} required />
        </label>
        <button type="submit" className="life-action life-action--dark">
          Open email draft <Arrow diagonal />
        </button>
      </form>
    </section>
  )
}

const partnerQuestions = [
  {
    question: 'Which businesses can enquire?',
    answer:
      'We’re interested in cafés, restaurants, independent retailers, studios, gyms, activity spaces and event venues with something useful for students.',
  },
  {
    question: 'How do we set offer terms?',
    answer:
      'Share your proposed benefit with our team. We’ll discuss eligibility, dates and redemption instructions with you before anything is published.',
  },
  {
    question: 'Can I propose an event or activation?',
    answer:
      'Yes. Include your city, venue and what you have in mind in your enquiry so the team can discuss what’s possible.',
  },
]

export function BusinessPage() {
  return (
    <PublicPage metadata={lifestyleMetadata['/brands']}>
      <section className="life-wrap life-split life-partner-hero" data-motion-intro>
        <div className="life-split-copy">
          <p className="life-kicker">For businesses</p>
          <h1>Good businesses deserve to be discovered.</h1>
          <p>
            List your business or brands on Kouponly. Sign up, then contact our team to
            get started.
          </p>
          <div className="life-actions">
            <Action href="/download" tone="lime">
              Get the Kouponly app
            </Action>
            <a className="life-text-link" href="#partner">
              Contact us <Arrow />
            </a>
          </div>
        </div>
        <div className="life-partner-photo">
          <Photo
            image="partner-hero"
            alt="A café owner welcoming students at the counter"
          />
        </div>
      </section>
      <section
        className="life-wrap life-section life-partner-content"
        aria-labelledby="partner-steps"
      >
        <ul className="life-category-list" aria-label="Partnership categories">
          {[
            'Cafés & restaurants',
            'Retail',
            'Fitness studios',
            'Entertainment',
            'Activity venues',
          ].map((category) => (
            <li key={category}>{category}</li>
          ))}
        </ul>
        <div className="life-section-heading">
          <h2 id="partner-steps">From first hello to first visit.</h2>
        </div>
        <ol className="life-steps" data-motion="steps">
          <li>
            <span aria-hidden="true">01</span>
            <h3>Sign up</h3>
            <p>Sign up for Kouponly with your business details.</p>
          </li>
          <li>
            <span aria-hidden="true">02</span>
            <h3>Contact us</h3>
            <p>Contact our team and tell us which business or brands you want to list.</p>
          </li>
          <li>
            <span aria-hidden="true">03</span>
            <h3>List your business</h3>
            <p>Our team will help you prepare your listing for students.</p>
          </li>
        </ol>
        <EnquiryForm kind="partner" id="partner" />
        <Faq
          id="partner-faq"
          title="Partnership questions."
          questions={partnerQuestions}
        />
      </section>
    </PublicPage>
  )
}

export function UgcPage() {
  return (
    <PublicPage metadata={lifestyleMetadata['/ugc-marketing']}>
      <section className="life-creator-hero" data-motion-intro>
        <div className="life-wrap life-split">
          <div className="life-split-copy">
            <p className="life-kicker">For organizations and companies</p>
            <h1>
              Made by students.
              <br />
              Built for brands.
            </h1>
            <p>
              Reach students through advertising in the Kouponly app and across our social
              channels. Share your campaign goals with our team.
            </p>
            <div className="life-actions">
              <Action href="#campaign" tone="lime">
                Discuss a campaign
              </Action>
              <a className="life-text-link" href="#formats">
                See campaign formats <Arrow />
              </a>
              <a className="life-text-link" href="#creators">
                Become a creator <Arrow />
              </a>
            </div>
          </div>
          <div className="life-creator-photo">
            <Photo image="ugc-hero" alt="A student helping run a campus gathering" />
          </div>
        </div>
      </section>
      <section
        className="life-wrap life-section"
        id="formats"
        aria-labelledby="formats-title"
      >
        <div className="life-section-heading">
          <h2 id="formats-title">What we can make together.</h2>
          <p>
            Explore campaign formats for in-app advertising and social media. We’ll agree
            on the approach and deliverables with your team.
          </p>
        </div>
        <CreatorFormats />
      </section>
      <section
        className="life-wrap life-section life-campaign-process"
        aria-labelledby="campaign-process"
      >
        <div className="life-section-heading">
          <h2 id="campaign-process">From brief to delivery.</h2>
        </div>
        <ol className="life-steps" data-motion="steps">
          <li>
            <span aria-hidden="true">01</span>
            <h3>Share your brief</h3>
            <p>
              Tell us your goals, audience, budget, deadlines and where you plan to use
              the content.
            </p>
          </li>
          <li>
            <span aria-hidden="true">02</span>
            <h3>Agree on the scope</h3>
            <p>
              Confirm the creators, deliverables, usage rights, approvals and creator
              compensation before work begins.
            </p>
          </li>
          <li>
            <span aria-hidden="true">03</span>
            <h3>Review the work</h3>
            <p>Review the content and agree on the final assets before publishing.</p>
          </li>
        </ol>
        <EnquiryForm kind="campaign" id="campaign" />
      </section>
    </PublicPage>
  )
}

export function CommunityPage() {
  return (
    <PublicPage metadata={lifestyleMetadata['/community']}>
      <section className="life-community">
        <div className="life-wrap life-split">
          <div className="life-photo-wall">
            <Photo image="friends" alt="Friends on campus" />
            <Photo image="sports" alt="Students playing badminton" />
            <Photo image="community-evening" alt="Students spending time together" />
          </div>
          <div className="life-split-copy">
            <p className="life-kicker">Kouponly Community</p>
            <h1>Campus Ambassador Program</h1>
            <p>
              Represent Kouponly at your college. We welcome students from colleges across
              India, with one male and one female ambassador per college.
            </p>
            <Action href="#apply" tone="lime">
              Apply to be an ambassador
            </Action>
          </div>
        </div>
      </section>
      <section className="life-wrap life-section">
        <div className="life-section-heading">
          <h2>What to expect</h2>
        </div>
        <ol className="life-steps">
          <li>
            <span>01</span>
            <h3>Represent your college</h3>
            <p>Promote Kouponly and represent the brand at your university.</p>
          </li>
          <li>
            <span>02</span>
            <h3>Commit part time</h3>
            <p>Participate throughout the program alongside your studies.</p>
          </li>
          <li>
            <span>03</span>
            <h3>Earn experience</h3>
            <p>
              Receive an internship certificate for your efforts. Strong performers may
              have an opportunity to join full time.
            </p>
          </li>
        </ol>
        <EnquiryForm kind="ambassador" id="apply" />
      </section>
    </PublicPage>
  )
}

export function OpportunitiesPage({ kind }: { kind: 'events' | 'workshops' }) {
  const events = kind === 'events'
  const title = events ? 'Events & experiences' : 'Workshops & opportunities'
  return (
    <PublicPage metadata={lifestyleMetadata[events ? '/events' : '/workshops']}>
      <section className="life-wrap life-section">
        <div className="life-section-heading">
          <h1>{title}</h1>
        </div>
        <div className="life-split">
          <Photo
            image={events ? 'event' : 'workshop'}
            alt={events ? 'Campus event' : 'Student workshop'}
          />
          <div className="life-split-copy">
            <h2>{events ? 'Student experiences' : 'Learn outside class'}</h2>
            <p>
              {events
                ? 'Discover Kouponly events and experiences for students. Check back for upcoming dates.'
                : 'Explore hands-on workshops and opportunities for students. Check back for upcoming sessions.'}
            </p>
            <Action href="/community">Explore the community</Action>
          </div>
        </div>
      </section>
    </PublicPage>
  )
}
