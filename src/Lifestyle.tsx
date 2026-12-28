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
import './desktop-premium.css'
import './homepage-motion.css'
import './desktop-buttons.css'
import './site-refinements.css'
import './mobile-polish.css'
import { partnerShowcase } from './partner-showcase'
import { ReferenceHome } from './ReferenceHome'
import { faqs } from './home-faq'

const instagram = 'https://www.instagram.com/kouponly/'
const instagramIndia = 'https://www.instagram.com/kouponly.in/'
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
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let previous = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = Math.max(0, window.scrollY)
      if (window.innerWidth > 1100) {
        if (y < 90) setHidden(false)
        else if (Math.abs(y - previous) > 5) setHidden(y > previous)
      } else setHidden(false)
      if (Math.abs(y - previous) > 5 || y < 90) previous = y
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const escape = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        document.querySelector('.kp-menu[aria-expanded="true"]')
      ) {
        setOpen(false)
        document.querySelector<HTMLButtonElement>('.kp-menu')?.focus()
      }
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('keydown', escape)
    const resize = () => {
      if (window.innerWidth > 1100) setOpen(false)
      update()
    }
    window.addEventListener('resize', resize)
    update()
    return () => {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', escape)
      window.removeEventListener('resize', resize)
    }
  }, [path])
  return (
    <header className={`kp-header pb-header ${hidden ? ' pb-header--hidden' : ''}`}>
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
          <span className="pb-menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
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
              onClick={() => setOpen(false)}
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
        Join the WhatsApp community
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
  const footerRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const footer = footerRef.current
    if (!footer?.closest('.kp-home-shell') || typeof ResizeObserver === 'undefined')
      return
    const update = () => {
      // Only reveal a footer that fits in the viewport. Long FAQs and short
      // screens always use normal flow, so none of the links get clipped.
      footer.classList.toggle(
        'kp-footer--reveal',
        window.innerWidth > 900 && footer.offsetHeight < window.innerHeight - 96,
      )
    }
    const observer = new ResizeObserver(update)
    observer.observe(footer)
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <footer className="kp-footer" ref={footerRef}>
      <div className="kp-container">
        <div className="kp-footer-main">
          <div>
            <a href="/" className="kp-logo" aria-label="Kouponly home">
              <img
                src="/kouponly-wordmark.webp"
                alt="Kouponly"
                width="600"
                height="142"
              />
            </a>
            <p>Built for students in India.</p>
          </div>
          <div className="kp-footer-links">
            <strong>Explore</strong>
            {navigation
              .filter(({ href }) => href !== '/community')
              .map(({ label, href }) => (
                <a href={href} key={href}>
                  {label}
                </a>
              ))}
            <a href="/download" onClick={() => track('download_click')}>
              Get the app
            </a>
          </div>
          <div className="kp-footer-links">
            <strong>Company</strong>
            <a href="/founders">Founders</a>
            <a href="/investment">Investors</a>
            <a href="/careers">Careers</a>
            <a href="/community">Blog</a>
            <a href="/contact" onClick={() => track('contact_click')}>
              Contact us
            </a>
            <a href="/brands#apply" onClick={() => track('vendor_apply_click')}>
              Partner with us
            </a>
          </div>
          <div className="kp-footer-links">
            <strong>Connect</strong>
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
        <details id="footer-faq" className="pb-footer-faq">
          <summary>Frequently asked questions</summary>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </details>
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
    <div className={path === '/' ? 'kp kp-home-shell' : 'kp'}>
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
  className = '',
}: {
  className?: string
  index: number
  caption?: boolean
  eager?: boolean
}) {
  const event = events[index]
  return (
    <figure className={`kp-event-photo ${className}`}>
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
      title: 'Student discounts',
      text: 'Discover exclusive offers at participating restaurants, cafés, gyms and more.',
      image: '/lifestyle/day-lunch.webp',
      alt: 'Friends sharing a meal at a café',
    },
    {
      id: 'earn',
      name: 'Earn',
      status: 'Coming soon',
      title: 'Paid creative campaigns',
      text: 'Take part in paid brand campaigns and creative challenges when they launch.',
      image: '/lifestyle/day-create.webp',
      alt: 'A student filming a creative video outdoors',
    },
    {
      id: 'grow',
      name: 'Grow',
      status: 'Coming soon',
      title: 'Events and opportunities',
      text: 'Explore planned opportunities including internships, workshops, mentorship and events.',
      image: '/lifestyle/workshop.webp',
      alt: 'Students working together on a hands-on creative project',
    },
  ]
  return (
    <div
      className={`kp-pillars kp-student-pillars ${detailed ? 'kp-pillars--detailed' : ''}`}
    >
      {items.map((p, i) => (
        <article key={p.id} id={detailed ? p.id : undefined} className="kp-pillar">
          <div className="kp-student-photo">
            <img
              src={p.image}
              srcSet={`${p.image.replace('.webp', '-480.webp')} 480w, ${p.image} 960w`}
              sizes="(max-width: 600px) 90vw, (max-width: 900px) 45vw, 33vw"
              alt={p.alt}
              width="960"
              height="540"
              loading="lazy"
              decoding="async"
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
            {i === 0 && <Download variant="outline">Find discounts in the app</Download>}
            {i === 1 && (
              <Link href="/community" variant="outline">
                Get campaign updates
              </Link>
            )}
            {i === 2 && (
              <Link href="/community" variant="outline">
                Explore our community
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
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
      <Section className="kp-page-hero kp-student-hero kp-ambassador-first">
        <div className="kp-ambassador-panel">
          <div>
            <h1>
              Become a <span>Campus Ambassador.</span>
            </h1>
            <p className="kp-lead">
              Represent Kouponly at your college or university. Help students discover
              better deals, bring people together and shape what we build next.
            </p>
            <ul className="kp-ambassador-list">
              <li>Introduce fellow students to Kouponly.</li>
              <li>Support campus activities and gather feedback.</li>
              <li>
                Build practical experience in communication, outreach and leadership.
              </li>
            </ul>
            <Link href="/careers#ambassador-apply" event="ambassador_apply_click">
              Apply to be an ambassador
            </Link>
          </div>
          <EventPhoto index={0} eager />
        </div>
      </Section>
      <Section className="kp-student-pillar-section">
        <h2>Save, Earn and Grow.</h2>
        <Pillars detailed />
      </Section>
      <FAQ
        items={[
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
    </Shell>
  )
}
export function CommunityPage() {
  return (
    <Shell path="/community">
      <Section className="kp-page-hero kp-community-hero">
        <p className="kp-eyebrow">Blog &amp; social updates</p>
        <h1>
          Kouponly <span>in the community.</span>
        </h1>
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
          {events.slice(0, 3).map((e, i) => (
            <EventPhoto key={e.name} index={i} caption />
          ))}
        </div>
      </Section>
      <Section className="kp-community-next">
        <div>
          <h2>Be part of the next event.</h2>
          <p>
            Follow Kouponly for our next community meetup, partner announcements and app
            updates.
          </p>
          <Link href="/events" variant="outline">
            See upcoming events
          </Link>
        </div>
        <div>
          <h2>Bring Kouponly to your campus.</h2>
          <p>Help organise student meetups and connect your campus with Kouponly.</p>
          <Link
            href="/careers#ambassador-apply"
            variant="outline"
            event="ambassador_apply_click"
          >
            Explore the ambassador programme
          </Link>
        </div>
      </Section>
    </Shell>
  )
}
function EnquiryForm({ kind }: { kind: 'vendor' | 'general' | 'ambassador' }) {
  const vendor = kind === 'vendor'
  const ambassador = kind === 'ambassador'
  const application = vendor || ambassador
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [token, setToken] = useState('')
  const [captchaError, setCaptchaError] = useState(false)
  const captcha = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const submitting = useRef(false)
  const local = import.meta.env.DEV
  useEffect(() => {
    if (local) return
    let disposed = false
    const render = () => {
      if (!disposed && captcha.current && window.turnstile && widget.current === null)
        widget.current = window.turnstile.render(captcha.current, {
          sitekey: '0x4AAAAAAFSnYhXbadK8llya',
          callback: (value: string) => {
            setToken(value)
            setCaptchaError(false)
          },
          'expired-callback': () => setToken(''),
          'error-callback': () => {
            setToken('')
            setCaptchaError(true)
          },
        })
    }
    let attachedScript: HTMLScriptElement | null = null
    const onScriptError = () => {
      if (!disposed) setCaptchaError(true)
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
      attachedScript = script
      script.addEventListener('load', render)
      script.addEventListener('error', onScriptError)
    }
    return () => {
      disposed = true
      attachedScript?.removeEventListener('load', render)
      attachedScript?.removeEventListener('error', onScriptError)
      if (widget.current !== null) {
        window.turnstile?.remove(widget.current)
        widget.current = null
      }
    }
  }, [local])
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (submitting.current || status === 'sending' || (!local && !token)) return
    submitting.current = true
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
          : application
            ? 'Thank you. Your application has been sent to our team.'
            : 'Thank you. Your message has been sent to our team.',
      )
      form.reset()
      if (widget.current !== null) window.turnstile?.reset(widget.current)
      setToken('')
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error ? error.message : 'Could not submit. Please try again.',
      )
      if (widget.current !== null) window.turnstile?.reset(widget.current)
      setToken('')
    } finally {
      submitting.current = false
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
    <label className={vendor && name === 'city' ? 'kp-field-wide' : undefined}>
      {label}
      {!required && <span> (optional)</span>}
      <input
        name={name}
        type={type}
        required={required}
        maxLength={maxLength}
        inputMode={type === 'tel' ? 'tel' : undefined}
        onChange={
          type === 'tel'
            ? (e) => {
                const value = e.currentTarget.value
                const digits = value.replace(/\D/g, '').length
                e.currentTarget.setCustomValidity(
                  value && (!/^\+?[0-9 ()-]+$/.test(value) || digits < 7 || digits > 15)
                    ? 'Enter a valid phone number with 7 to 15 digits.'
                    : '',
                )
              }
            : undefined
        }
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
          </>
        )}
        {ambassador && (
          <>
            {input('College or university', 'campus')}
            {input('City', 'city', 'text', true, 120)}
          </>
        )}
        {!vendor && (
          <label className="kp-field-wide">
            {vendor
              ? 'Tell us about your business and proposed offers'
              : ambassador
                ? 'Why would you like to become a Campus Ambassador?'
                : 'How can we help?'}
            <textarea name="message" rows={5} required={!vendor} maxLength={2000} />
          </label>
        )}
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
          : application
            ? 'Submit application'
            : 'Send enquiry'}
      </button>
      {(status === 'error' || captchaError) && (
        <button
          type="button"
          className="kp-btn kp-btn--outline kp-email-alternative"
          onClick={composeEmail}
        >
          Open in email app
        </button>
      )}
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
      <div className="kp-business-layout">
        <Section className="kp-page-hero kp-business-hero kp-partnership-intro">
          <div>
            <p className="kp-eyebrow">For businesses</p>
            <h1>
              Reach <span>Students.</span>
            </h1>
            <p className="kp-lead">Introduce your brand to students across India.</p>
          </div>
          <EventPhoto index={0} eager />
        </Section>
        <Section id="apply" className="kp-soft kp-partnership-form">
          <div className="kp-form-layout">
            <div>
              <p className="kp-eyebrow">Partner with Kouponly</p>
              <h2>Become a vendor.</h2>
              <p>Apply below. We’ll be in touch.</p>
              <a href={`mailto:${contactEmail}`} onClick={() => track('email_click')}>
                {contactEmail}
              </a>
            </div>
            <EnquiryForm kind="vendor" />
          </div>
        </Section>
        <Section id="partners" className="kp-partnership-logos">
          <h2>A few of our partners</h2>
          <div className="kp-vendor-logo-grid">
            {partnerShowcase.map((brand) => (
              <figure key={brand.name} className="kp-vendor-entry">
                <div
                  className={`kp-vendor-circle${brand.fullBleed ? ' kp-vendor-full' : ''}`}
                >
                  <img
                    src={brand.image}
                    alt=""
                    loading="lazy"
                    width="160"
                    height="160"
                    decoding="async"
                  />
                </div>
                <figcaption>{brand.name}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      </div>
      <FAQ
        items={[
          [
            'What kinds of businesses can apply?',
            'Any business, regardless of category, can apply to become a Kouponly vendor.',
          ],
          [
            'Do offers need to be exclusive?',
            'Public offers are welcome, but exclusive student discounts are encouraged.',
          ],
          [
            'How does onboarding work?',
            'Submit your application and our team will be in touch to guide you through onboarding.',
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
        <p className="kp-lead">
          Kouponly was founded by Neil Jose Pillard and Aazam Thakur.
        </p>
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
                <h2>{f.fullName}</h2>
                <p>
                  {f.id === 'neil'
                    ? 'Leads business development, operations and growth. Experienced in building student communities and commercial partnerships.'
                    : 'Leads product, engineering and technology. Experienced in data, AI and building scalable platforms.'}
                </p>
                <Link href={f.linkedin} variant="outline" className="kp-linkedin">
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
      <Section className="kp-page-hero kp-careers-hero">
        <h1>
          Be a student <span>ambassador.</span>
        </h1>
        <p className="kp-lead">
          Bring Kouponly to your campus and help shape a better student experience.
        </p>
        <Link href="#ambassador-apply" event="ambassador_apply_click">
          Become a Campus Ambassador
        </Link>
      </Section>
      <Section className="kp-ambassador-details">
        <div className="kp-careers-intro">
          <div>
            <h2>Be the connection between Kouponly and your campus.</h2>
            <p>
              Our ambassadors help students discover Kouponly, listen to what their campus
              needs and work with our team on community activities. It’s an opportunity to
              learn by doing alongside your studies.
            </p>
          </div>
          <EventPhoto index={1} />
        </div>
        <h2>What you’ll do.</h2>
        <div className="kp-steps kp-business-benefits">
          <article>
            <h3>Student outreach</h3>
            <p>
              Introduce Kouponly to fellow students and help them understand how to use
              the app.
            </p>
          </article>
          <article>
            <h3>Campus activities</h3>
            <p>
              Help organise meetups and community initiatives, and share ideas for new
              events.
            </p>
          </article>
          <article>
            <h3>Feedback and growth</h3>
            <p>
              Share student feedback and ideas with our team while building leadership and
              communication skills.
            </p>
          </article>
        </div>
      </Section>
      <Section id="ambassador-apply" className="kp-soft">
        <div className="kp-form-layout">
          <div>
            <h2>Apply to be a Campus Ambassador.</h2>
            <p>
              Tell us about your campus and why you want to join. Our team will review
              your application and get in touch.
            </p>
            <p>
              Questions? <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </p>
          </div>
          <EnquiryForm kind="ambassador" />
        </div>
      </Section>
      <Section className="kp-career-email">
        <h2>Want to join the Kouponly team?</h2>
        <p>
          Email us with a short introduction, the role or area you’re interested in, why
          you want to work with Kouponly, and your CV or portfolio if available.
        </p>
        <a
          className="kp-btn kp-btn--outline"
          href={`mailto:${contactEmail}?subject=Careers%20at%20Kouponly&body=Name%3A%0AInterested%20role%3A%0AWhy%20Kouponly%3A%0ACV%20or%20portfolio%3A%0A`}
          onClick={() => track('email_click')}
        >
          Apply by email
        </a>
      </Section>
    </Shell>
  )
}
export function ContactPage() {
  return (
    <Shell path="/contact">
      <Section className="kp-page-hero kp-contact-hero">
        <h1>
          Contact <span>Kouponly.</span>
        </h1>
        <p className="kp-lead">
          Questions, feedback or collaboration ideas? Get in touch directly.
        </p>
        <a
          className="kp-btn kp-btn--primary"
          href={`mailto:${contactEmail}`}
          onClick={() => track('email_click')}
        >
          {contactEmail}
        </a>
      </Section>
      <Section className="kp-contact-options">
        <div className="kp-contact-grid">
          <article>
            <h2>For businesses</h2>
            <p>List your offers or discuss a partnership.</p>
            <Link href="/brands#apply" variant="outline" event="vendor_apply_click">
              Partner with us
            </Link>
          </article>
          <article>
            <h2>App support</h2>
            <p>Need help with verification, your account or an offer?</p>
            <Link href="/support" variant="outline">
              Visit support
            </Link>
          </article>
        </div>
        <SocialLinks />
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

export function PublicInvestorPage() {
  return (
    <Shell path="/investment">
      <Section className="kp-page-hero pb-inner-hero">
        <h1>
          Invest in the <span>student economy.</span>
        </h1>
        <p className="kp-lead">
          Kouponly is an Indian student technology startup connecting students with
          businesses through meaningful discounts, experiences and opportunities.
        </p>
        <div className="kp-actions">
          <Link href={`mailto:${contactEmail}?subject=Kouponly%20investor%20enquiry`}>
            Investor enquiries
          </Link>
          <Link href="/founders" variant="outline">
            Meet our founders
          </Link>
        </div>
      </Section>
      <Section>
        <h2>What we’re building</h2>
        <div className="kp-steps kp-business-benefits">
          <article>
            <h3>Save</h3>
            <p>
              Student discounts at participating businesses are available in the Kouponly
              app today.
            </p>
          </article>
          <article>
            <h3>Earn</h3>
            <p>
              We plan to introduce creative brand campaigns and paid challenges for
              students.
            </p>
          </article>
          <article>
            <h3>Grow</h3>
            <p>
              Our vision includes student events, experiences and opportunities to build
              skills and connections.
            </p>
          </article>
        </div>
      </Section>
      <Section>
        <h2>Our founders</h2>
        <p>
          Neil Jose Pillard, Founder &amp; CEO, and Aazam Thakur, Co-founder &amp; CTO,
          lead Kouponly.
        </p>
        <div className="kp-actions">
          <Link href="/founders" variant="outline">
            Meet Neil and Aazam
          </Link>
          <Link href="/brands" variant="outline">
            Business partnerships
          </Link>
        </div>
      </Section>
    </Shell>
  )
}
