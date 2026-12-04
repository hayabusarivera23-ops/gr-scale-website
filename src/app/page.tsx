import Link from 'next/link'
import { ArrowRight, CheckCircle, Clock } from 'lucide-react'
import { Reveal, ScrollProgress } from '@/components/FX'
import HomeHero from '@/components/HomeHero'
import { BookingSiteMock, GoogleProfileMock, MissedCallCardMock, ReviewMock, SetupFormMock, AlertMock } from '@/components/Mockups'
import { SITE, PRICE, AGENTS } from '@/lib/site'

/* The one offer, shown as 4 pictures. */
const GETS = [
  { key: 'site', title: 'Website with online booking', text: 'A simple site where customers see your prices and book a time without calling you.', pic: <div className="origin-top scale-[0.66]"><BookingSiteMock /></div> },
  { key: 'google', title: 'Google profile set up right', text: 'Correct hours, phone, photos and a Book button, so you show up on Google Maps.', pic: <div className="origin-top scale-[0.82] w-[300px]"><GoogleProfileMock /></div> },
  { key: 'text', title: 'Missed-call text-back', text: 'Can’t pick up? The caller gets a text with your booking link in seconds.', pic: <div className="origin-top scale-[0.82] w-[300px]"><MissedCallCardMock /></div> },
  { key: 'reviews', title: 'More Google reviews', text: 'After each visit, customers get a quick review request, plus a QR card for your counter.', pic: <div className="origin-top scale-[0.82] w-[300px]"><ReviewMock /></div> },
]

const STEPS = [
  { n: '1', title: 'Say yes and fill out a 5-minute form', text: `Tap Start now and pay the $${PRICE.setup} setup. Then tell us your hours, services and prices. Want to see it first? Get a free demo.`, pic: <SetupFormMock /> },
  { n: '2', title: 'We build everything for you', text: 'You don’t touch any tech. Website live in 48 hours, Google profile in about 3 days, texting once the phone carriers approve it (usually 1 to 2 weeks).', pic: null },
  { n: '3', title: 'New customers come to you', text: 'Missed callers get a text, customers book themselves, and reviews start coming in. You see it all on your phone.', pic: <AlertMock /> },
]

const TIMELINE = [
  ['Today', 'You pay the setup and send the form'],
  ['48 hours', 'Your website with booking is live'],
  ['About 3 days', 'Your Google profile is fixed up'],
  ['1 to 2 weeks', 'Texting is approved and turned on'],
]

const REAL_WORK = [
  { name: 'Melo Air', niche: 'HVAC · Tampa', url: 'https://meloair.net', domain: 'meloair.net' },
  { name: 'LexTheBarber', niche: 'Barbershop · Orlando', url: 'https://lexthebarber.com', domain: 'lexthebarber.com' },
]

const FAQS = [
  { q: 'Do I need a new phone number?', a: 'No. You keep your number. We only forward the calls you don’t answer.' },
  { q: 'Is there a contract?', a: 'No. Month to month. Cancel anytime with 14 days’ notice.' },
  { q: 'Why does texting take 1 to 2 weeks?', a: 'US phone carriers make every business that sends texts register first. We file it for you on day one. Your website and Google profile go live while you wait.' },
  { q: 'I already have a website. Can I still use this?', a: 'Yes. We add booking, text-back and reviews to the site you have, or build you a new one if yours is slowing you down.' },
  { q: 'What does the free demo cost?', a: 'Nothing. We build a demo for your business first. If you don’t like it, you don’t pay.' },
]

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      <ScrollProgress />
      <HomeHero />

      {/* ── WHAT YOU GET ── */}
      <section id="bundle" className="section bg-[#0d1117]">
        <div className="container-site max-w-6xl">
          <Reveal className="text-center mb-12">
            <span className="badge mb-4">One package · done for you</span>
            <h2 className="h2 mb-4">The Front Desk Bundle</h2>
            <p className="lead max-w-2xl mx-auto">Four things that bring you more customers. We set up all of it.</p>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {GETS.map((g, i) => (
              <Reveal key={g.key} delay={i * 90}>
                <div className="card h-full !p-0 overflow-hidden flex flex-col">
                  <div className="relative h-[300px] overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.16),transparent_70%)] flex justify-center pt-7" aria-hidden>
                    {g.pic}
                  </div>
                  <div className="p-5 border-t border-white/5">
                    <h3 className="text-lg font-bold text-white mb-1.5 flex items-start gap-2"><CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />{g.title}</h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{g.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Price */}
          <Reveal className="mt-10">
            <div className="card glow-brand border-brand-500/30 p-7 md:p-10">
              <div className="grid gap-8 md:grid-cols-[1fr_auto] items-center">
                <div>
                  <p className="text-sm font-semibold text-brand-300 mb-2">Price</p>
                  <p className="text-4xl md:text-5xl font-extrabold text-white">${PRICE.setup} <span className="text-xl md:text-2xl font-bold text-[var(--text-muted)]">setup</span> + ${PRICE.founding}<span className="text-xl md:text-2xl font-bold text-[var(--text-muted)]">/month</span></p>
                  <p className="mt-3 text-sm text-[var(--text-muted)] max-w-xl">
                    Founding price for the first {PRICE.foundingSpots} businesses, then ${PRICE.bundle}/month. Month to month, cancel anytime. Edits and help by text are included.
                  </p>
                </div>
                <div className="flex flex-col gap-3 min-w-[220px]">
                  <a href={SITE.stripeBundle} rel="noopener" className="btn-primary justify-center px-6 py-4 text-base">Start now <ArrowRight className="h-4 w-4" /></a>
                  <Link href="/book?plan=Front%20Desk%20Bundle" className="btn-ghost justify-center px-6 py-3">Get a free demo first</Link>
                  <Link href="/order?items=bundle" className="text-center text-sm text-brand-400 hover:underline">Or pick your own services →</Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="section">
        <div className="container-site max-w-6xl">
          <Reveal className="text-center mb-12">
            <span className="badge mb-4">How it works</span>
            <h2 className="h2">Three steps. You don&apos;t touch any tech.</h2>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 110}>
                <div className="card h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-base font-black text-white">{s.n}</span>
                    <h3 className="text-lg font-bold text-white leading-snug">{s.title}</h3>
                  </div>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">{s.text}</p>
                  <div className="mt-auto pt-2" aria-hidden>
                    {s.pic || (
                      <div className="relative mx-auto w-full max-w-[300px] rounded-2xl border border-white/10 bg-[#0d1117] p-4">
                        {TIMELINE.map(([when, what], j) => (
                          <div key={when} className="flex gap-3 pb-3 last:pb-0">
                            <div className="flex flex-col items-center">
                              <span className={`flex h-6 w-6 items-center justify-center rounded-full ${j === 0 ? 'bg-brand-500' : 'bg-white/10'}`}>
                                {j === 0 ? <CheckCircle className="h-3.5 w-3.5 text-white" /> : <Clock className="h-3.5 w-3.5 text-brand-300" />}
                              </span>
                              {j < TIMELINE.length - 1 && <span className="mt-1 w-px flex-1 bg-white/10" />}
                            </div>
                            <div className="pb-1">
                              <p className="text-[12px] font-bold text-white">{when}</p>
                              <p className="text-[12px] text-[var(--text-muted)]">{what}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── REAL WORK ── */}
      <section className="section bg-[#0d1117]">
        <div className="container-site max-w-4xl">
          <Reveal className="text-center mb-10">
            <span className="badge mb-4">Real work</span>
            <h2 className="h2 mb-3">Built for real local businesses.</h2>
            <p className="lead">Live right now on their own domains.</p>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2">
            {REAL_WORK.map(w => (
              <a key={w.domain} href={w.url} target="_blank" rel="noopener noreferrer" className="card group block">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-400 mb-2">{w.niche}</p>
                <h3 className="text-xl font-bold text-white mb-1">{w.name}</h3>
                <p className="text-sm text-[var(--text-muted)] group-hover:text-white transition">{w.domain} ↗</p>
              </a>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/demos" className="btn-ghost">See demo sites for your type of business <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* ── ADD-ONS ── */}
      <section id="add-ons" className="section">
        <div className="container-site max-w-3xl">
          <Reveal className="text-center mb-8">
            <span className="badge mb-4">Only need one piece?</span>
            <h2 className="h2 mb-3">Single services</h2>
            <p className="lead">Most businesses get the bundle. You can also pick just the services you want, like a cart.</p>
          </Reveal>
          <div className="card !p-0 divide-y divide-white/5">
            {AGENTS.map(a => (
              <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    {a.name}
                    {a.status === 'early' && <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-full px-2 py-0.5">Early access</span>}
                  </p>
                  <p className="text-sm text-[var(--text-muted)]">{a.short}</p>
                </div>
                <p className="text-sm font-bold text-white sm:text-right shrink-0">{a.price}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Link href="/order" className="btn-primary px-8 py-4 text-base">Build your order <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/services" className="text-sm text-brand-400 hover:underline">See what each service includes →</Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="section bg-[#0d1117]">
        <div className="container-site max-w-3xl">
          <Reveal className="text-center mb-10">
            <span className="badge mb-4">Questions</span>
            <h2 className="h2">Straight answers.</h2>
          </Reveal>
          <div className="flex flex-col gap-3">
            {FAQS.map(f => (
              <details key={f.q} className="card group cursor-pointer">
                <summary className="flex items-center justify-between gap-4 text-base font-semibold text-white list-none">
                  {f.q}
                  <span className="text-brand-400 text-xl leading-none transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm text-[var(--text-muted)] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="text-center mt-6 text-sm text-[var(--text-muted)]">More answers on the <Link href="/faq" className="text-brand-400 hover:underline">FAQ page</Link>.</p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section">
        <div className="container-site max-w-3xl text-center">
          <Reveal>
            <h2 className="h2 mb-4">Want to see it for your business first?</h2>
            <p className="lead mb-8">Get a free demo. Gio builds it and texts you when it&apos;s ready. You only pay if you want it.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/book" className="btn-primary px-10 py-4 text-base">Get my free demo <ArrowRight className="h-4 w-4" /></Link>
              <a href={SITE.stripeBundle} rel="noopener" className="btn-ghost px-10 py-4 text-base">Start now · ${PRICE.setup}</a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
