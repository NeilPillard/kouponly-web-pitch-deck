import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { partnerShowcase } from './partner-showcase'

describe('Kouponly student ecosystem home', () => {
  it('keeps existing deep links and makes the student routes easy to find', () => {
    const { container } = render(<App />)

    for (const id of ['hero', 'what-is-it', 'who-is-it-for', 'why', 'contact']) {
      expect(container.querySelector(`#${id}`)).toBeInTheDocument()
    }
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /India’s student.*super app./,
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getByRole('link', { name: 'Explore our community' })).toHaveAttribute(
      'href',
      '/community',
    )
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Get the app' }),
    ).toHaveAttribute('href', '/download')
    expect(
      within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Founders' }),
    ).toHaveAttribute('href', '/founders')
  })

  it.each([
    '/',
    '/students',
    '/brands',
    '/events',
    '/founders',
    '/investment',
    '/careers',
    '/contact',
    '/community',
    '/privacy',
    '/terms',
    '/support',
    '/delete-account',
  ])('shares the same navigation and footer on %s', (pathname) => {
    render(<App pathname={pathname} />)
    const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }))
    const footer = within(screen.getByRole('contentinfo'))
    for (const [name, href] of [
      ['Home', '/'],
      ['For Students', '/students'],
      ['For Businesses', '/brands'],
      ['Events', '/events'],
      ['Blog', '/community'],
    ]) {
      expect(nav.getByRole('link', { name })).toHaveAttribute('href', href)
      expect(footer.getByRole('link', { name })).toHaveAttribute('href', href)
    }
    for (const [name, href] of [
      ['Founders', '/founders'],
      ['Investors', '/investment'],
      ['Careers', '/careers'],
      ['Contact us', '/contact'],
    ]) {
      expect(
        nav.queryByRole('link', {
          name: name === 'Contact us' ? 'Contact' : name,
        }),
      ).not.toBeInTheDocument()
      expect(footer.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  it('keeps the home hero focused on the download action without a floating phone or perks', () => {
    const { container } = render(<App pathname="/" />)
    const hero = container.querySelector('.pb-hero')!
    expect(hero.querySelector('.pb-phone')).not.toBeInTheDocument()
    expect(hero.querySelector('.pb-float')).not.toBeInTheDocument()
    expect(hero.querySelector('.pb-stores')).toBeInTheDocument()
    expect(container.querySelector('.pb-walk .pb-phone')).toBeInTheDocument()
  })

  it('lists the selected logo-backed vendors in priority order on both partner surfaces', () => {
    expect(partnerShowcase).toHaveLength(53)
    expect(partnerShowcase[0].name).toBe('Chai Sutta Bar')
    expect(partnerShowcase[1].name).toBe('Hoy Punjab')
    expect(partnerShowcase.map((partner) => partner.name)).not.toContain('Mexican Cafe')
    expect(new Set(partnerShowcase.map((partner) => partner.name)).size).toBe(53)
    const { container, rerender } = render(<App pathname="/" />)
    expect(
      container.querySelectorAll('.pb-marquee-row:not([aria-hidden]) .pb-partner'),
    ).toHaveLength(53)
    expect(screen.getByRole('link', { name: 'View partners' })).toHaveAttribute(
      'href',
      '/brands#partners',
    )
    rerender(<App pathname="/brands" />)
    const labels = Array.from(
      container.querySelectorAll('.kp-vendor-entry figcaption'),
      (caption) => caption.textContent,
    )
    expect(labels).toEqual(partnerShowcase.map((partner) => partner.name))
    expect(container.querySelectorAll('.kp-vendor-circle img')).toHaveLength(53)
    expect(
      container.querySelectorAll('.kp-vendor-circle .kp-partner-name-only'),
    ).toHaveLength(0)
  })

  it('prioritises the application over the partner directory and reserves email fallback for errors', () => {
    const { container } = render(<App pathname="/brands" />)
    const form = container.querySelector('#apply')!
    const partners = container.querySelector('#partners')!
    expect(container.querySelector('.kp-partnership-benefits')).not.toBeInTheDocument()
    expect(
      form.compareDocumentPosition(partners) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: 'Open in email app' }),
    ).not.toBeInTheDocument()
  })

  it('uses concise FAQs and the shared footer tagline', () => {
    const { rerender } = render(<App pathname="/students" />)
    expect(screen.queryByText('Is Kouponly free?')).not.toBeInTheDocument()
    expect(
      within(screen.getByRole('contentinfo')).getByText('Built for students in India.'),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('contentinfo')).queryByText('Save. Earn. Grow.'),
    ).not.toBeInTheDocument()
    rerender(<App pathname="/brands" />)
    expect(
      screen.getByText(
        'Any business, regardless of category, can apply to become a Kouponly vendor.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Submit your application and our team will be in touch to guide you through onboarding.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'How businesses use Kouponly.' }),
    ).not.toBeInTheDocument()
  })

  it('returns focus to the navigation toggle when Escape closes the menu', () => {
    const { container } = render(<App pathname="/" />)
    // jsdom does not apply responsive media queries; expose the mobile control.
    const menu = container.querySelector<HTMLButtonElement>('.kp-menu')!
    menu.style.display = 'flex'
    fireEvent.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    expect(menu).toHaveFocus()
  })

  it('allows iPhone users to get the app when the App Store is configured', () => {
    const userAgent = vi
      .spyOn(window.navigator, 'userAgent', 'get')
      .mockReturnValue('iPhone')
    try {
      render(<App />)
      expect(
        within(screen.getByRole('banner')).getByRole('link', {
          name: 'Get the app',
        }),
      ).toHaveAttribute('href', '/download')
    } finally {
      userAgent.mockRestore()
    }
  })

  it('shows Save as available and Earn and Grow as coming soon on the student page', () => {
    const { container } = render(<App pathname="/students" />)
    const save = container.querySelector('#deals') as HTMLElement
    const earn = container.querySelector('#earn') as HTMLElement
    const grow = container.querySelector('#grow') as HTMLElement
    expect(save).toHaveTextContent('Available now')
    expect(earn).toHaveTextContent('Coming soon')
    expect(grow).toHaveTextContent('Coming soon')
    expect(
      within(save).getByRole('link', { name: 'Find discounts in the app' }),
    ).toHaveAttribute('href', '/download')
    expect(
      within(screen.getByRole('contentinfo')).getByRole('link', { name: 'For Students' }),
    ).toHaveAttribute('href', '/students')
    expect(document.title).toContain('Student Discounts & Opportunities in India')
  })

  it('unifies businesses and brands in the main navigation', () => {
    render(<App pathname="/brands" />)
    const header = within(screen.getByRole('banner'))
    expect(header.getByRole('link', { name: 'Partner with us' })).toHaveAttribute(
      'href',
      '/brands#apply',
    )
    expect(header.queryByRole('link', { name: 'For Brands' })).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'A few of our partners' }),
    ).toBeInTheDocument()
  })

  it('shows two founders only and includes an ambassador careers page', () => {
    const team = render(<App pathname="/founders" />)
    expect(screen.getByRole('heading', { name: 'Neil Jose Pillard' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Aazam Thakur' })).toBeInTheDocument()
    expect(team.container.querySelectorAll('.kp-founders article')).toHaveLength(2)
    team.unmount()
    render(<App pathname="/careers" />)
    expect(
      screen.getByRole('heading', { name: /Be a student ambassador/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Apply by email/i })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:info@kouponly.in'),
    )
  })

  it('renders the waitlist route with the exact live count', async () => {
    window.history.replaceState(null, '', '/waitlist')
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ count: 1234 }),
      }),
    )

    render(<App />)

    expect(await screen.findByText('1,234')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Save your spot.' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Get early access to Kouponly.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toBeRequired()
    expect(screen.getByRole('textbox', { name: /Mobile number/i })).toBeRequired()
    expect(screen.getByRole('textbox', { name: /Instagram handle/i })).not.toBeRequired()
    expect(screen.getByRole('combobox', { name: 'Country code' })).toHaveValue('IN')
    expect(
      screen.getByRole('button', { name: 'Waiting for verification…' }),
    ).toBeDisabled()
    expect(screen.getByText('Checking verification…')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '@kouponly' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/kouponly/',
    )

    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })

  it('enables waitlist signup only after verification succeeds', async () => {
    window.history.replaceState(null, '', '/waitlist')
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ count: 1234 }),
      }),
    )

    let verificationCallback: ((token: string) => void) | undefined
    let verificationErrorCallback: (() => void) | undefined
    const resetTurnstile = vi.fn()
    window.turnstile = {
      render: (_container, options) => {
        verificationCallback = options.callback
        verificationErrorCallback = options['error-callback']
        return 'widget-1'
      },
      remove: vi.fn(),
      reset: resetTurnstile,
    }

    render(<App />)

    expect(
      screen.getByRole('button', { name: 'Waiting for verification…' }),
    ).toBeDisabled()

    await act(async () => verificationErrorCallback?.())

    expect(
      screen.getByText(
        'Verification could not load. Check your connection or privacy blocker.',
      ),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Retry verification' }))
    expect(resetTurnstile).toHaveBeenCalledWith('widget-1')

    await act(async () => verificationCallback?.('verified-token'))

    expect(screen.getByText('Verification complete.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Join the waitlist' })).toBeEnabled()

    delete window.turnstile
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })

  it('replaces the form with the waitlist confirmation after signup', async () => {
    window.history.replaceState(null, '', '/waitlist')
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) =>
        Promise.resolve({
          ok: true,
          json: async () =>
            url === '/api/waitlist/count' ? { count: 1234 } : { count: 1235 },
        }),
      ),
    )

    let verificationCallback: ((token: string) => void) | undefined
    window.turnstile = {
      render: (_container, options) => {
        verificationCallback = options.callback
        return 'widget-1'
      },
      remove: vi.fn(),
      reset: vi.fn(),
    }

    const { container } = render(<App />)
    await act(async () => verificationCallback?.('verified-token'))

    fireEvent.change(screen.getByRole('textbox', { name: 'Your name' }), {
      target: { value: 'Aarav Sharma' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: 'Email address' }), {
      target: { value: 'aarav@example.com' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: /Mobile number/i }), {
      target: { value: '9876543210' },
    })
    fireEvent.submit(container.querySelector('#waitlist-form')!)

    expect(
      await screen.findByRole('heading', {
        name: "Congratulations, you're in the waitlist.",
      }),
    ).toBeInTheDocument()

    delete window.turnstile
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })

  it('renders a privacy policy at its stable route', () => {
    window.history.replaceState(null, '', '/privacy')

    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Your information, plainly explained.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('What we collect')).toBeInTheDocument()
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Get the app' }),
    ).toHaveAttribute('href', '/download')

    window.history.replaceState(null, '', '/')
  })

  it('renders terms and conditions at its stable route', () => {
    window.history.replaceState(null, '', '/terms')

    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Simple terms for using Kouponly.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Waitlist information')).toBeInTheDocument()

    window.history.replaceState(null, '', '/')
  })

  it('renders support at its stable route', () => {
    window.history.replaceState(null, '', '/support')

    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'We’re here to help.' }),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('main')).getByRole('link', { name: 'info@kouponly.in' }),
    ).toHaveAttribute('href', 'mailto:info@kouponly.in')

    window.history.replaceState(null, '', '/')
  })

  it('renders the account deletion request at its stable route', () => {
    window.history.replaceState(null, '', '/delete-account')

    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Request deletion of your Kouponly account.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Request account deletion at info@kouponly.in' }),
    ).toHaveAttribute(
      'href',
      'mailto:info@kouponly.in?subject=Delete%20my%20Kouponly%20account',
    )

    window.history.replaceState(null, '', '/')
  })
})

describe('Public events and RSVP', () => {
  it('adds Events navigation and shows an empty calendar without invented events', () => {
    const { container } = render(<App pathname="/events" />)
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Events' }),
    ).toHaveAttribute('href', '/events')
    expect(
      screen.getByRole('heading', { name: 'Nothing scheduled yet.' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'RSVP now' })).not.toBeInTheDocument()
    expect(container.querySelector('.kp-event-empty img')).toBeInTheDocument()
  })
  it('opens the local four-field RSVP form and accurately reports simulated delivery', async () => {
    window.history.replaceState(null, '', '/events?preview=1')
    const request = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ ok: true, preview: true }) })
    vi.stubGlobal('fetch', request)
    try {
      render(<App pathname="/events" />)
      fireEvent.click(await screen.findByRole('button', { name: 'RSVP now' }))
      for (const [label, value] of [
        ['Full name', 'QA student'],
        ['Email address', 'qa@example.invalid'],
        ['Phone number', '+91 9876543210'],
        ['College or university', 'QA college'],
      ]) {
        const input = screen.getByLabelText(label)
        expect(input).toBeRequired()
        fireEvent.change(input, { target: { value } })
      }
      fireEvent.click(screen.getByRole('button', { name: 'Confirm RSVP' }))
      expect(await screen.findByRole('status')).toHaveTextContent('no email was sent')
      expect(request).toHaveBeenCalledWith(
        '/api/rsvp',
        expect.objectContaining({ method: 'POST' }),
      )
    } finally {
      vi.unstubAllGlobals()
      window.history.replaceState(null, '', '/')
    }
  })
})
