'use client'

/**
 * Build your order — a shop picks its services like a cart, answers a few
 * plain questions, and sends it. Nothing is charged here: the order lands in
 * Gio's Day OS (Biz → Remote → Orders) with a ready-made Claude build prompt,
 * Gio checks it, then texts a secure Stripe payment link.
 */

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  CheckCircle, AlertCircle, ArrowRight, Check, Package, Globe, MapPin, MessageSquare, Star, Bot,
  ShoppingCart, ClipboardList, Palette, Lock,
} from 'lucide-react'
import { SITE } from '@/lib/site'
import { submitLead } from '@/lib/submitLead'
import { IndustrySelect, usePrefillIndustry } from '@/components/BizPicker'
import { copyFor } from '@/lib/business'
import {
  ORDER_ITEMS, BUNDLE_COVERS, cleanItems, orderTotals, priceLabel, itemById, itemsFromParam, type ItemId,
} from '@/lib/order'

const CARRIERS = ['AT&T', 'Verizon', 'T-Mobile', 'Spectrum', 'Xfinity', 'Landline / VoIP', 'Other', 'Not sure']
const ICONS: Record<ItemId, typeof Globe> = { bundle: Package, website: Globe, google: MapPin, textback: MessageSquare, reviews: Star, receptionist: Bot }

const input = 'w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder:text-[var(--text-dim)] focus:border-brand-500/50 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition'
const label = 'text-xs font-medium text-[var(--text-dim)] uppercase tracking-wider mb-1.5 block'

/** The summary is drawn twice (beside the form on desktop, inside it on phones); scroll to the one that shows. */
function showSummary() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-order-summary]'))
  ;(els.find(e => e.offsetParent !== null) ?? els[0])?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

export default function OrderPage() {
  return (
    <Suspense fallback={null}>
      <OrderInner />
    </Suspense>
  )
}

function Field({ id, title, hint, children, wide }: { id: string; title: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className={label}>{title}</label>
      {children}
      {hint && <p className="text-xs text-[var(--text-dim)] mt-1">{hint}</p>}
    </div>
  )
}

function StepTitle({ n, icon: Icon, title, sub }: { n: number; icon: typeof Globe; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-sm font-bold text-brand-300">{n}</span>
        <h2 className="h3 flex items-center gap-2"><Icon className="h-5 w-5 text-brand-400" />{title}</h2>
      </div>
      {sub && <p className="mt-2 text-sm text-[var(--text-muted)] sm:pl-11">{sub}</p>}
    </div>
  )
}

/** Posts the order to Day OS and returns its order number. Falls back to the normal lead path. */
async function sendOrder(payload: Record<string, unknown>): Promise<string> {
  const body = JSON.stringify({ ...payload, page: payload.source })
  try {
    const res = await fetch(SITE.intakeUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
    const j = await res.json().catch(() => ({} as { id?: string; error?: string }))
    if (res.ok) return typeof j.id === 'string' ? j.id : ''
    if (res.status === 400 || res.status === 429) throw new Error(j.error || 'Please check the form and try again.')
  } catch (e) {
    if (e instanceof Error && e.name !== 'TypeError') throw e
  }
  await submitLead(payload)
  return ''
}

type Sent = { id: string; items: ItemId[]; setup: number; monthly: number }

function OrderInner() {
  const params = useSearchParams()
  const paid = params.get('paid') === '1'
  const [sel, setSel] = useState<ItemId[]>(() => itemsFromParam(params.get('items') || params.get('plan') || ''))
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [err, setErr] = useState('')
  const [sent, setSent] = useState<Sent | null>(null)
  const [f, setF] = useState({
    name: '', business: '', phone: '', email: '', industry: '', address: '',
    hours: '', services: '', booking: '', website: '', gbp: '', bizphone: '', carrier: '',
    style: '', likes: '', photos: '', ai: '', message: '', agree: false, company_url: '',
  })
  const biz = usePrefillIndustry(f.industry, v => setF(x => ({ ...x, industry: v })))
  const c = copyFor(biz)

  const items = useMemo(() => cleanItems(sel), [sel])
  const totals = useMemo(() => orderTotals(sel), [sel])
  const has = (id: ItemId) => items.includes(id)
  const bundle = has('bundle')
  const site = bundle || has('website')
  const google = bundle || has('google')
  const phoneSvc = bundle || has('textback') || has('receptionist')
  const reviews = bundle || has('reviews')
  const anyDetails = items.length > 0
  const coveredPicked = BUNDLE_COVERS.filter(k => sel.includes(k)).length
  const covered = orderTotals(BUNDLE_COVERS)
  const b = itemById('bundle')

  useEffect(() => { if (sent) window.scrollTo({ top: 0 }) }, [sent])

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value })

  function toggle(id: ItemId) {
    setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
    if (status === 'error') setStatus('idle')
  }
  function switchToBundle() { setSel(s => cleanItems([...s.filter(x => !BUNDLE_COVERS.includes(x)), 'bundle'])) }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!items.length) { setStatus('error'); setErr('Pick at least one service.'); document.getElementById('o-services')?.scrollIntoView({ behavior: 'smooth' }); return }
    if (!f.agree) { setStatus('error'); setErr('Please check the box so Gio can text you about your order.'); return }
    setStatus('sending'); setErr('')
    try {
      const { agree: _agree, ...rest } = f
      void _agree
      const id = await sendOrder({ form: 'order', source: 'Build your order', ...rest, items })
      setSent({ id, items, setup: totals.setup, monthly: totals.monthly })
      setStatus('idle')
    } catch (er) {
      setStatus('error'); setErr(er instanceof Error ? er.message : 'Something went wrong. Please try again.')
    }
  }

  if (paid) return <PaidScreen />
  if (sent) return <SentScreen sent={sent} />

  const summary = (
    <div data-order-summary className="card">
      <div className="flex items-center gap-2 mb-4"><ShoppingCart className="h-5 w-5 text-brand-400" /><h2 className="text-lg font-bold text-white">Your order</h2></div>
      {items.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">Nothing picked yet. Tap the services you want and your total shows up here.</p>
      ) : (
        <ul className="flex flex-col gap-3 mb-4">
          {items.map(id => {
            const i = itemById(id)
            return (
              <li key={id} className="flex items-start justify-between gap-3 text-sm">
                <span className="text-white/90 font-medium">{i.name}</span>
                <span className="text-right text-[var(--text-muted)] whitespace-nowrap">{priceLabel(i)}</span>
              </li>
            )
          })}
        </ul>
      )}
      <div className="border-t border-white/10 pt-4 flex flex-col gap-2">
        <div className="flex items-baseline justify-between"><span className="text-sm text-[var(--text-muted)]">Setup (one time)</span><span className="text-2xl font-extrabold text-white">${totals.setup}</span></div>
        <div className="flex items-baseline justify-between"><span className="text-sm text-[var(--text-muted)]">Monthly</span><span className="text-lg font-bold text-white">${totals.monthly}/mo</span></div>
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs text-[var(--text-muted)] leading-relaxed">
        <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0 text-brand-400" />
        Nothing is charged now. Gio checks your order and texts you a secure payment link. No contracts, cancel anytime.
      </p>
      {items.length === 1 && bundle && (
        <a href={SITE.stripeBundle} rel="noopener" className="mt-3 inline-block text-xs text-brand-400 hover:underline">Rather pay now? Start the bundle with secure checkout →</a>
      )}
    </div>
  )

  return (
    <div className="pt-24 pb-28 lg:pb-0">
      <section className="px-4 pt-10 pb-8 md:pt-14 md:pb-10">
        <div className="container-site text-center max-w-2xl">
          <span className="badge mb-4">Build your order</span>
          <h1 className="h1 mb-4">Pick what you want. We build it.</h1>
          <p className="lead">Tap the services you want, answer a few easy questions, and send it. Nothing is charged until Gio checks your order with you.</p>
        </div>
      </section>

      <section className="px-4 pb-20 md:pb-28">
        <div className="container-site grid gap-8 lg:grid-cols-[1fr_340px] items-start">
          <form onSubmit={onSubmit} className="flex flex-col gap-8">
            {/* 1. Business type */}
            <div className="card">
              <StepTitle n={1} icon={ClipboardList} title="What's your business?" />
              <Field id="o-ind" title="Type of business *">
                <IndustrySelect id="o-ind" required value={f.industry} onChange={v => setF(x => ({ ...x, industry: v }))} className={input + ' bg-[#0d1117]'} />
              </Field>
            </div>

            {/* 2. Services */}
            <div className="card" id="o-services">
              <StepTitle n={2} icon={ShoppingCart} title="Pick your services" sub="Tap to add or remove. Pick as many as you want." />
              <div className="grid gap-3">
                {ORDER_ITEMS.map(i => {
                  const Icon = ICONS[i.id]
                  const inBundle = bundle && BUNDLE_COVERS.includes(i.id)
                  const on = has(i.id) || inBundle
                  return (
                    <button key={i.id} type="button" onClick={() => !inBundle && toggle(i.id)} aria-pressed={on} disabled={inBundle}
                      className={`group relative flex items-start gap-4 rounded-2xl border p-4 text-left transition min-h-[88px] ${on
                        ? 'border-brand-400/70 bg-brand-500/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'} ${inBundle ? 'opacity-70 cursor-default' : ''}`}>
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${on ? 'bg-brand-500/25' : 'bg-white/5'}`}>
                        <Icon className="h-5 w-5 text-brand-300" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white">{i.name}</span>
                          {i.tag && <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${i.id === 'bundle' ? 'bg-green-500/15 text-green-300' : 'bg-amber-500/15 text-amber-300'}`}>{i.tag}</span>}
                        </span>
                        <span className="mt-1 block text-sm text-[var(--text-muted)] leading-snug">{i.short}</span>
                        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <span className="font-semibold text-white/90">{inBundle ? 'Included in the bundle' : priceLabel(i)}</span>
                          <span className="text-[var(--text-dim)]">{i.when}</span>
                        </span>
                      </span>
                      <span aria-hidden className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${on ? 'border-brand-400 bg-brand-500 text-white' : 'border-white/25'}`}>
                        {on && <Check className="h-4 w-4" />}
                      </span>
                    </button>
                  )
                })}
              </div>
              {!bundle && coveredPicked >= 3 && (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4">
                  <p className="flex-1 text-sm text-green-100">
                    Save money: the bundle gets all 4 for ${b.setup} + ${b.monthly}/mo, instead of ${covered.setup} + ${covered.monthly}/mo on their own.
                  </p>
                  <button type="button" onClick={switchToBundle} className="btn-primary text-sm py-2 px-4 whitespace-nowrap">Switch to the bundle</button>
                </div>
              )}
            </div>

            {/* 3. About you */}
            <div className="card">
              <StepTitle n={3} icon={ClipboardList} title="About you" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="o-name" title="Your name *"><input id="o-name" required autoComplete="name" className={input} value={f.name} onChange={set('name')} /></Field>
                <Field id="o-biz" title="Business name *"><input id="o-biz" required autoComplete="organization" className={input} value={f.business} onChange={set('business')} placeholder={c.shop} /></Field>
                <Field id="o-phone" title="Your cell (Gio texts you here) *"><input id="o-phone" required type="tel" inputMode="tel" autoComplete="tel" className={input} value={f.phone} onChange={set('phone')} /></Field>
                <Field id="o-email" title="Email"><input id="o-email" type="email" autoComplete="email" className={input} value={f.email} onChange={set('email')} /></Field>
                <Field id="o-addr" title="Address (or area you serve)" wide><input id="o-addr" autoComplete="street-address" className={input} value={f.address} onChange={set('address')} placeholder="1234 N Dale Mabry Hwy, Tampa, or “mobile, all of Tampa”" /></Field>
              </div>
            </div>

            {/* 4. Business details */}
            {anyDetails && (
              <div className="card">
                <StepTitle n={4} icon={ClipboardList} title="Your business details" sub="Answer what you can. Skip what you don't know and Gio will text you." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="o-hours" title="Hours" wide><input id="o-hours" className={input} value={f.hours} onChange={set('hours')} placeholder="Tue to Sat 9 to 7, Sun 10 to 3, closed Mon" /></Field>
                  {(site || google || has('receptionist')) && (
                    <Field id="o-svc" title="Services and prices" hint="One per line is perfect. Skip prices you don't want shown." wide>
                      <textarea id="o-svc" rows={4} className={input} value={f.services} onChange={set('services')} placeholder={c.services.map(([n, p]) => `${n}: ${p}`).join('\n')} />
                    </Field>
                  )}
                  {(site || has('receptionist') || phoneSvc) && (
                    <Field id="o-book" title="Booking link you use now" hint={`${c.booking} Or write “set one up for me”.`}><input id="o-book" className={input} value={f.booking} onChange={set('booking')} /></Field>
                  )}
                  {(site || google) && (
                    <Field id="o-web" title="Current website (if any)"><input id="o-web" className={input} value={f.website} onChange={set('website')} placeholder="yourshop.com or none" /></Field>
                  )}
                  {(google || reviews) && (
                    <Field id="o-gbp" title="Google Maps listing" hint="Paste the link, or write “none” or “not sure”." wide><input id="o-gbp" className={input} value={f.gbp} onChange={set('gbp')} /></Field>
                  )}
                  {phoneSvc && (
                    <>
                      <Field id="o-bph" title="Number customers call" hint="You keep your number. We only catch the calls you miss."><input id="o-bph" type="tel" inputMode="tel" className={input} value={f.bizphone} onChange={set('bizphone')} /></Field>
                      <Field id="o-car" title="Phone company">
                        <select id="o-car" className={input + ' bg-[#0d1117]'} value={f.carrier} onChange={set('carrier')}><option value="">Choose…</option>{CARRIERS.map(x => <option key={x} value={x}>{x}</option>)}</select>
                      </Field>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 5. Look and style */}
            {site && (
              <div className="card">
                <StepTitle n={5} icon={Palette} title="Look and style" sub="So your website looks like you." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="o-style" title="Colors and style" wide><input id="o-style" className={input} value={f.style} onChange={set('style')} placeholder="Black and gold, clean and modern" /></Field>
                  <Field id="o-likes" title="Websites you like (optional)" wide><input id="o-likes" className={input} value={f.likes} onChange={set('likes')} placeholder="Paste 1 or 2 links you like the look of" /></Field>
                  <Field id="o-ph" title="Logo and photos" hint="Paste a Google Drive, Dropbox or Instagram link, or write “I'll text them”." wide><input id="o-ph" className={input} value={f.photos} onChange={set('photos')} /></Field>
                </div>
              </div>
            )}

            {/* 6. AI receptionist */}
            {has('receptionist') && (
              <div className="card">
                <StepTitle n={site ? 6 : 5} icon={Bot} title="Your AI receptionist" sub="It always tells callers it's an AI." />
                <Field id="o-ai" title="What should it say and do?" hint="Example: answer price questions, book appointments, take a message for anything else.">
                  <textarea id="o-ai" rows={4} className={input} value={f.ai} onChange={set('ai')} placeholder="Friendly and short. Give prices, send the booking link, and take a message if they want me." />
                </Field>
              </div>
            )}

            {/* Last: anything else + send */}
            <div className="card">
              <Field id="o-msg" title="Anything else Gio should know?"><textarea id="o-msg" rows={3} className={input} value={f.message} onChange={set('message')} /></Field>
              <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
                <label htmlFor="o-url">Company website</label>
                <input id="o-url" tabIndex={-1} autoComplete="off" value={f.company_url} onChange={set('company_url')} />
              </div>

              <div className="mt-6 lg:hidden">{summary}</div>

              <label className="mt-6 flex items-start gap-3 text-sm text-[var(--text-muted)] cursor-pointer">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-sky-500" checked={f.agree} onChange={set('agree')} />
                <span>I agree to the <Link href="/terms" className="text-brand-400 hover:underline">terms</Link> and <Link href="/privacy" className="text-brand-400 hover:underline">privacy policy</Link>, and I&apos;m OK with GR Scale texting me about my order.</span>
              </label>

              {status === 'error' && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert"><AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /> {err}</div>
              )}
              <button type="submit" disabled={status === 'sending'} className="btn-primary w-full justify-center mt-6 py-4 text-base disabled:opacity-60">
                {status === 'sending' ? 'Sending…' : <>Send my order <ArrowRight className="h-4 w-4" /></>}
              </button>
              <p className="mt-3 text-center text-xs text-[var(--text-dim)]">Nothing is charged now.</p>
            </div>
          </form>

          <aside className="hidden lg:block lg:sticky lg:top-24 self-start">{summary}</aside>
        </div>
      </section>

      {/* Phone: running total stuck to the bottom */}
      {items.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <div className="mx-auto max-w-md flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0d1117]/95 backdrop-blur p-3 shadow-[0_-8px_32px_rgba(0,0,0,0.5)]">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[var(--text-muted)]">{items.length} {items.length === 1 ? 'service' : 'services'}</p>
              <p className="text-sm font-bold text-white truncate">${totals.setup} setup + ${totals.monthly}/mo</p>
            </div>
            <button type="button" onClick={showSummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25">
              Review order <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SentScreen({ sent }: { sent: Sent }) {
  const site = sent.items.includes('bundle') || sent.items.includes('website')
  return (
    <div className="pt-24">
      <section className="section">
        <div className="container-site max-w-2xl">
          <div className="card flex flex-col items-center text-center py-12 gap-4" role="status">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-500/10"><CheckCircle className="h-8 w-8 text-green-400" /></div>
            <h1 className="h2 text-white">Order sent. Thank you.</h1>
            {sent.id && <p className="text-sm text-[var(--text-muted)]">Order number <span className="font-mono font-bold text-white">{sent.id}</span></p>}
            <ul className="w-full max-w-sm flex flex-col gap-2 text-sm text-left mt-2">
              {sent.items.map(id => {
                const i = itemById(id)
                return <li key={id} className="flex justify-between gap-3"><span className="text-white/90">{i.name}</span><span className="text-[var(--text-muted)] whitespace-nowrap">{priceLabel(i)}</span></li>
              })}
              <li className="flex justify-between gap-3 border-t border-white/10 pt-2 font-bold text-white"><span>Total</span><span>${sent.setup} setup + ${sent.monthly}/mo</span></li>
            </ul>
            <div className="w-full max-w-sm text-left mt-4">
              <h2 className="text-sm font-bold text-white mb-3">What happens next</h2>
              <ol className="flex flex-col gap-3 text-sm text-[var(--text-muted)]">
                <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-xs font-bold text-brand-300">1</span>Gio checks your order, usually the same day.</li>
                <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-xs font-bold text-brand-300">2</span>He texts you a secure payment link. Nothing is charged until you pay it.</li>
                <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-xs font-bold text-brand-300">3</span>{site ? 'Once paid, your website is live within 48 hours, and Gio texts you as each piece goes live.' : 'Once paid, Gio sets everything up and texts you as each piece goes live.'}</li>
              </ol>
            </div>
            <Link href="/" className="mt-4 text-sm text-brand-400 hover:underline">Back to the home page →</Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function PaidScreen() {
  return (
    <div className="pt-24">
      <section className="section">
        <div className="container-site max-w-2xl">
          <div className="card flex flex-col items-center text-center py-14 gap-4" role="status">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-500/10"><CheckCircle className="h-8 w-8 text-green-400" /></div>
            <h1 className="h2 text-white">Payment received. We&apos;re building it.</h1>
            <p className="text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
              Gio already has your order details. He&apos;ll text you as each piece goes live. If anything is missing, he&apos;ll text you about it.
            </p>
            <Link href="/" className="text-sm text-brand-400 hover:underline">Back to the home page →</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
