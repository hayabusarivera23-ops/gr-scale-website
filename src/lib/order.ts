/**
 * "Build your order" — the services a shop can pick, like a cart.
 *
 * Keep these prices in sync with AGENTS in site.ts and ORDER_ITEMS in Day OS
 * (lib/routes/intake.js). Day OS works the total out again on its side, so a
 * changed number in the browser never changes what Gio sees.
 */
import { PRICE } from './site'

export type ItemId = 'bundle' | 'website' | 'google' | 'textback' | 'reviews' | 'receptionist'

export type OrderItem = {
  id: ItemId
  name: string
  short: string
  setup: number
  monthly: number
  when: string
  tag?: string
}

export const ORDER_ITEMS: OrderItem[] = [
  { id: 'bundle', name: 'Front Desk Bundle', short: 'All 4 below, done for you: website with booking, Google profile, missed-call text-back and review getter.', setup: PRICE.setup, monthly: PRICE.founding, when: `Founding price for the first ${PRICE.foundingSpots} businesses, then $${PRICE.bundle}/mo`, tag: 'Best value' },
  { id: 'website', name: 'Website + Online Booking', short: 'A fast site where customers see your prices and book a time without calling.', setup: 297, monthly: 97, when: 'Live in 48 hours' },
  { id: 'google', name: 'Google Profile Setup', short: 'Show up on Google Maps with the right hours, photos and a Book button.', setup: 197, monthly: 0, when: 'Done in about 3 days' },
  { id: 'textback', name: 'Missed-Call Text-Back', short: 'Every missed call gets a text with your booking link in seconds.', setup: 0, monthly: 97, when: 'On after phone carriers approve it (1 to 2 weeks)' },
  { id: 'reviews', name: 'Review Getter', short: 'A review request after each visit, plus a QR card for your counter.', setup: 0, monthly: 67, when: 'QR card in 48 hours' },
  { id: 'receptionist', name: 'AI Receptionist', short: 'An AI that answers your phone 24/7 and always says it’s an AI.', setup: 297, monthly: 297, when: 'Early access, limited spots', tag: 'Early access' },
]

/** What the bundle already includes. */
export const BUNDLE_COVERS: ItemId[] = ['website', 'google', 'textback', 'reviews']

export const itemById = (id: ItemId) => ORDER_ITEMS.find(i => i.id === id)!

/** Drops anything the bundle already covers and keeps the list in page order. */
export function cleanItems(sel: ItemId[]): ItemId[] {
  const s = new Set(sel)
  if (s.has('bundle')) BUNDLE_COVERS.forEach(k => s.delete(k))
  return ORDER_ITEMS.map(i => i.id).filter(id => s.has(id))
}

export function orderTotals(sel: ItemId[]) {
  return cleanItems(sel).reduce((t, id) => {
    const i = itemById(id)
    return { setup: t.setup + i.setup, monthly: t.monthly + i.monthly }
  }, { setup: 0, monthly: 0 })
}

export function priceLabel(i: { setup: number; monthly: number }) {
  if (i.setup && i.monthly) return `$${i.setup} setup + $${i.monthly}/mo`
  if (i.setup) return `$${i.setup} one-time`
  return `$${i.monthly}/mo`
}

/** Reads ?items=website,google or ?plan=bundle from a link. */
export function itemsFromParam(v: string): ItemId[] {
  const ids = ORDER_ITEMS.map(i => i.id) as string[]
  return cleanItems(v.toLowerCase().split(/[\s,]+/).filter(x => ids.includes(x)) as ItemId[])
}
