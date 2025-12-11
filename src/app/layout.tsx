import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/ThemeProvider';
import { PerformanceProvider } from '@/components/PerformanceProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Tech Blog',
    template: '%s | Tech Blog',
  },
  description: 'モダンな技術記事を発信するブログ。Web開発、プログラミング、テクノロジーに関する情報をお届けします。',
  keywords: ['技術ブログ', 'プログラミング', 'Web開発', 'JavaScript', 'TypeScript', 'React', 'Next.js'],
  authors: [{ name: 'Tech Blog' }],
  creator: 'Tech Blog',
  metadataBase: new URL('https://example.com'),
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    siteName: 'Tech Blog',
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col">
        <ThemeProvider>
          <PerformanceProvider>
            <a
              href="#main-content"
              className="skip-link"
            >
              メインコンテンツへスキップ
            </a>
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </PerformanceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
