import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Build your order — GR Scale',
  description: 'Pick the services you want for your business: website with booking, Google profile, missed-call text-back, review getter or an AI receptionist. See your total, send your order, and pay only after Gio checks it.',
  alternates: { canonical: '/order' },
}

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return children
}
