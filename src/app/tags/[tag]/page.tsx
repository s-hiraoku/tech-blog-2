import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { contentService } from '@/lib/content';
import { ArticleList } from '@/components/ArticleList';

interface PageProps {
  params: Promise<{ tag: string }>;
}

export async function generateStaticParams() {
  const tags = contentService.getAllTags();
  return tags.map((tag) => ({
    tag: encodeURIComponent(tag),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag);

  return {
    title: `#${decodedTag} の記事`,
    description: `${decodedTag} タグの記事一覧です。`,
  };
}

export default async function TagPage({ params }: PageProps) {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag);
  const posts = contentService.getPostsByTag(decodedTag);

  if (posts.length === 0) {
    const allTags = contentService.getAllTags();
    if (!allTags.includes(decodedTag)) {
      notFound();
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <ArticleList
        posts={posts}
        title={`タグ: #${decodedTag}`}
        description={`${posts.length}件の記事があります`}
      />
    </div>
  );
}
