import { contentService } from '@/lib/content';
import { HeroSection } from '@/components/HeroSection';
import { ArticleList3D } from '@/components/ArticleList3D';

export default function HomePage() {
  const posts = contentService.getAllPosts();

  return (
    <div>
      {/* Hero Section with 3D */}
      <HeroSection />

      {/* Article List */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <ArticleList3D
          posts={posts}
          title="最新の記事"
          description={`${posts.length}件の記事があります`}
        />
      </div>
    </div>
  );
}
