import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import BottomNav from '@/components/BottomNav'
import Footer from '@/components/Footer'
import { getSortedBlogPosts } from '@/content/blog-posts'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights on finding the right life partner — how our matching works, staying safe while getting to know someone new, and making the most of Arrange Marriage.',
  alternates: { canonical: 'https://www.arrangemarriage.co.in/blog' },
}

const c = {
  page: '#07111f', card: '#0f6b6b', border: '#d8e6e4',
  ivory: '#f5f0e6', ivoryDim: '#bdb5a6', gold: '#c9a84c', navy: '#0f6b6b',
  sepia: '#5a6e82',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function BlogIndexPage() {
  const posts = getSortedBlogPosts()

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fff' }}>
      <style>{`
        .blog-main { padding: 0 1.5rem 6rem; }
        .blog-h1 { font-size: 2.4rem; }
        @media (max-width: 600px) {
          .blog-main { padding: 0 1rem 7rem; }
          .blog-h1 { font-size: 1.85rem; }
        }
      `}</style>
      <Navigation />

      <main className="blog-main" style={{ maxWidth: '780px', margin: '0 auto' }}>
        <div className="am-band am-band--blog">
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#f7dc97', margin: '0 0 0.6rem' }}>
            From Arrange Marriage
          </p>
          <h1 className="blog-h1" style={{ fontFamily: 'var(--font-display), serif', fontWeight: 600, color: '#fff', margin: '0 0 0.75rem' }}>
            The Blog
          </h1>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.2rem', color: '#e4f3f1', maxWidth: '54ch', lineHeight: 1.6 }}>
            Notes on finding the right partner, staying safe, and getting the most out of Arrange Marriage.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {posts.map((post, i) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
              <article className={`am-post am-post--${i % 3}`} style={{ borderRadius: '14px', padding: 'clamp(1.25rem, 4vw, 1.75rem)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                  <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', background: 'var(--tag)', color: '#fff', borderRadius: '20px', padding: '0.2rem 0.7rem' }}>
                    {post.tag}
                  </span>
                  <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', letterSpacing: '0' }}>
                    {formatDate(post.date)}
                  </span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.35rem', fontWeight: 600, color: '#1f2929', margin: '0 0 0.5rem', lineHeight: 1.35, overflowWrap: 'anywhere' }}>
                  {post.title}
                </h2>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', color: '#536262', lineHeight: 1.6, margin: '0 0 0.75rem', overflowWrap: 'anywhere' }}>
                  {post.description}
                </p>
                <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: 'var(--tag)' }}>
                  Read more →
                </span>
              </article>
            </Link>
          ))}
        </div>

        <Footer />
      </main>

      <BottomNav />
    </div>
  )
}
