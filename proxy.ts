import { NextResponse, type NextRequest } from 'next/server'

// App Router can stream a not-found page with HTTP 200 after headers are sent.
// Resolve unknown single-segment paths before rendering so they get a real 404.
const knownRootPaths = new Set([
  'accept-invitation', 'admin', 'blog', 'checkout', 'dashboard', 'forgot-password', 'inbox', 'login',
  'onboarding', 'pricing', 'privacy', 'register', 'reset-password', 'setup-account',
  'terms', 'tools', 'verify-email', 'integrations', 'security', 'about', 'careers',
  'contact', 'help-center', 'docs', 'status',
])

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.replace(/^\/+|\/+$/g, '')
  if (!slug || knownRootPaths.has(slug) || slug.includes('.')) {
    return NextResponse.next()
  }

  const isArabic = /\bar\b/i.test(request.headers.get('accept-language') || '')
  const title = isArabic ? 'الصفحة غير متاحة' : 'This page isn’t available'
  const description = isArabic
    ? 'قد يكون الرابط غير صحيح أو ربما نُقلت الصفحة. يمكنك العودة إلى الصفحة الرئيسية أو زيارة مركز المساعدة.'
    : 'The link may be incorrect, or the page may have moved. You can return home or visit the help center.'
  const home = isArabic ? 'الرئيسية' : 'Home'
  const help = isArabic ? 'مركز المساعدة' : 'Help center'
  const direction = isArabic ? 'rtl' : 'ltr'
  const html = `<!doctype html><html lang="${isArabic ? 'ar' : 'en'}" dir="${direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · Nazeer Business</title><style>body{margin:0;background:#f8fafc;color:#111827;font:16px system-ui,-apple-system,Segoe UI,sans-serif}.wrap{min-height:100vh;display:grid;place-items:center;padding:24px;text-align:center}.card{max-width:520px}.brand{color:#0e7490;font-weight:700;font-size:14px;letter-spacing:.12em;text-transform:uppercase}h1{font-size:64px;margin:20px 0 4px}h2{font-size:25px;margin:0}p{color:#64748b;line-height:1.7}.links{display:flex;justify-content:center;gap:12px;margin-top:26px}a{padding:11px 16px;border:1px solid #cbd5e1;border-radius:12px;color:#0e7490;text-decoration:none;font-weight:650}a:first-child{background:#0e7490;border-color:#0e7490;color:white}</style></head><body><main class="wrap"><section class="card"><div class="brand">Nazeer Business</div><h1>404</h1><h2>${title}</h2><p>${description}</p><nav class="links"><a href="/">${home}</a><a href="/help-center">${help}</a></nav></section></main></body></html>`

  return new Response(html, {
    status: 404,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': 'noindex, nofollow',
      'cache-control': 'no-store',
    },
  })
}

export const config = { matcher: '/:slug' }
