import type { Metadata } from 'next'
import WaterStage from '@/components/WaterStage'

export const metadata: Metadata = {
  title: 'Create Your Profile',
  description: 'Privacy-first matrimony for Indians of all communities. Hear their voice before you see their face. Join free.',
  alternates: { canonical: 'https://www.arrangemarriage.co.in/signup' },
  openGraph: {
    title: 'Create Your Profile | Arrange Marriage',
    description: 'Privacy-first matrimony for Indians of all communities. Hear their voice before you see their face. Join free.',
  },
}

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return <WaterStage>{children}</WaterStage>
}
