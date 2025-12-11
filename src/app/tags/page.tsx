import type { Metadata } from 'next';
import Link from 'next/link';
import { contentService } from '@/lib/content';

export const metadata: Metadata = {
  title: 'タグ一覧',
  description: '技術ブログのタグ一覧です。',
};

export default function TagsPage() {
  const tags = contentService.getAllTags();
  const posts = contentService.getAllPosts();

  const tagWithCounts = tags.map((tag) => ({
    name: tag,
    count: posts.filter((post) => post.tags.includes(tag)).length,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--color-foreground)] mb-2">
          タグ一覧
        </h1>
        <p className="text-[var(--color-muted-foreground)]">
          {tags.length}個のタグがあります
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        {tagWithCounts.map(({ name, count }) => (
          <Link
            key={name}
            href={`/tags/${encodeURIComponent(name)}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)]/50 hover:shadow-md transition-all"
          >
            <span className="font-medium text-[var(--color-card-foreground)]">
              #{name}
            </span>
            <span className="text-xs text-[var(--color-muted-foreground)] bg-[var(--color-muted)] px-2 py-0.5 rounded-full">
              {count}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
