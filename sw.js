import { photos } from './src/photos.js'

// Bump RELEASE whenever shipping changed app files, including the question bank.
// Store different versions and GitHub Pages projects in separate caches.
const RELEASE = '5.1.0'
const scope = self.registration.scope
const prefix = 'toeic-speaking-pro:' + encodeURIComponent(scope) + ':'
const cacheName = prefix + RELEASE
const files = new Set(
  [
    './',
    './index.html',
    './manifest.webmanifest',
    './src/app.js',
    './src/ui.js',
    './src/theme.js',
    './src/study.js',
    './src/styles.css',
    './src/exam-view.js',
    './src/review.js',
    './src/settings.js',
    './src/exam.js',
    './src/media.js',
    './src/bank.js',
    './src/generator.js',
    './src/rotation.js',
    './src/passages.js',
    './src/scenes.js',
    './src/interviews.js',
    './src/schedules.js',
    './src/opinions.js',
    './src/models.js',
    './src/photo-samples.js',
    './src/legacy-samples.js',
    './src/event-samples.js',
    './src/interview-samples.js',
    './src/opinion-samples.js',
    './src/content.js',
    './src/photos.js',
    './src/storage.js',
    './src/export.js',
    './assets/mark.svg',
    './assets/icons.svg',
    './assets/headphones.svg',
    './assets/pretendard.woff2',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './assets/maskable.png',
    './assets/pretendard-license.txt',
    './assets/lucide-license.txt',
    './PHOTO-CREDITS.md',
    ...photos.map((photo) => photo.url),
  ].map((path) => new URL(path, scope).href),
)

self.addEventListener('install', (event) => {
  // addAll is atomic. A failed fetch leaves the working version in place.
  // Allow the normal waiting phase so updates never interrupt an active exam.
  const requests = [...files].map((url) => new Request(url, { cache: 'reload' }))
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(requests)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys.filter((key) => key.startsWith(prefix) && key !== cacheName).map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.hash = ''
  if (request.mode === 'navigate') url.search = ''
  if (!files.has(url.href)) return
  event.respondWith(
    caches.match(url.href, { cacheName }).then(
      (cached) => cached || fetch(request),
      () => fetch(request),
    ),
  )
})
