import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

describe('Kouponly student ecosystem home', () => {
  it('keeps existing deep links and makes the student routes easy to find', () => {
    const { container } = render(<App />)

    for (const id of ['hero', 'what-is-it', 'who-is-it-for', 'why', 'contact']) {
      expect(container.querySelector(`#${id}`)).toBeInTheDocument()
    }
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /India’s student.*super app.*Save. Earn.*Grow./,
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getByRole('link', { name: 'Explore Kouponly' })).toHaveAttribute(
      'href',
      '/students',
    )
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Get the app' }),
    ).toHaveAttribute('href', '/download')
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Team' }),
    ).toHaveAttribute('href', '/founders')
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
      screen.getByRole('heading', { name: 'Student marketing and creative campaigns.' }),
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
