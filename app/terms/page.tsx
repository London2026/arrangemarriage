import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Read the Terms of Service for Arrange Marriage — India\'s privacy-first matrimony platform.',
  alternates: { canonical: 'https://www.arrangemarriage.co.in/terms' },
}

const c = {
  bg: '#07111f', navy: '#0f6b6b', gold: '#c9a84c',
  ivory: '#f5f0e6', ivoryDim: '#bdb5a6', sepia: '#5a6e82',
  border: '#d8e6e4',
}

const h2 = { fontFamily: 'var(--font-display), serif', fontSize: '1.35rem', fontWeight: 600, color: '#1f2929', margin: '2rem 0 0.75rem' } as const
const p  = { fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', color: '#536262', lineHeight: 1.8, margin: '0 0 0.9rem' } as const
const li = { fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', color: '#536262', lineHeight: 1.8, marginBottom: '0.4rem' } as const

export default function TermsPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#f1f7f6' }}>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(201,168,76,0.04) 0%, transparent 70%)' }} />
      <Navigation />

      <style>{`
        .legal-main { max-width: 760px; margin: 0 auto; padding: 6rem 1.5rem 5rem; }
        .legal-h1 { font-size: 2.4rem; }
        @media (max-width: 480px) {
          .legal-main { padding: 4.5rem 1rem 4rem; }
          .legal-h1 { font-size: 1.65rem; }
        }
      `}</style>
      <main className="legal-main">

        <div style={{ marginBottom: '2rem' }}>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', color: '#7d590f', margin: '0 0 0.5rem' }}>Legal</p>
          <h1 className="legal-h1" style={{ fontFamily: 'var(--font-display), serif', fontWeight: 600, color: '#1f2929', margin: '0 0 0.5rem' }}>Terms of Service</h1>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', margin: 0 }}>Last updated: December 2026</p>
          <div style={{ height: '1px', background: `linear-gradient(to right, ${c.gold}, transparent)`, marginTop: '1.25rem' }} />
        </div>

        <p style={p}>
          Welcome to Arrange Marriage. These Terms of Service govern your use of our website and services. By creating an account or using Arrange Marriage, you agree to be bound by these terms. Please read them carefully.
        </p>

        <h2 style={h2}>1. Eligibility</h2>
        <p style={p}>
          You must be at least 18 years old to use Arrange Marriage. By registering, you confirm that you are 18 or older and that all information you provide is accurate, current, and complete. Arrange Marriage is a matrimony platform intended for individuals seeking a long-term committed relationship or marriage.
        </p>

        <h2 style={h2}>2. Your Account</h2>
        <p style={p}>
          You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. You agree to:
        </p>
        <ul style={{ paddingLeft: '1.5rem', margin: '0 0 0.9rem' }}>
          {[
            'Provide truthful and accurate profile information',
            'Upload only photos of yourself',
            'Not impersonate any other person',
            'Notify us immediately of any unauthorised use of your account',
            'Not share your account with any other person',
          ].map(item => <li key={item} style={li}>{item}</li>)}
        </ul>

        <h2 style={h2}>3. Subscription & Payments</h2>
        <p style={p}>
          Arrange Marriage offers a Free plan and paid subscription plans (Starter and Premium). Paid subscriptions are billed monthly. By subscribing to a paid plan, you authorise Arrange Marriage to charge your payment method on a recurring monthly basis until you cancel.
        </p>
        <p style={p}>
          All payments are processed securely through Razorpay. Arrange Marriage does not store your card details. Prices are displayed in INR.
        </p>
        <p style={p}>
          You can view your current plan, next renewal date, and included features at any time from the Subscription section of your Profile page. Referral bonuses — earned when a friend you referred subscribes — are applied automatically and extend your paid access accordingly.
        </p>

        <h2 style={h2}>4. Cancellation Policy</h2>
        <p style={p}>
          You may cancel your subscription at any time through the Billing section in your account settings. Upon cancellation, you will retain access to paid features until the end of your current billing period. No refunds are provided for partial months. Your account will revert to the Free plan at the end of the billing period.
        </p>

        <h2 style={h2}>5. User Content</h2>
        <p style={p}>
          You retain ownership of the photos, voice recordings, and other content you upload to Arrange Marriage. By uploading content, you grant Arrange Marriage a limited licence to display that content to other members as part of the service. You must not upload content that is offensive, illegal, or that you do not have the right to share.
        </p>

        <h2 style={h2}>6. Privacy & Profile Visibility</h2>
        <p style={p}>
          Your privacy is important to us. Your face photo is shown blurred to other members. A member whose plan allows photo reveals can unblur it without asking you first, and you will be notified when they do. Voice recordings and back-side photos are visible to other members as part of the discovery experience.
        </p>
        <p style={p}>
          When you view another member's profile and reveal their face photo, that action may be recorded and shown to them via the "Viewed Me" feature, so they can see who has expressed interest. By using Arrange Marriage you consent to this reciprocal visibility.
        </p>
        <p style={p}>
          Please review our <Link href="/privacy" style={{ color: '#7d590f', textDecoration: 'underline' }}>Privacy Policy</Link> for full details on how we collect and use your data.
        </p>

        <h2 style={h2}>7. Prohibited Conduct</h2>
        <p style={p}>You agree not to:</p>
        <ul style={{ paddingLeft: '1.5rem', margin: '0 0 0.9rem' }}>
          {[
            'Harass, abuse, or harm other members',
            'Send unsolicited messages or spam',
            'Create fake or misleading profiles',
            'Use the service for commercial purposes without our consent',
            'Attempt to extract personal contact details from other members outside the platform',
            'Use automated tools to access or scrape the service',
          ].map(item => <li key={item} style={li}>{item}</li>)}
        </ul>
        <p style={p}>
          Arrange Marriage reserves the right to suspend or permanently ban any account found to be in violation of these terms.
        </p>

        <h2 style={h2}>8. Member Blocking</h2>
        <p style={p}>
          You may block another member at any time from their profile. Blocking a member prevents them from appearing in your Discover feed and prevents either party from sending meeting requests to the other. You can unblock a member at any time from the Blocked Members section of your Profile page.
        </p>
        <p style={p}>
          The blocking feature exists to protect your safety and comfort. You agree not to misuse blocking to manipulate search rankings, circumvent platform rules, or harm other members unfairly. Arrange Marriage may review patterns of blocking behaviour and take action where misuse is identified.
        </p>

        <h2 style={h2}>9. Meeting Feedback & Ratings</h2>
        <p style={p}>
          After a scheduled video meeting has taken place, Arrange Marriage may invite both participants to provide feedback by rating the meeting (1–5 stars) and leaving an optional note. This feedback is used solely to improve the matchmaking experience and to flag conduct that may be in breach of these Terms.
        </p>
        <p style={p}>
          Feedback you submit is associated with the relevant meeting record in our systems. You agree to provide honest and good-faith feedback. Submitting false or malicious ratings intended to harm another member's standing is a violation of these Terms and may result in account suspension.
        </p>

        <h2 style={h2}>10. Limitation of Liability</h2>
        <p style={p}>
          Arrange Marriage is a platform that facilitates connections between individuals. We do not conduct background checks on members and are not responsible for the conduct of any member on or off the platform. You use the service at your own risk. Arrange Marriage's total liability to you shall not exceed the amount you paid us in the three months prior to the claim.
        </p>

        <h2 style={h2}>11. Changes to These Terms</h2>
        <p style={p}>
          We may update these Terms of Service from time to time. We will notify you of significant changes by email or through a notice on the platform. Continued use of Arrange Marriage after changes take effect constitutes your acceptance of the revised terms.
        </p>

        <h2 style={h2}>12. Governing Law</h2>
        <p style={p}>
          These Terms are governed by and construed in accordance with the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales.
        </p>

        <h2 style={h2}>13. Contact</h2>
        <p style={p}>
          If you have any questions about these Terms, please contact us at{' '}
          <a href="mailto:support@arrangemarriage.co.in" style={{ color: '#7d590f' }}>support@arrangemarriage.co.in</a>.
        </p>

        <div style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: `1px solid ${c.border}`, display: 'flex', gap: '1.5rem' }}>
          <Link href="/privacy" style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#7d590f', textDecoration: 'none', letterSpacing: '0' }}>Privacy Policy →</Link>
          <Link href="/" style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', textDecoration: 'none', letterSpacing: '0' }}>← Back to Home</Link>
        </div>

        <Footer />
      </main>
    </div>
  )
}
