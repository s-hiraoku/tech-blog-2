'use client';

import type { Post } from 'contentlayer/generated';
import { ArticleCard3D } from './ArticleCard3D';
import { StaggerContainer, StaggerItem } from './AnimatedSection';

interface ArticleList3DProps {
  posts: Post[];
  title?: string;
  description?: string;
}

export function ArticleList3D({ posts, title, description }: ArticleList3DProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mx-auto text-[var(--color-muted-foreground)] mb-4"
          aria-hidden="true"
        >
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
        <h2 className="text-lg font-semibold text-[var(--color-foreground)] mb-2">
          記事が見つかりません
        </h2>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          まだ記事が投稿されていないか、条件に一致する記事がありません。
        </p>
      </div>
    );
  }

  return (
    <section id="articles">
      {(title || description) && (
        <div className="mb-8">
          {title && (
            <h2 className="text-3xl font-bold text-[var(--color-foreground)] mb-2">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-[var(--color-muted-foreground)]">
              {description}
            </p>
          )}
        </div>
      )}

      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <StaggerItem key={post.slug}>
            <ArticleCard3D post={post} />
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
