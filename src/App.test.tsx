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
      screen.getByRole('heading', { level: 1, name: 'College life. But better.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getByRole('link', { name: 'Explore Kouponly' })).toHaveAttribute(
      'href',
      '#explore',
    )
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Get the app' }),
    ).toHaveAttribute('href', '/download')
    expect(screen.getByRole('link', { name: 'Meet the founders' })).toHaveAttribute(
      'href',
      '/founders',
    )
  })

  it('prioritizes waitlist access for iPhone when the App Store link is unavailable', () => {
    const userAgent = vi
      .spyOn(window.navigator, 'userAgent', 'get')
      .mockReturnValue('iPhone')
    try {
      render(<App />)
      expect(
        within(screen.getByRole('banner')).getByRole('link', {
          name: 'Join the waitlist',
        }),
      ).toHaveAttribute('href', '/waitlist')
    } finally {
      userAgent.mockRestore()
    }
  })

  it('shows creator interest separately from app functionality', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: 'Earn' }))
    const panel = screen.getByRole('tabpanel', { name: 'Earn' })
    expect(panel).toHaveTextContent('Creator interest open')
    expect(within(panel).getByRole('link', { name: 'Become a creator' })).toHaveAttribute(
      'href',
      '/ugc-marketing#creators',
    )
    expect(screen.getByRole('link', { name: 'Get workshop updates' })).toHaveAttribute(
      'href',
      '/waitlist',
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
    expect(screen.getByRole('link', { name: 'Join the waitlist' })).toHaveAttribute(
      'href',
      '/waitlist',
    )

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
    expect(screen.getByRole('link', { name: 'info@kouponly.in' })).toHaveAttribute(
      'href',
      'mailto:info@kouponly.in',
    )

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
