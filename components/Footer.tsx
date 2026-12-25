/** Shared footer for public/legal pages (Terms, Privacy, Contact, Pricing, Blog). */
// `dark` is still accepted from older callers; every page now uses the same light footer.
export default function Footer(_: { dark?: boolean }) {
  const textColor = '#545a6e'
  const borderColor = '#dce1ec'

  return (
    <footer style={{ marginTop: '3rem', paddingTop: '1.75rem', paddingBottom: '2rem', borderTop: `1px solid ${borderColor}`, textAlign: 'center' }}>
      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: textColor, margin: '0 0 0.5rem', letterSpacing: '0' }}>
        © 2026 Arrange Marriage · All rights reserved · Privacy-first matrimony platform
      </p>
      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: textColor, margin: '0 auto', lineHeight: 1.6, maxWidth: '520px' }}>
        arrangemarriage.co.in is owned and operated by Keshav Vijaya IT Services Private Limited, registered with the Government of India, Ministry of Corporate Affairs, in June 2026.
      </p>
    </footer>
  )
}
