'use client'

/**
 * "What's your business?" — one shared choice that tailors the site.
 *
 * The visitor picks a group (pop-up or chips on the home page). It is kept in
 * localStorage ('grs-biz') so /book and /start prefill the business type, and
 * Day OS shows it on every lead and client (sent as `industry`).
 * URL overrides: ?type=barber|salon|home|auto|cleaning|other or ?niche=HVAC
 */

import { useEffect, useState } from 'react'

export type BizGroup = 'barber' | 'salon' | 'home' | 'auto' | 'cleaning' | 'other'

export type Biz = { g: BizGroup; i: string }

export const GROUPS: { key: BizGroup; label: string; emoji: string; subs: string[] }[] = [
  { key: 'barber', label: 'Barbershop', emoji: '💈', subs: ['Barbershop'] },
  { key: 'salon', label: 'Salon / beauty', emoji: '💅', subs: ['Salon / Beauty'] },
  { key: 'home', label: 'HVAC / contractor', emoji: '🛠️', subs: ['HVAC', 'Plumbing', 'Electrical', 'Roofing', 'Lawn Care / Landscaping', 'Pressure Washing', 'Painting', 'Pest Control', 'Tree Service', 'Flooring', 'Other contractor'] },
  { key: 'auto', label: 'Auto', emoji: '🚗', subs: ['Auto Detailing', 'Auto Repair'] },
  { key: 'cleaning', label: 'Cleaning', emoji: '🧽', subs: ['Cleaning'] },
  { key: 'other', label: 'Other', emoji: '🏪', subs: ['Pet Grooming', 'Restaurant', 'Other'] },
]

/** Every option the forms offer, grouped. */
export const INDUSTRIES = GROUPS.flatMap(g => g.subs)

const ALIASES: Record<string, string> = {
  'hair / nail salon': 'Salon / Beauty', 'salon': 'Salon / Beauty', 'nail salon': 'Salon / Beauty', 'hair salon': 'Salon / Beauty',
  'lawn care': 'Lawn Care / Landscaping', 'landscaping': 'Lawn Care / Landscaping', 'electrician': 'Electrical',
  'auto': 'Auto Detailing', 'cleaning company': 'Cleaning', 'house cleaning': 'Cleaning',
}

/** Normalise any industry text to one of INDUSTRIES when it matches one, else keep the typed text. */
export function normIndustry(v: string): string {
  const t = (v || '').trim().slice(0, 40)
  if (!t) return ''
  const hit = INDUSTRIES.find(x => x.toLowerCase() === t.toLowerCase())
  return hit || ALIASES[t.toLowerCase()] || t
}

export function groupOf(industry: string): BizGroup {
  const n = normIndustry(industry)
  const g = GROUPS.find(x => x.subs.includes(n))
  return g ? g.key : 'other'
}

/** Default industry for a group when the visitor didn't pick a sub-type. */
export function defaultIndustry(g: BizGroup): string {
  return g === 'home' ? 'Other contractor' : g === 'other' ? 'Other' : GROUPS.find(x => x.key === g)!.subs[0]
}

type Copy = {
  noun: string; plural: string; busy: string; shop: string; domain: string
  services: [string, string][]; reply: string; booking: string; msg: string; review: string
}

const COPY: Record<BizGroup | 'any', Copy> = {
  barber: {
    noun: 'haircut', plural: 'barbershops', busy: 'You’re mid-fade when the phone rings.', shop: 'Mike’s Barbershop', domain: 'mikesbarbershop.com',
    services: [['Haircut', '$30'], ['Fade + beard', '$40'], ['Kids cut', '$20']], reply: 'Just booked Sat 11 AM. See you then!',
    booking: 'Booksy, Squire, Square, StyleSeat…', msg: 'I miss calls while I’m cutting', review: 'Thanks for coming in today! If you liked your cut, a quick Google review helps a lot:',
  },
  salon: {
    noun: 'booking', plural: 'salons', busy: 'You’re mid-color with a client in the chair.', shop: 'Bella Hair Studio', domain: 'bellahairstudio.com',
    services: [['Women’s cut', '$55'], ['Color', 'from $95'], ['Gel manicure', '$40']], reply: 'Booked Thursday at 2. Thank you!',
    booking: 'Vagaro, GlossGenius, Fresha, Square…', msg: 'I can’t answer while I’m with a client', review: 'Thank you for coming in! If you love your look, a quick Google review means the world:',
  },
  home: {
    noun: 'job', plural: 'contractors', busy: 'You’re in an attic or on a roof when the phone rings.', shop: 'CoolPro HVAC', domain: 'coolprohvac.com',
    services: [['AC tune-up', '$89'], ['Service call', '$79'], ['New AC system', 'Free quote']], reply: 'Booked tomorrow 9 AM. Our AC is out!',
    booking: 'Housecall Pro, Jobber, ServiceTitan…', msg: 'I miss calls while I’m on jobs', review: 'Thanks for choosing us today! If we did a good job, a quick Google review helps a lot:',
  },
  auto: {
    noun: 'car', plural: 'auto shops and detailers', busy: 'You’re under a hood or mid-detail.', shop: 'Elite Auto Detailing', domain: 'eliteautodetail.com',
    services: [['Interior detail', '$120'], ['Full detail', '$220'], ['Ceramic coating', 'from $600']], reply: 'Booked a full detail for Saturday 9 AM.',
    booking: 'Square, Urable, Mobile Tech RX…', msg: 'I miss calls while I’m working on cars', review: 'Thanks for trusting us with your car! A quick Google review helps a lot:',
  },
  cleaning: {
    noun: 'client', plural: 'cleaning companies', busy: 'You’re in the middle of a clean.', shop: 'FreshNest Cleaning', domain: 'freshnestcleaning.com',
    services: [['Standard clean', '$140'], ['Deep clean', '$260'], ['Move-out clean', 'from $300']], reply: 'Booked a deep clean for Friday!',
    booking: 'Jobber, ZenMaid, Booking Koala…', msg: 'I miss calls while I’m cleaning', review: 'Thanks for having us! If your place sparkles, a quick Google review helps a lot:',
  },
  other: {
    noun: 'customer', plural: 'local businesses', busy: 'You’re busy with a customer when the phone rings.', shop: 'Your Business', domain: 'yourbusiness.com',
    services: [['Your top service', '$'], ['Second service', '$'], ['Third service', '$']], reply: 'Booked tomorrow at 10. Thanks!',
    booking: 'Square, Calendly, Vagaro…', msg: 'I miss calls while I’m working', review: 'Thanks for coming in! A quick Google review helps a lot:',
  },
  any: {
    noun: 'customer', plural: 'local businesses', busy: 'You’re busy with a customer when the phone rings.', shop: 'Mike’s Barbershop', domain: 'mikesbarbershop.com',
    services: [['Haircut', '$30'], ['Fade + beard', '$40'], ['Kids cut', '$20']], reply: 'Just booked Sat 11 AM. See you then!',
    booking: 'Booksy, Square, Vagaro, Housecall Pro…', msg: 'I miss calls while I’m working', review: 'Thanks for coming in today! A quick Google review helps a lot:',
  },
}

export function copyFor(b: Biz | null): Copy {
  return b ? COPY[b.g] : COPY.any
}

const KEY = 'grs-biz'
const EVT = 'grs-biz'

function read(): Biz | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || 'null')
    if (v && GROUPS.some(g => g.key === v.g)) return { g: v.g, i: normIndustry(v.i || '') || defaultIndustry(v.g) }
  } catch { /* private mode */ }
  return null
}

export function saveBiz(b: Biz | null) {
  try {
    if (b) window.localStorage.setItem(KEY, JSON.stringify(b))
    else window.localStorage.removeItem(KEY)
  } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(EVT))
}

/** Reads ?type= / ?niche= from the address bar once and stores it. */
export function bizFromUrl(): Biz | null {
  try {
    const p = new URLSearchParams(window.location.search)
    const t = (p.get('type') || '').toLowerCase()
    if (GROUPS.some(g => g.key === t)) return { g: t as BizGroup, i: defaultIndustry(t as BizGroup) }
    const n = p.get('niche') || p.get('industry') || ''
    if (n) { const i = normIndustry(n); return { g: groupOf(i), i } }
  } catch { /* ignore */ }
  return null
}

/** The visitor's business choice (null until picked). Stays in sync across components. */
export function useBiz(): [Biz | null, (b: Biz | null) => void, boolean] {
  const [biz, setBiz] = useState<Biz | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const fromUrl = bizFromUrl()
    if (fromUrl) saveBiz(fromUrl)
    setBiz(fromUrl || read())
    setReady(true)
    const on = () => setBiz(read())
    window.addEventListener(EVT, on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on) }
  }, [])
  return [biz, saveBiz, ready]
}
