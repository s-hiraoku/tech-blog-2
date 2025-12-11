import RSS from 'rss';
import { contentService } from '@/lib/content';

const BASE_URL = 'https://example.com';

export async function GET() {
  const feed = new RSS({
    title: 'Tech Blog',
    description: 'モダンな技術記事を発信するブログ。Web開発、プログラミング、テクノロジーに関する情報をお届けします。',
    site_url: BASE_URL,
    feed_url: `${BASE_URL}/feed.xml`,
    language: 'ja',
    pubDate: new Date(),
    copyright: `Copyright ${new Date().getFullYear()} Tech Blog`,
  });

  const posts = contentService.getAllPosts();

  posts.forEach((post) => {
    feed.item({
      title: post.title,
      description: post.description,
      url: `${BASE_URL}${post.url}`,
      date: new Date(post.pubDate),
      categories: [post.category, ...post.tags],
    });
  });

  return new Response(feed.xml({ indent: true }), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
