import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { useMDXComponent } from 'next-contentlayer2/hooks';
import { contentService, formatDate } from '@/lib/content';
import { allPosts } from 'contentlayer/generated';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return allPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = contentService.getPostBySlug(slug);

  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.pubDate,
      modifiedTime: post.updatedDate || undefined,
      images: post.heroImage ? [post.heroImage] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  };
}

function generateJsonLd(post: ReturnType<typeof contentService.getPostBySlug>) {
  if (!post) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.pubDate,
    dateModified: post.updatedDate || post.pubDate,
    image: post.heroImage,
    author: {
      '@type': 'Person',
      name: 'Tech Blog',
    },
  };
}

function MDXContent({ code }: { code: string }) {
  const Component = useMDXComponent(code);
  return <Component />;
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = contentService.getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const jsonLd = generateJsonLd(post);

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <header className="mb-8">
          {/* Category & Date */}
          <div className="flex items-center gap-3 text-sm text-[var(--color-muted-foreground)] mb-4">
            <Link
              href={`/categories/${encodeURIComponent(post.category)}`}
              className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium hover:bg-[var(--color-primary)]/20 transition-colors"
            >
              {post.category}
            </Link>
            <time dateTime={post.pubDate}>
              {formatDate(post.pubDate)}
            </time>
            {post.updatedDate && (
              <span className="text-[var(--color-muted-foreground)]">
                (更新: {formatDate(post.updatedDate)})
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-foreground)] mb-4">
            {post.title}
          </h1>

          {/* Description */}
          <p className="text-lg text-[var(--color-muted-foreground)]">
            {post.description}
          </p>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-6">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tags/${encodeURIComponent(tag)}`}
                  className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </header>

        {/* Hero Image */}
        {post.heroImage && (
          <div className="relative aspect-video overflow-hidden rounded-xl bg-[var(--color-muted)] mb-8">
            <Image
              src={post.heroImage}
              alt={post.title}
              fill
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content */}
        <div className="prose max-w-none">
          <MDXContent code={post.body.code} />
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-[var(--color-border)]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 19-7-7 7-7" />
              <path d="M19 12H5" />
            </svg>
            記事一覧に戻る
          </Link>
        </footer>
      </article>
    </>
  );
}
