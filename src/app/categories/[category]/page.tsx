import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { contentService } from '@/lib/content';
import { ArticleList } from '@/components/ArticleList';

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  const categories = contentService.getAllCategories();
  return categories.map((category) => ({
    category: encodeURIComponent(category),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);

  return {
    title: `${decodedCategory} の記事`,
    description: `${decodedCategory} カテゴリの記事一覧です。`,
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const posts = contentService.getPostsByCategory(decodedCategory);

  if (posts.length === 0) {
    const allCategories = contentService.getAllCategories();
    if (!allCategories.includes(decodedCategory)) {
      notFound();
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <ArticleList
        posts={posts}
        title={`カテゴリ: ${decodedCategory}`}
        description={`${posts.length}件の記事があります`}
      />
    </div>
  );
}
