'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle, MapPin } from 'lucide-react'
import { Aurora, Magnetic } from '@/components/FX'
import { BizPicker } from '@/components/BizPicker'
import { TextBackMock } from '@/components/Mockups'
import { useBiz, copyFor } from '@/lib/business'
import { SITE, PRICE } from '@/lib/site'

export default function HomeHero() {
  const [biz] = useBiz()
  const c = copyFor(biz)
  return (
    <section className="relative overflow-hidden px-4 pt-28 pb-16 lg:pt-36 lg:pb-24">
      <div aria-hidden className="hero-grid" />
      <Aurora />
      <div className="container-site relative grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="text-center lg:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-[var(--text-muted)]">
            <MapPin className="h-3.5 w-3.5 text-brand-400" /> For Tampa Bay {c.plural}
          </div>
          <h1 className="mb-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Never lose another {c.noun} to a <span className="text-gradient">missed call.</span>
          </h1>
          <p className="mx-auto mb-8 max-w-xl text-lg text-[var(--text-muted)] lg:mx-0">
            When you can&apos;t pick up, the caller gets a text in seconds with your booking link. We also build your website and set up your Google profile. You just keep working.
          </p>
          <div className="mb-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Magnetic>
              <Link href="/book" className="btn-primary pulse-glow px-7 py-4 text-base">
                Get a free demo <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
            <a href={SITE.stripeBundle} rel="noopener" className="btn-ghost px-7 py-4 text-base">
              Start now · ${PRICE.setup}
            </a>
          </div>
          <p className="mb-8 text-sm text-[var(--text-muted)]">
            Only need some of it? <Link href="/order" className="font-semibold text-brand-400 hover:underline">Build your own order →</Link>
          </p>
          <BizPicker />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[var(--text-muted)] lg:justify-start">
            {['Free demo first', 'Website live in 48 hours', 'You keep your number', 'No contracts'].map(t => (
              <span key={t} className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-brand-400" /> {t}</span>
            ))}
          </div>
        </div>
        <div className="relative">
          <TextBackMock />
          <p className="mt-4 text-center text-sm text-[var(--text-muted)]">{c.busy} This text goes out for you.</p>
        </div>
      </div>
    </section>
  )
}
