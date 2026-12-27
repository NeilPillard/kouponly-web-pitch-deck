import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { navigation } from './lifestyle-shell'
import { whatsappCommunity } from './community-link'
import { founders } from './content'
import {
  contactEmail,
  emailContent,
  parseEnquiry,
  track,
  type ConversionEvent,
} from './lib/enquiry'
import './lifestyle.css'
import '@fontsource/passion-one/latin-700.css'
import './peekabox-layout.css'
import { ReferenceHome } from './ReferenceHome'

const instagram = 'https://www.instagram.com/kouponly/'
const instagramIndia = 'https://www.instagram.com/kouponly.in/'
const categories = [
  'Food & cafés',
  'Fitness',
  'Beauty & wellness',
  'Entertainment',
  'Shopping',
  'Experiences',
]
const events = [
  {
    name: 'app',
    alt: 'Students showing the Kouponly app on their phones at the first community event',
    caption: 'Our first community event in Kochi.',
  },
  {
    name: 'friends',
    alt: 'Students meeting and spending time together at ViiBee The Cafe',
    caption: 'Students meeting at ViiBee The Cafe.',
  },
  {
    name: 'red-bull',
    alt: 'Red Bull being handed to an attendee at the Kouponly community event',
    caption: 'Red Bull at our event.',
  },
  {
    name: 'crowd',
    alt: 'The student community gathered around a table showing the Kouponly app',
    caption: 'Trying the Kouponly app together.',
  },
]
function Link({
  href,
  children,
  variant = 'primary',
  event,
  className = '',
}: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'outline' | 'text' | 'green'
  event?: ConversionEvent
  className?: string
}) {
  const external = href.startsWith('https:')
  return (
    <a
      className={`kp-btn kp-btn--${variant} ${className}`}
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={event ? () => track(event) : undefined}
    >
      {children}
      <span aria-hidden="true">{external ? '↗' : '→'}</span>
    </a>
  )
}
function Download({
  variant = 'primary',
  children = 'Get the app',
}: {
  variant?: 'primary' | 'outline' | 'text' | 'green'
  children?: ReactNode
}) {
  return (
    <Link href="/download" variant={variant} event="download_click">
      {children}
    </Link>
  )
}
export function SiteHeader({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const update = () => setCompact(window.scrollY > 180)
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('keydown', escape)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  return (
    <header className={`kp-header pb-header ${compact ? 'pb-header--compact' : ''}`}>
      <div className="kp-header-inner">
        <a href="/" className="kp-logo" aria-label="Kouponly home">
          <img src="/kouponly-wordmark.webp" width="600" height="142" alt="Kouponly" />
        </a>
        <button
          type="button"
          className="kp-menu"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Menu'}
          aria-controls="kp-nav"
          onClick={() => setOpen(!open)}
        >
          <span className="pb-menu-icon" aria-hidden="true" />
        </button>
        <nav
          id="kp-nav"
          aria-label="Main navigation"
          className={open ? 'kp-nav kp-nav--open' : 'kp-nav'}
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={path === item.href ? 'page' : undefined}
              onClick={() => {
                setOpen(false)
                if (item.href === '/contact') track('contact_click')
              }}
            >
              {item.label}
            </a>
          ))}
          <div className="pb-mobile-actions">
            <a
              className="pb-nav-cta pb-nav-partner"
              href="/brands#apply"
              onClick={() => track('vendor_apply_click')}
            >
              Partner with us
            </a>
            <a
              className="pb-nav-cta pb-nav-app"
              href="/download"
              onClick={() => track('download_click')}
            >
              Get the app
            </a>
          </div>
        </nav>
        <div className="pb-header-actions">
          <a
            className="pb-nav-cta pb-nav-partner"
            href="/brands#apply"
            onClick={() => track('vendor_apply_click')}
          >
            Partner with us
          </a>
          <a
            className="pb-nav-cta pb-nav-app"
            href="/download"
            onClick={() => track('download_click')}
          >
            Get the app
          </a>
        </div>
      </div>
    </header>
  )
}
function SocialLinks() {
  return (
    <div className="kp-social-links">
      <Link href={whatsappCommunity} variant="outline" event="whatsapp_click">
        Join WhatsApp
      </Link>
      <Link href={instagram} variant="outline" event="instagram_main_click">
        @kouponly
      </Link>
      <Link href={instagramIndia} variant="outline" event="instagram_india_click">
        @kouponly.in
      </Link>
    </div>
  )
}
export function SiteFooter() {
  return (
    <footer className="kp-footer">
      <div className="kp-container">
        <div className="kp-footer-main">
          <div>
            <a href="/" className="kp-logo" aria-label="Kouponly home">
              <img
                src="/kouponly-wordmark-light.webp"
                alt="Kouponly"
                width="600"
                height="142"
              />
            </a>
            <p>
              Save. Earn. Grow.
              <br />
              Built for students in India.
            </p>
          </div>
          <div className="kp-footer-links">
            <strong>Explore</strong>
            <a href="/">Home</a>
            <a href="/founders">Team</a>
            <a href="/careers">Careers</a>
            <a href="/community">Blog</a>
            <a href="/students">For Students</a>
            <a href="/brands#apply" onClick={() => track('vendor_apply_click')}>
              Partner with us
            </a>
            <a href="/download" onClick={() => track('download_click')}>
              Get the app
            </a>
          </div>
          <div className="kp-footer-links">
            <strong>Connect</strong>
            <a href="/contact" onClick={() => track('contact_click')}>
              Contact us
            </a>
            <a href={`mailto:${contactEmail}`} onClick={() => track('email_click')}>
              {contactEmail}
            </a>
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('instagram_main_click')}
            >
              Instagram @kouponly
            </a>
            <a
              href={instagramIndia}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('instagram_india_click')}
            >
              Instagram @kouponly.in
            </a>
            <a
              href={whatsappCommunity}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click')}
            >
              WhatsApp community
            </a>
          </div>
        </div>
        <div className="pb-footer-wordmark">
          <img
            src="/kouponly-wordmark-light.webp"
            alt=""
            width="600"
            height="142"
            loading="lazy"
          />
        </div>
        <div className="kp-footer-bottom">
          <span>© 2026 Kouponly</span>
          <div>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/support">Support</a>
            <a href="/delete-account">Delete account</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
export function PublicPage({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="kp">
      <a className="kp-skip" href="#main-content">
        Skip to content
      </a>
      <SiteHeader path={path} />
      <div id="main-content" tabIndex={-1}>
        {children}
      </div>
      <SiteFooter />
    </div>
  )
}
function Shell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <PublicPage path={path}>
      <main>{children}</main>
    </PublicPage>
  )
}
function Section({
  id,
  children,
  className = '',
}: {
  id?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={`kp-section ${className}`}>
      <div className="kp-container">{children}</div>
    </section>
  )
}
function EventPhoto({
  index,
  caption = false,
  eager = false,
}: {
  index: number
  caption?: boolean
  eager?: boolean
}) {
  const event = events[index]
  return (
    <figure className="kp-event-photo">
      <img
        src={`/lifestyle/community/${event.name}-1280.webp`}
        srcSet={`/lifestyle/community/${event.name}-640.webp 640w, /lifestyle/community/${event.name}-1280.webp 1280w`}
        sizes="(max-width: 720px) 94vw, 55vw"
        alt={event.alt}
        width="1280"
        height="720"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      {caption && <figcaption>{event.caption}</figcaption>}
    </figure>
  )
}
function Pillars({ detailed = false }: { detailed?: boolean }) {
  const items = [
    {
      id: 'deals',
      name: 'Save',
      status: 'Available now',
      title: 'Spend less. Live more.',
      text: 'Discover meaningful student discounts at participating businesses. Browse offers for free in the Kouponly app.',
      image: 'cafe.webp',
      alt: 'Coffee and food at a café',
    },
    {
      id: 'earn',
      name: 'Earn',
      status: 'Coming soon',
      title: 'Create. Get paid.',
      text: 'Take part in paid creative campaigns, challenges, UGC and freelance projects. Earn real money through eligible opportunities.',
      image: 'day-create.webp',
      alt: 'A person creating content with a phone',
    },
    {
      id: 'grow',
      name: 'Grow',
      status: 'Coming soon',
      title: 'Go beyond the classroom.',
      text: 'Explore internships, workshops, mentorship, competitions and events that help you build skills and discover new opportunities.',
      image: 'workshop.webp',
      alt: 'Students working together in a workshop',
    },
  ]
  return (
    <div className={`kp-pillars ${detailed ? 'kp-pillars--detailed' : ''}`}>
      {items.map((p, i) => (
        <article key={p.id} id={detailed ? p.id : undefined} className="kp-pillar">
          <div className="kp-pillar-image">
            <img
              src={`/lifestyle/${p.image}`}
              alt={p.alt}
              loading="lazy"
              width="600"
              height="400"
            />
          </div>
          <div className="kp-pillar-content">
            <div className="kp-pillar-label">
              <h3>{p.name}</h3>
              <span className={i === 0 ? 'kp-status kp-status--live' : 'kp-status'}>
                {p.status}
              </span>
            </div>
            <h4>{p.title}</h4>
            <p>{p.text}</p>
            {detailed &&
              (i === 0 ? (
                <Download variant="text">Find discounts in the app</Download>
              ) : (
                <Link href="/community" variant="text">
                  Stay connected
                </Link>
              ))}
          </div>
        </article>
      ))}
    </div>
  )
}
function HowItWorks() {
  return (
    <Section id="how-it-works" className="kp-soft">
      <div className="kp-heading">
        <h2>Three steps to saving.</h2>
        <p>Discover offers on the app and unlock them after student verification.</p>
      </div>
      <div className="kp-steps">
        {[
          ['01', 'Get Kouponly', 'Download the free app on iOS or Android.'],
          [
            '02',
            'Verify your eligibility',
            'Create an account and follow the verification instructions in the app.',
          ],
          [
            '03',
            'Redeem an offer',
            'Choose an eligible offer and follow the redemption instructions at the business.',
          ],
        ].map(([num, title, copy]) => (
          <article key={num}>
            <span className="kp-step-number" aria-hidden="true">
              {num}
            </span>
            <h3>{title}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </div>
    </Section>
  )
}
function Closing() {
  return (
    <Section className="kp-closing">
      <div>
        <h2>Make more of student life.</h2>
        <p>Start saving. The rest is just getting started.</p>
        <Download />
      </div>
    </Section>
  )
}
function FAQ({ items }: { items: [string, string][] }) {
  return (
    <Section className="kp-faq">
      <h2>Frequently asked questions</h2>
      <div>
        {items.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
export function StudentHome() {
  return (
    <Shell path="/">
      <ReferenceHome />
    </Shell>
  )
}
export function StudentsPage() {
  return (
    <Shell path="/students">
      <Section className="kp-page-hero">
        <p className="kp-eyebrow">For students</p>
        <h1>
          Student discounts <span>and more.</span>
        </h1>
        <p className="kp-lead">
          Discover student discounts on food, fitness, beauty and more. Paid campaigns and
          growth opportunities are in development.
        </p>
        <Download />
      </Section>
      <Section>
        <h2>Save, earn and grow.</h2>
        <Pillars detailed />
      </Section>
      <HowItWorks />
      <FAQ
        items={[
          [
            'Is Kouponly free?',
            'Yes. Students can download Kouponly and browse offers for free. Individual offers may have their own terms.',
          ],
          [
            'Who can use Kouponly?',
            'Kouponly is built for students and recent graduates in India. Account and offer eligibility are subject to the app’s verification requirements and terms.',
          ],
          [
            'Can I earn money or find internships now?',
            'Save is available now. Paid creative campaigns and growth opportunities are being developed. Follow the community for updates.',
          ],
          [
            'Where can I see student discounts?',
            'Download Kouponly to see participating businesses and available offers in the app.',
          ],
        ]}
      />
      <Closing />
    </Shell>
  )
}
export function CommunityPage() {
  return (
    <Shell path="/community">
      <Section className="kp-page-hero">
        <p className="kp-eyebrow">Blog &amp; social updates</p>
        <h1>
          Kouponly <span>in the community.</span>
        </h1>
        <p className="kp-lead">
          Meet students, hear about new offers and be first to know about campaigns,
          events and opportunities.
        </p>
        <SocialLinks />
      </Section>
      <Section id="events" className="kp-event-section">
        <div className="kp-heading">
          <div>
            <p className="kp-eyebrow">10 December 2026 · Kochi</p>
            <h2>Our first community event.</h2>
          </div>
          <p>
            We brought students together at ViiBee The Cafe for a small prototype launch,
            activities and conversations about student life.
          </p>
        </div>
        <div className="kp-gallery">
          {events.map((e, i) => (
            <EventPhoto key={e.name} index={i} caption />
          ))}
        </div>
      </Section>
      <Section className="kp-soft">
        <div className="kp-heading">
          <div>
            <h2>Want to get involved?</h2>
            <p>
              Help build the Kouponly community at your campus. Explore student ambassador
              opportunities.
            </p>
          </div>
          <Link href="/careers">Student ambassadors</Link>
        </div>
      </Section>
      <Closing />
    </Shell>
  )
}
function EnquiryForm({ kind }: { kind: 'vendor' | 'general' }) {
  const vendor = kind === 'vendor'
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [token, setToken] = useState('')
  const [captchaError, setCaptchaError] = useState(false)
  const captcha = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const local = import.meta.env.DEV
  useEffect(() => {
    if (local) return
    let disposed = false
    const render = () => {
      if (!disposed && captcha.current && window.turnstile && widget.current === null)
        widget.current = window.turnstile.render(captcha.current, {
          sitekey: '0x4AAAAAAFSnYhXbadK8llya',
          callback: setToken,
          'expired-callback': () => setToken(''),
          'error-callback': () => {
            setToken('')
            setCaptchaError(true)
          },
        })
    }
    if (window.turnstile) render()
    else {
      let script = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]',
      )
      if (!script) {
        script = document.createElement('script')
        script.src =
          'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        document.head.append(script)
      }
      script.addEventListener('load', render)
      script.addEventListener('error', () => setCaptchaError(true))
    }
    return () => {
      disposed = true
      if (widget.current !== null) {
        window.turnstile?.remove(widget.current)
        widget.current = null
      }
    }
  }, [local])
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    setStatus('sending')
    setMessage('')
    try {
      const data = Object.fromEntries(new FormData(form))
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, kind, token }),
      })
      const result = await response.json()
      if (!response.ok)
        throw new Error(result.error || 'Could not submit. Please try again.')
      setStatus('success')
      setMessage(
        result.preview
          ? 'Local test received. No email was sent.'
          : vendor
            ? 'Thank you. Your application has been sent to our team.'
            : 'Thank you. Your message has been sent to our team.',
      )
      form.reset()
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error ? error.message : 'Could not submit. Please try again.',
      )
      if (widget.current !== null) window.turnstile?.reset(widget.current)
      setToken('')
    }
  }
  function composeEmail() {
    const form = formRef.current
    if (!form || !form.reportValidity()) return
    const data = parseEnquiry({ ...Object.fromEntries(new FormData(form)), kind })
    if (!data) return
    const { subject, text } = emailContent(data)
    track('email_click')
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
    setStatus('idle')
    setMessage(
      'Send the draft from your email app to complete your enquiry. Nothing is sent automatically.',
    )
  }
  const input = (
    label: string,
    name: string,
    type = 'text',
    required = true,
    maxLength = 160,
  ) => (
    <label>
      {label}
      {!required && <span> (optional)</span>}
      <input
        name={name}
        type={type}
        required={required}
        maxLength={maxLength}
        autoComplete={
          name === 'name'
            ? 'name'
            : name === 'email'
              ? 'email'
              : name === 'phone'
                ? 'tel'
                : name === 'business'
                  ? 'organization'
                  : name === 'city'
                    ? 'address-level2'
                    : 'off'
        }
      />
    </label>
  )
  return (
    <form ref={formRef} className="kp-form" onSubmit={submit}>
      <div className="kp-form-grid">
        {input('Your name', 'name', 'text', true, 100)}
        {input('Email address', 'email', 'email', true, 254)}
        {vendor && (
          <>
            {input('Business name', 'business')}
            {input('Phone number', 'phone', 'tel', true, 40)}
            {input('City', 'city', 'text', true, 120)}
            <label>
              Business category
              <select name="category" required defaultValue="">
                <option value="" disabled>
                  Select category
                </option>
                {[...categories, 'Other'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="kp-field-wide">
              {input('Website or Instagram', 'website', 'text', false, 400)}
            </div>
          </>
        )}
        <label className="kp-field-wide">
          {vendor
            ? 'Tell us about your business and proposed offers'
            : 'How can we help?'}
          <textarea name="message" rows={5} required maxLength={2000} />
        </label>
      </div>
      <div className="kp-honeypot" aria-hidden="true">
        <label>
          Leave this blank
          <input name="honeypot" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className="kp-note">
        We use these details to respond to your enquiry. Read our{' '}
        <a href="/privacy">privacy policy</a>.
      </p>
      {!local && <div ref={captcha} />}
      {captchaError && (
        <p role="alert">
          Verification could not load. Try reloading or email us directly.
        </p>
      )}
      <button
        className="kp-btn kp-btn--primary"
        disabled={status === 'sending' || (!local && !token)}
        type="submit"
      >
        {status === 'sending'
          ? 'Sending…'
          : vendor
            ? 'Submit application'
            : 'Send enquiry'}{' '}
        <span aria-hidden="true">→</span>
      </button>
      <button
        type="button"
        className="kp-btn kp-btn--outline kp-email-alternative"
        onClick={composeEmail}
      >
        Open in email app
      </button>
      {message && (
        <p
          role={status === 'error' ? 'alert' : 'status'}
          className={
            status === 'error'
              ? 'kp-form-error'
              : status === 'success'
                ? 'kp-form-success'
                : 'kp-note'
          }
        >
          {message}
        </p>
      )}
    </form>
  )
}
export function BusinessPage() {
  return (
    <Shell path="/brands">
      <Section className="kp-page-hero kp-business-hero">
        <div>
          <p className="kp-eyebrow">For businesses</p>
          <h1>
            Reach <span>student customers.</span>
          </h1>
          <p className="kp-lead">
            List your offers on Kouponly and introduce your business to students in India.
          </p>
          <Link href="#apply" event="vendor_apply_click">
            Become a vendor
          </Link>
        </div>
        <EventPhoto index={2} eager />
      </Section>
      <Section>
        <h2>How businesses use Kouponly.</h2>
        <div className="kp-steps kp-business-benefits">
          <article>
            <h3>Bring students to your business.</h3>
            <p>
              List offers in the app and give students a reason to discover your brand.
              Public offers are welcome, but exclusive student offers are encouraged.
            </p>
          </article>
          <article>
            <h3>Give students a reason to return.</h3>
            <p>Create student-friendly offers that encourage repeat visits.</p>
          </article>
          <article id="campaigns">
            <span className="kp-status">Coming soon</span>
            <h3>Student marketing and creative campaigns.</h3>
            <p>
              Explore future UGC, paid creative campaigns and on-campus activations built
              around your brand.
            </p>
          </article>
        </div>
      </Section>
      <Section id="apply" className="kp-soft">
        <div className="kp-form-layout">
          <div>
            <p className="kp-eyebrow">Partner with Kouponly</p>
            <h2>Apply to become a vendor.</h2>
            <p>
              Tell us about your business. Our team will review your details and get in
              touch about next steps.
            </p>
            <a href={`mailto:${contactEmail}`} onClick={() => track('email_click')}>
              {contactEmail}
            </a>
          </div>
          <EnquiryForm kind="vendor" />
        </div>
      </Section>
      <FAQ
        items={[
          [
            'What kinds of businesses can apply?',
            'Restaurants, cafés, fitness, beauty, retail, entertainment and other student-relevant businesses are welcome to apply.',
          ],
          [
            'Do offers need to be exclusive?',
            'You can list public offers, but we encourage better, exclusive student discounts whenever possible.',
          ],
          [
            'How does onboarding work?',
            'Submit the application and our team will contact you to discuss your offers and onboarding.',
          ],
        ]}
      />
    </Shell>
  )
}
export function AboutPage() {
  return (
    <Shell path="/founders">
      <Section className="kp-page-hero pb-inner-hero">
        <h1>
          Meet the <span>founders.</span>
        </h1>
        <p className="kp-lead">Building a student super app for India.</p>
      </Section>
      <Section>
        <div className="kp-founders">
          {founders.map((f) => (
            <article key={f.id}>
              <img
                src={`/lifestyle/founders/${f.id}.webp`}
                alt={f.fullName}
                width="640"
                height="640"
                loading="lazy"
              />
              <div>
                <p className="kp-eyebrow">
                  {f.id === 'neil' ? 'Founder & CEO' : 'Co-founder & CTO'}
                </p>
                <h3>{f.fullName}</h3>
                <p>
                  {f.id === 'neil'
                    ? 'Leads business development, operations and growth. Experienced in building student communities and commercial partnerships.'
                    : 'Leads product, engineering and technology. Experienced in data, AI and building scalable platforms.'}
                </p>
                <Link href={f.linkedin} variant="text">
                  LinkedIn
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>
    </Shell>
  )
}
export function CareersPage() {
  return (
    <Shell path="/careers">
      <Section className="kp-page-hero pb-inner-hero">
        <h1>
          Be a student <span>ambassador.</span>
        </h1>
        <p className="kp-lead">
          Help students at your campus discover Kouponly and support community events.
        </p>
        <a
          className="kp-btn kp-btn--primary"
          href={`mailto:${contactEmail}?subject=Kouponly%20Student%20Ambassador%20Application&body=Name%3A%0ACollege%20or%20university%3A%0ACity%3A%0AWhy%20I%20want%20to%20join%3A%0A`}
          onClick={() => track('email_click')}
        >
          Apply by email →
        </a>
      </Section>
      <Section className="kp-business-hero">
        <EventPhoto index={0} eager />
        <div>
          <h2>What ambassadors do.</h2>
          <p>
            Connect with fellow students, help people discover Kouponly and support
            community events. Tell us about yourself and your campus to express interest
            in future ambassador opportunities.
          </p>
          <SocialLinks />
        </div>
      </Section>
    </Shell>
  )
}
export function ContactPage() {
  return (
    <Shell path="/contact">
      <Section className="kp-page-hero">
        <p className="kp-eyebrow">Contact</p>
        <h1>
          Let’s <span>talk.</span>
        </h1>
        <p className="kp-lead">
          Businesses, students and collaborators: get in touch with our team.
        </p>
      </Section>
      <Section className="kp-soft">
        <div className="kp-form-layout">
          <div>
            <h2>Send us a message.</h2>
            <p>
              Want to list your business or discuss a partnership? Use our vendor
              application or email our team directly.
            </p>
            <Link href="/brands#apply" variant="outline" event="vendor_apply_click">
              Apply as a vendor
            </Link>
            <p>
              Prefer email?{' '}
              <a href={`mailto:${contactEmail}`} onClick={() => track('email_click')}>
                {contactEmail}
              </a>
            </p>
            <SocialLinks />
          </div>
          <EnquiryForm kind="general" />
        </div>
      </Section>
    </Shell>
  )
}
export function NotFound() {
  return (
    <Shell path="/404">
      <Section className="kp-page-hero">
        <h1>Page not found.</h1>
        <p>That page may have moved.</p>
        <Link href="/">Back to home</Link>
      </Section>
    </Shell>
  )
}
