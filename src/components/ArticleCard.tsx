import Link from 'next/link';
import Image from 'next/image';
import type { Post } from 'contentlayer/generated';
import { formatDate } from '@/lib/content';

interface ArticleCardProps {
  post: Post;
}

export function ArticleCard({ post }: ArticleCardProps) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] transition-all duration-300 hover:shadow-lg hover:border-[var(--color-primary)]/50">
      {/* Hero Image */}
      {post.heroImage && (
        <div className="relative aspect-video overflow-hidden bg-[var(--color-muted)]">
          <Image
            src={post.heroImage}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
      )}

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {/* Category & Date */}
        <div className="flex items-center gap-3 text-xs text-[var(--color-muted-foreground)] mb-3">
          <Link
            href={`/categories/${encodeURIComponent(post.category)}`}
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium hover:bg-[var(--color-primary)]/20 transition-colors"
          >
            {post.category}
          </Link>
          <time dateTime={post.pubDate}>
            {formatDate(post.pubDate)}
          </time>
        </div>

        {/* Title */}
        <h2 className="text-lg font-bold text-[var(--color-card-foreground)] mb-2 line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors">
          <Link href={post.url} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>

        {/* Description */}
        <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-3 flex-1">
          {post.description}
        </p>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[var(--color-border)]">
            {post.tags.slice(0, 3).map((tag) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="relative z-10 text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors"
              >
                #{tag}
              </Link>
            ))}
            {post.tags.length > 3 && (
              <span className="text-xs text-[var(--color-muted-foreground)]">
                +{post.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
