import { readFileSync, appendFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseEnquiry, publicEvents, emailContent } from './src/lib/enquiry'
import react from '@vitejs/plugin-react'
import { parseConfigFileTextToJson } from 'typescript'
import { defineConfig } from 'vitest/config'
import { createServer } from 'vite'
import { configuredDownloadLinks, onRequest as downloadPage } from './functions/download'
import {
  lifestyleMetadata,
  noIndexPaths,
  redirects,
  type PagePath,
} from './src/lifestyle-metadata'

function readDownloadConfig(): Parameters<typeof downloadPage>[0]['env'] {
  const configFile = new URL('./wrangler.jsonc', import.meta.url)
  const { config, error } = parseConfigFileTextToJson(
    'wrangler.jsonc',
    readFileSync(configFile, 'utf8'),
  )
  if (error) throw new Error('Could not parse wrangler.jsonc for the download page.')

  return config.vars
}

const { apple, google, apk } = configuredDownloadLinks(readDownloadConfig())

export default defineConfig({
  server: {
    headers: { 'Cross-Origin-Opener-Policy': 'same-origin' },
  },
  define: {
    __KOUPONLY_ANDROID_AVAILABLE__: JSON.stringify(Boolean(apk || google)),
    __KOUPONLY_IOS_AVAILABLE__: JSON.stringify(Boolean(apple)),
  },
  plugins: [
    react(),
    {
      name: 'kouponly-download-dev',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const legacy = redirects[url.pathname.replace(/\/$/, '')]
          if (legacy) {
            res.writeHead(301, { Location: legacy })
            res.end()
            return
          }
          if (url.pathname === '/api/enquiry' || url.pathname === '/api/track') {
            if (req.method !== 'POST') {
              res.writeHead(405)
              res.end()
              return
            }
            const respond = (status: number, body?: object) => {
              res.writeHead(status, {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-store',
              })
              res.end(body ? JSON.stringify(body) : undefined)
            }
            try {
              let body = ''
              for await (const chunk of req) {
                body += String(chunk)
                if (body.length > 16000) {
                  respond(413, { error: 'Request too large.' })
                  return
                }
              }
              const data = JSON.parse(body)
              if (url.pathname === '/api/enquiry') {
                const enquiry = parseEnquiry(data)
                if (!enquiry) {
                  respond(400, {
                    error: 'Please fill in all required fields with valid information.',
                  })
                  return
                }
                appendFileSync(
                  join(tmpdir(), 'kouponly-local-email-outbox.jsonl'),
                  JSON.stringify({
                    createdAt: new Date().toISOString(),
                    to: 'info@kouponly.in',
                    ...emailContent(enquiry),
                  }) + '\n',
                  { mode: 0o600 },
                )
                appendFileSync(
                  join(tmpdir(), 'kouponly-local-conversions.jsonl'),
                  JSON.stringify({
                    event:
                      enquiry.kind === 'vendor'
                        ? 'vendor_submitted'
                        : 'enquiry_submitted',
                  }) + '\n',
                  { mode: 0o600 },
                )
                respond(200, { ok: true, preview: true })
              } else {
                if (!publicEvents.includes(data.event)) {
                  respond(400, { error: 'Unknown event.' })
                  return
                }
                appendFileSync(
                  join(tmpdir(), 'kouponly-local-conversions.jsonl'),
                  JSON.stringify({ event: data.event }) + '\n',
                  { mode: 0o600 },
                )
                respond(204)
              }
            } catch {
              respond(400, { error: 'Unable to process local request.' })
            }
            return
          }
          if (url.pathname !== '/download' && url.pathname !== '/download/') {
            next()
            return
          }

          try {
            const response = downloadPage({
              request: new Request(url, {
                method: req.method,
                headers: { 'User-Agent': req.headers['user-agent'] ?? '' },
              }),
              env: readDownloadConfig(),
            })
            const body = await response.text()
            res.writeHead(response.status, Object.fromEntries(response.headers))
            res.end(body)
          } catch (error) {
            next(error)
          }
        })
      },
    },
    {
      name: 'kouponly-public-page-prerender',
      apply: 'build',
      generateBundle: {
        order: 'post',
        async handler(_options, bundle) {
          const index = bundle['index.html']
          if (index?.type !== 'asset' || typeof index.source !== 'string') return

          const template = index.source
          const escapeHtml = (text: string) =>
            text
              .replace(/&/g, '&amp;')
              .replace(/"/g, '&quot;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
          const renderer = await createServer({
            configFile: false,
            plugins: [react()],
            server: { middlewareMode: true, watch: null },
            define: {
              __KOUPONLY_ANDROID_AVAILABLE__: JSON.stringify(Boolean(apk || google)),
              __KOUPONLY_IOS_AVAILABLE__: JSON.stringify(Boolean(apple)),
            },
          })
          try {
            const { renderPage } = await renderer.ssrLoadModule('/src/prerender.tsx')
            for (const path of Object.keys(lifestyleMetadata) as PagePath[]) {
              const { title, description } = lifestyleMetadata[path]
              const url = `https://kouponly.in${path}`
              const html = template
                .replace(
                  /<title>[^<]*<\/title>/,
                  () => `<title>${escapeHtml(title)}</title>`,
                )
                .replace(
                  /((?:name|property)="(?:og:|twitter:)?description"\s+content=")[^"]*/g,
                  (_match, prefix) => prefix + escapeHtml(description),
                )
                .replace(
                  /(property|name)="((?:og|twitter):title)"\s+content="[^"]*"/g,
                  (_match, attribute, key) =>
                    `${attribute}="${key}" content="${escapeHtml(title)}"`,
                )
                .replace(
                  /(name="robots"\s+content=")[^"]*/g,
                  (_match, prefix) =>
                    prefix +
                    (noIndexPaths.includes(path) ? 'noindex, follow' : 'index, follow'),
                )
                .replace(
                  /(property="og:url"\s+content=")[^"]*/,
                  (_match, prefix) => prefix + url,
                )
                .replace(
                  /(rel="canonical"\s+href=")[^"]*/,
                  (_match, prefix) => prefix + url,
                )
                .replace(
                  '<div id="root"></div>',
                  () => `<div id="root">${renderPage(path)}</div>`,
                )
              if (path === '/') index.source = html
              else
                this.emitFile({
                  type: 'asset',
                  fileName: `${path.slice(1)}.html`,
                  source: html,
                })
            }
          } finally {
            await renderer.close()
          }
        },
      },
    },
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
    },
  },
})
