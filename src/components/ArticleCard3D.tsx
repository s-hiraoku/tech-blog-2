'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import type { Post } from 'contentlayer/generated';
import { formatDate } from '@/lib/content';

interface ArticleCard3DProps {
  post: Post;
}

export function ArticleCard3D({ post }: ArticleCard3DProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['15deg', '-15deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-15deg', '15deg']);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.article
      className="group relative perspective-1000"
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div
        className="relative flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] transition-all duration-300 group-hover:shadow-xl group-hover:border-[var(--color-primary)]/50"
        style={{ transform: 'translateZ(50px)' }}
      >
        {/* Hero Image */}
        {post.heroImage && (
          <div className="relative aspect-video overflow-hidden bg-[var(--color-muted)]">
            <Image
              src={post.heroImage}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        )}

        {/* Content */}
        <div
          className="flex flex-1 flex-col p-5"
          style={{ transform: 'translateZ(30px)' }}
        >
          {/* Category & Date */}
          <div className="flex items-center gap-3 text-xs text-[var(--color-muted-foreground)] mb-3">
            <Link
              href={`/categories/${encodeURIComponent(post.category)}`}
              className="inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium hover:bg-[var(--color-primary)]/20 transition-colors relative z-10"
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

        {/* Glow effect */}
        <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[var(--color-primary)]/10 via-transparent to-[var(--color-accent)]/10" />
        </div>
      </div>
    </motion.article>
  );
}
