import { allPosts, type Post } from 'contentlayer/generated';

export interface ContentServiceInterface {
  getAllPosts(): Post[];
  getPostBySlug(slug: string): Post | undefined;
  getPostsByCategory(category: string): Post[];
  getPostsByTag(tag: string): Post[];
  getAllCategories(): string[];
  getAllTags(): string[];
}

export const contentService: ContentServiceInterface = {
  getAllPosts: () =>
    allPosts
      .filter((post) => !post.draft)
      .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()),

  getPostBySlug: (slug) =>
    allPosts.find((post) => post.slug === slug),

  getPostsByCategory: (category) =>
    allPosts
      .filter((post) => post.category === category && !post.draft)
      .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()),

  getPostsByTag: (tag) =>
    allPosts
      .filter((post) => post.tags.includes(tag) && !post.draft)
      .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()),

  getAllCategories: () =>
    [...new Set(allPosts.filter((p) => !p.draft).map((post) => post.category))].sort(),

  getAllTags: () =>
    [...new Set(allPosts.filter((p) => !p.draft).flatMap((post) => post.tags))].sort(),
};

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export type { Post };
