import type { Metadata } from 'next';
import Link from 'next/link';
import { contentService } from '@/lib/content';

export const metadata: Metadata = {
  title: 'カテゴリ一覧',
  description: '技術ブログのカテゴリ一覧です。',
};

export default function CategoriesPage() {
  const categories = contentService.getAllCategories();
  const posts = contentService.getAllPosts();

  const categoryWithCounts = categories.map((category) => ({
    name: category,
    count: posts.filter((post) => post.category === category).length,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--color-foreground)] mb-2">
          カテゴリ一覧
        </h1>
        <p className="text-[var(--color-muted-foreground)]">
          {categories.length}個のカテゴリがあります
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categoryWithCounts.map(({ name, count }) => (
          <Link
            key={name}
            href={`/categories/${encodeURIComponent(name)}`}
            className="flex items-center justify-between p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)]/50 hover:shadow-md transition-all"
          >
            <span className="font-medium text-[var(--color-card-foreground)]">
              {name}
            </span>
            <span className="text-sm text-[var(--color-muted-foreground)] bg-[var(--color-muted)] px-2.5 py-1 rounded-full">
              {count}件
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
