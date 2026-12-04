'use client'

/**
 * "What's your business?" — chips in the hero + a one-time pop-up.
 * Groups with sub-types (contractor, auto, other) ask one more tap.
 */

import { useEffect, useState } from 'react'
import { X, ArrowLeft } from 'lucide-react'
import { GROUPS, INDUSTRIES, useBiz, saveBiz, groupOf, defaultIndustry, type BizGroup } from '@/lib/business'

const SEEN = 'grs-biz-asked'

export function BizPicker({ popup = true }: { popup?: boolean }) {
  const [biz, setBiz, ready] = useBiz()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<BizGroup | null>(null)
  const [other, setOther] = useState('')

  // Pop up once per visitor, a moment after the page loads, only if they haven't picked.
  useEffect(() => {
    if (!popup || !ready || biz) return
    let asked = false
    try { asked = !!window.localStorage.getItem(SEEN) } catch { /* private mode */ }
    if (asked) return
    const t = window.setTimeout(() => { setOpen(true); setStep(null) }, 1400)
    return () => window.clearTimeout(t)
  }, [popup, ready, biz])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function markAsked() { try { window.localStorage.setItem(SEEN, '1') } catch { /* private mode */ } }
  function close() { setOpen(false); setStep(null); markAsked() }

  function pickGroup(g: BizGroup, fromChip = false) {
    const grp = GROUPS.find(x => x.key === g)!
    if (grp.subs.length > 1) {
      setStep(g); setOther('')
      if (fromChip) setOpen(true)
      return
    }
    setBiz({ g, i: grp.subs[0] }); close()
  }
  function pickSub(g: BizGroup, i: string) { setBiz({ g, i }); close() }

  const grp = step ? GROUPS.find(x => x.key === step)! : null

  return (
    <>
      {/* Chips */}
      <div className="w-full">
        <p className="text-sm font-semibold text-white/90 mb-3">What&apos;s your business?</p>
        <div className="flex flex-wrap justify-center lg:justify-start gap-2" role="group" aria-label="What's your business?">
          {GROUPS.map(g => {
            const on = biz?.g === g.key
            return (
              <button key={g.key} type="button" onClick={() => pickGroup(g.key, true)} aria-pressed={on}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition min-h-[40px] ${on
                  ? 'border-brand-400 bg-brand-500/20 text-white'
                  : 'border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:text-white'}`}>
                <span aria-hidden className="mr-1.5">{g.emoji}</span>{g.label}
              </button>
            )
          })}
        </div>
        {biz && (
          <p className="mt-2 text-xs text-[var(--text-dim)]">
            Showing examples for <span className="text-white/80 font-semibold">{biz.i}</span>.
          </p>
        )}
      </div>

      {/* Pop-up */}
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4" onClick={close}>
          <div role="dialog" aria-modal="true" aria-labelledby="biz-title" onClick={e => e.stopPropagation()}
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#0d1117] p-6 pb-8 shadow-2xl">
            <div className="flex items-center justify-between gap-3 mb-1">
              {grp ? (
                <button type="button" onClick={() => setStep(null)} className="inline-flex items-center gap-1 text-sm text-[var(--text-muted)] hover:text-white">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              ) : <span />}
              <button type="button" onClick={close} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 hover:text-white hover:bg-white/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <h2 id="biz-title" className="text-2xl font-extrabold text-white mb-1">
              {grp ? (grp.key === 'home' ? 'What kind of contractor?' : grp.key === 'auto' ? 'What kind of auto business?' : 'What kind of business?') : 'What kind of business do you run?'}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-5">We&apos;ll show you examples for your business.</p>

            {!grp ? (
              <div className="grid grid-cols-2 gap-3">
                {GROUPS.map(g => (
                  <button key={g.key} type="button" onClick={() => pickGroup(g.key)}
                    className="flex flex-col items-start gap-1 rounded-2xl border border-white/10 bg-white/5 p-4 text-left hover:border-brand-400/60 hover:bg-brand-500/10 transition min-h-[76px]">
                    <span aria-hidden className="text-2xl">{g.emoji}</span>
                    <span className="text-sm font-bold text-white">{g.label}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {grp.subs.filter(s => s !== 'Other').map(s => (
                    <button key={s} type="button" onClick={() => pickSub(grp.key, s)}
                      className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/90 hover:border-brand-400/60 hover:bg-brand-500/10 transition">
                      {s}
                    </button>
                  ))}
                </div>
                {grp.key === 'other' && (
                  <form onSubmit={e => { e.preventDefault(); pickSub('other', other.trim().slice(0, 40) || 'Other') }} className="flex gap-2">
                    <label htmlFor="biz-other" className="sr-only">Type your business</label>
                    <input id="biz-other" value={other} onChange={e => setOther(e.target.value)} maxLength={40} placeholder="Type it: tattoo shop, gym, food truck…"
                      className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder:text-[var(--text-dim)] focus:border-brand-500/50 focus:outline-none" />
                    <button type="submit" className="btn-primary px-5">OK</button>
                  </form>
                )}
                {grp.key !== 'other' && (
                  <button type="button" onClick={() => pickSub(grp.key, defaultIndustry(grp.key))} className="self-start text-sm text-[var(--text-muted)] hover:text-white underline underline-offset-4">
                    Skip
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

/** Business-type dropdown for the forms, grouped like the picker. Keeps the site-wide choice in sync. */
export function IndustrySelect({ id, value, onChange, className, required }: {
  id: string; value: string; onChange: (v: string) => void; className: string; required?: boolean
}) {
  const custom = value && !INDUSTRIES.includes(value) ? value : ''
  return (
    <select id={id} required={required} value={value} className={className}
      onChange={e => {
        const v = e.target.value
        onChange(v)
        if (v) saveBiz({ g: groupOf(v), i: v })
      }}>
      <option value="">Choose…</option>
      {custom && <option value={custom}>{custom}</option>}
      {GROUPS.map(g => (
        <optgroup key={g.key} label={g.label}>
          {g.subs.map(s => <option key={s} value={s}>{s}</option>)}
        </optgroup>
      ))}
    </select>
  )
}

/** Prefills a form's business type once from the visitor's earlier choice. */
export function usePrefillIndustry(current: string, set: (v: string) => void) {
  const [biz, , ready] = useBiz()
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!ready || done) return
    setDone(true)
    if (!current && biz) set(biz.i)
  }, [ready, done, current, biz, set])
  return biz
}
