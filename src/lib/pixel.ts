// Meta (Facebook/Instagram) Pixel. VITE_META_PIXEL_ID berilmasa, hech narsa yuklanmaydi.
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[]
  push: Fbq
  loaded: boolean
  version: string
}

declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

const PIXEL_ID: string | undefined = import.meta.env.VITE_META_PIXEL_ID

export function initPixel() {
  if (!PIXEL_ID || window.fbq) return

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  } as Fbq
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = fbq
  window._fbq = fbq

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)

  fbq('init', PIXEL_ID)
  fbq('track', 'PageView')
}

/** Ariza muvaffaqiyatli yuborilganda chaqiriladi — reklama optimizatsiyasi uchun. */
export function trackLead() {
  window.fbq?.('track', 'Lead')
}
