import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { parseConfigFileTextToJson } from 'typescript'
import { defineConfig } from 'vitest/config'
import { configuredDownloadLinks, onRequest as downloadPage } from './functions/download'
import { lifestyleMetadata } from './src/lifestyle-metadata'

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
      name: 'lifestyle-page-metadata',
      apply: 'build',
      generateBundle: {
        order: 'post',
        handler(_options, bundle) {
          const index = bundle['index.html']
          if (index?.type !== 'asset' || typeof index.source !== 'string') return

          for (const path of [
            '/brands',
            '/ugc-marketing',
            '/community',
            '/events',
            '/workshops',
          ] as const) {
            const { title, description } = lifestyleMetadata[path]
            const url = `https://kouponly.in${path}`
            this.emitFile({
              type: 'asset',
              fileName: `${path.slice(1)}.html`,
              source: index.source
                .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
                .replace(
                  /((?:name|property)="(?:og:|twitter:)?description"\s+content=")[^"]*/g,
                  `$1${description}`,
                )
                .replace(
                  /((?:name|property)="(?:og|twitter):title"\s+content=")[^"]*/g,
                  `$1${title}`,
                )
                .replace(/(property="og:url"\s+content=")[^"]*/, `$1${url}`)
                .replace(/(rel="canonical"\s+href=")[^"]*/, `$1${url}`),
            })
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
