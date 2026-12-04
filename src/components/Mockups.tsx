'use client'

/**
 * Pictures that show what the customer gets — drawn in HTML so they stay sharp,
 * load instantly and change to fit the visitor's business type.
 * Every picture is labeled as an example.
 */

import type { ReactNode } from 'react'
import { Star, MapPin, Phone, Globe, CalendarCheck, PhoneMissed, Bell, Navigation } from 'lucide-react'
import { useBiz, copyFor } from '@/lib/business'

export function ExampleTag({ children = 'Example' }: { children?: ReactNode }) {
  return <span className="absolute -top-2.5 left-4 z-10 rounded-full border border-white/10 bg-[#0d1117] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-dim)]">{children}</span>
}

export function PhoneFrame({ children, className = '', label = 'Example' }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div className={`relative mx-auto w-[250px] ${className}`}>
      <ExampleTag>{label}</ExampleTag>
      <div className="rounded-[2.2rem] border border-white/15 bg-[#05070a] p-2 shadow-[0_20px_60px_rgba(0,0,0,0.55),0_0_40px_rgba(14,165,233,0.12)]">
        <div className="relative overflow-hidden rounded-[1.7rem] bg-[#f5f6f8] text-[#111] min-h-[430px]">
          <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-[#05070a]" aria-hidden />
          <div className="flex items-center justify-between px-5 pt-2.5 pb-1 text-[10px] font-semibold text-[#111]">
            <span>2:14</span><span>●●● 5G</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

/** The text a missed caller gets, on the customer's own phone. */
export function TextBackMock({ className = '' }: { className?: string }) {
  const [biz] = useBiz()
  const c = copyFor(biz)
  return (
    <PhoneFrame className={className}>
      <div className="border-b border-black/5 bg-white/80 px-4 pb-3 pt-4 text-center">
        <div className="mx-auto mb-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-sm font-bold text-white">{c.shop.charAt(0)}</div>
        <p className="text-[12px] font-semibold">{c.shop}</p>
      </div>
      <div className="flex flex-col gap-2.5 px-3 py-4 text-[12.5px] leading-snug">
        <div className="mx-auto flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1 text-[10.5px] text-black/60">
          <PhoneMissed className="h-3 w-3 text-red-500" /> You called · no answer · 2:13 PM
        </div>
        <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-[#e9e9eb] px-3 py-2">
          Hey, it&apos;s {c.shop}! Sorry we missed your call. Book your spot here: <span className="text-sky-600 underline">{c.domain}/book</span>
        </div>
        <p className="pl-1 text-[10px] text-black/40">Sent automatically · 8 seconds later</p>
        <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-[#0a84ff] px-3 py-2 text-white">{c.reply}</div>
      </div>
    </PhoneFrame>
  )
}

/** A simple booking website. */
export function BookingSiteMock({ className = '' }: { className?: string }) {
  const [biz] = useBiz()
  const c = copyFor(biz)
  return (
    <PhoneFrame className={className}>
      <div className="mx-3 mt-1 rounded-lg bg-black/5 px-3 py-1.5 text-center text-[10px] text-black/50">{c.domain}</div>
      <div className="mx-3 mt-3 rounded-2xl bg-gradient-to-br from-[#0b1220] to-[#13314a] px-4 py-5 text-white">
        <p className="text-[15px] font-extrabold leading-tight">{c.shop}</p>
        <p className="mt-1 text-[10.5px] text-white/70">Tampa, FL · Open today 9 AM to 7 PM</p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-3.5 py-1.5 text-[11px] font-bold">
          <CalendarCheck className="h-3.5 w-3.5" /> Book now
        </div>
      </div>
      <div className="mx-3 mt-3 rounded-2xl bg-white p-3 shadow-sm">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-black/50">Services</p>
        {c.services.map(([n, p]) => (
          <div key={n} className="flex items-center justify-between border-t border-black/5 py-2 text-[12px]">
            <span className="font-medium">{n}</span><span className="font-bold">{p}</span>
          </div>
        ))}
      </div>
      <div className="mx-3 mt-3 flex gap-2 text-[10.5px] font-semibold">
        <span className="flex-1 rounded-xl bg-white py-2 text-center shadow-sm"><Phone className="mx-auto mb-0.5 h-3.5 w-3.5 text-sky-600" />Call</span>
        <span className="flex-1 rounded-xl bg-white py-2 text-center shadow-sm"><MapPin className="mx-auto mb-0.5 h-3.5 w-3.5 text-sky-600" />Map</span>
        <span className="flex-1 rounded-xl bg-white py-2 text-center shadow-sm"><Star className="mx-auto mb-0.5 h-3.5 w-3.5 text-sky-600" />Reviews</span>
      </div>
    </PhoneFrame>
  )
}

/** A Google Business Profile card, as it shows on Google Maps. */
export function GoogleProfileMock({ className = '' }: { className?: string }) {
  const [biz] = useBiz()
  const c = copyFor(biz)
  return (
    <div className={`relative mx-auto w-full max-w-[300px] ${className}`}>
      <ExampleTag />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white text-[#202124] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="relative h-24 bg-[linear-gradient(135deg,#dfe9d8_0%,#cfe0ef_55%,#e8e3d3_100%)]">
          <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(#fff_2px,transparent_2px),linear-gradient(90deg,#fff_2px,transparent_2px)] [background-size:34px_34px]" />
          <MapPin className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 fill-red-500 text-red-700" />
        </div>
        <div className="p-4">
          <p className="text-[16px] font-semibold leading-tight">{c.shop}</p>
          <div className="mt-1 flex items-center gap-1 text-[12px]">
            <span className="font-medium">5.0</span>
            <span className="flex text-[#fbbc04]">{[0, 1, 2, 3, 4].map(i => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span>
            <span className="text-[#70757a]">(24)</span>
          </div>
          <p className="mt-1 text-[12px] text-[#70757a]"><span className="font-medium text-[#188038]">Open</span> · Closes 7 PM · Tampa</p>
          <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[10.5px] font-medium text-[#1a73e8]">
            {[[Navigation, 'Directions'], [Phone, 'Call'], [CalendarCheck, 'Book'], [Globe, 'Website']].map(([I, l]) => {
              const Icon = I as typeof Phone
              return <span key={l as string} className="flex flex-col items-center gap-1 rounded-xl border border-[#dadce0] py-2"><Icon className="h-4 w-4" />{l as string}</span>
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

/** The review request text + counter QR card. */
export function ReviewMock({ className = '' }: { className?: string }) {
  const [biz] = useBiz()
  const c = copyFor(biz)
  // A fixed, decorative QR-style pattern (not a real code).
  const cells = '1111111001011111111000001010101000001101110110001011101101110100101011101101110011101011101000001011001000001111111010101111111000000001100000000110101111010110101'.split('')
  return (
    <div className={`relative mx-auto w-full max-w-[300px] ${className}`}>
      <ExampleTag />
      <div className="rounded-2xl border border-white/10 bg-[#f5f6f8] p-4 text-[#111] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <p className="mb-2 text-center text-[11px] font-semibold text-black/50">Text from {c.shop}</p>
        <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-[#e9e9eb] px-3 py-2 text-[12.5px] leading-snug">
          {c.review} <span className="text-sky-600 underline">{c.domain}/review</span> ⭐
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
          <div className="grid h-16 w-16 shrink-0 grid-cols-[repeat(13,1fr)] gap-0 rounded bg-white p-1 ring-1 ring-black/10" aria-hidden>
            {cells.slice(0, 169).map((v, i) => <span key={i} className={v === '1' ? 'bg-black' : 'bg-white'} />)}
          </div>
          <div>
            <p className="text-[12px] font-bold">Counter QR card</p>
            <p className="text-[11px] text-black/60">Customers scan it and land on your Google review page.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/** The 5-minute setup form. */
export function SetupFormMock({ className = '' }: { className?: string }) {
  const [biz] = useBiz()
  const c = copyFor(biz)
  const rows: [string, string][] = [['Business name', c.shop], ['Hours', 'Tue to Sat, 9 to 7'], ['Services', c.services.map(s => s[0]).slice(0, 2).join(', ') + '…'], ['Your cell', '(813) 555-0142']]
  return (
    <div className={`relative mx-auto w-full max-w-[300px] ${className}`}>
      <ExampleTag />
      <div className="rounded-2xl border border-white/10 bg-[#0d1117] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <p className="mb-3 text-[13px] font-bold text-white">Let&apos;s set up your business</p>
        {rows.map(([l, v]) => (
          <div key={l} className="mb-2">
            <p className="text-[9.5px] font-semibold uppercase tracking-wider text-[var(--text-dim)]">{l}</p>
            <p className="mt-0.5 truncate rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-[12px] text-white/90">{v}</p>
          </div>
        ))}
        <p className="mt-3 rounded-lg bg-sky-500 py-2 text-center text-[12px] font-bold text-white">Send my setup info</p>
      </div>
    </div>
  )
}

/** What the owner sees on their own phone. */
export function AlertMock({ className = '' }: { className?: string }) {
  const [biz] = useBiz()
  const c = copyFor(biz)
  return (
    <div className={`relative mx-auto w-full max-w-[300px] ${className}`}>
      <ExampleTag />
      <div className="flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b2a3d] to-[#0d1117] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        {[
          [PhoneMissed, 'Missed call · texted back', '(813) 555-0142 got your booking link in 8 seconds.'],
          [CalendarCheck, 'New booking', c.reply.replace(/!$/, '.')],
          [Star, 'New 5-star review', 'Your review request worked.'],
        ].map(([I, t, d]) => {
          const Icon = I as typeof Bell
          return (
            <div key={t as string} className="flex gap-2.5 rounded-xl bg-white/10 p-2.5 backdrop-blur">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/90"><Icon className="h-4 w-4 text-white" /></span>
              <span className="min-w-0">
                <span className="block text-[12px] font-bold text-white">{t as string}</span>
                <span className="block text-[11px] leading-snug text-white/70">{d as string}</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Compact version of the missed-call text, for cards. */
export function MissedCallCardMock({ className = '' }: { className?: string }) {
  const [biz] = useBiz()
  const c = copyFor(biz)
  return (
    <div className={`relative mx-auto w-full max-w-[300px] ${className}`}>
      <ExampleTag />
      <div className="rounded-2xl border border-white/10 bg-[#f5f6f8] p-4 text-[#111] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="mx-auto mb-3 flex w-fit items-center gap-1.5 rounded-full bg-black/5 px-3 py-1 text-[10.5px] text-black/60">
          <PhoneMissed className="h-3 w-3 text-red-500" /> Missed call · 2:13 PM
        </div>
        <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-[#e9e9eb] px-3 py-2 text-[12.5px] leading-snug">
          Hey, it&apos;s {c.shop}! Sorry we missed your call. Book here: <span className="text-sky-600 underline">{c.domain}/book</span>
        </div>
        <p className="mt-1 pl-1 text-[10px] text-black/40">Sent in 8 seconds</p>
        <div className="ml-auto mt-2 max-w-[80%] rounded-2xl rounded-br-md bg-[#0a84ff] px-3 py-2 text-[12.5px] leading-snug text-white">{c.reply}</div>
      </div>
    </div>
  )
}
