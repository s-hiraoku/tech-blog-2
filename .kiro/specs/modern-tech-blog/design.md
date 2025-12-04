# Design Document: Modern Tech Blog

## Overview

**Purpose**: 本フィーチャーは、技術記事の公開・閲覧を目的としたモダンなデザインの静的ブログサイトを提供する。

**Users**: 技術者・エンジニアが技術記事を閲覧し、ブログ運営者がMarkdownで記事を執筆・公開する。

**Impact**: グリーンフィールドプロジェクトとして、パフォーマンス、SEO、アクセシビリティに優れたブログ基盤を構築する。

### Goals
- 高速で SEO に優れた静的ブログサイトの構築
- レスポンシブでアクセシブルな UI の実現
- ダークモード対応によるユーザー体験の向上
- Markdown ベースの効率的なコンテンツ管理

### Non-Goals
- CMS やダッシュボード機能（コンテンツはファイルベース）
- コメント機能やユーザー認証
- 検索機能（将来の拡張として検討）
- 多言語対応（初期スコープ外）

## Architecture

### Architecture Pattern & Boundary Map

**Selected Pattern**: Next.js 16 App Router with Static Site Generation (SSG)

React Server Components をベースとし、ビルド時に静的HTMLを生成する。インタラクティブ機能は Client Components として分離。

```mermaid
graph TB
    subgraph Build[Build Time - Turbopack]
        MD[Markdown Files]
        ContentLayer[Content Layer]
        RSC[React Server Components]
        SSG[Static Generation]
    end

    subgraph Output[Static Output]
        HTML[HTML Pages]
        CSS[CSS Bundle]
        JS[Client JS]
    end

    subgraph Client[Client Side]
        Theme[Theme Toggle - Client Component]
        Nav[Mobile Nav - Client Component]
    end

    MD --> ContentLayer
    ContentLayer --> RSC
    RSC --> SSG
    SSG --> HTML
    SSG --> CSS
    SSG --> JS
    HTML --> Theme
    HTML --> Nav
```

**Architecture Integration**:
- **Selected pattern**: App Router + SSG - React Server Components で最大限のサーバーレンダリング
- **Domain boundaries**: コンテンツ層（Markdown）、サーバー層（RSC）、クライアント層（Client Components）
- **New components rationale**: 各コンポーネントは単一責任を持ち、サーバー/クライアントで明確に分離

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Framework | Next.js 16 | SSG フレームワーク | App Router, Turbopack デフォルト |
| React | React 19.2 | UI ライブラリ | Server Components, View Transitions |
| Styling | Tailwind CSS 4.x | ユーティリティCSS | CSS変数ベースダークモード |
| Syntax Highlighting | Shiki | コードブロック表示 | rehype-pretty-code 経由 |
| Content | MDX + Contentlayer | 記事執筆・検証 | 型安全なコンテンツ管理 |
| Build | Turbopack | バンドラー | Next.js 16 デフォルト、10x 高速 |
| Hosting | Static CDN | デプロイ先 | Vercel, Cloudflare Pages 等 |

## System Flows

### 記事表示フロー

```mermaid
sequenceDiagram
    participant User
    participant CDN
    participant HTML
    participant Theme as Theme Script

    User->>CDN: ページリクエスト
    CDN->>User: 静的HTML配信
    HTML->>Theme: テーマ初期化
    Theme->>Theme: localStorage確認
    Theme->>Theme: システム設定確認
    Theme->>HTML: テーマ適用
```

### テーマ切替フロー

```mermaid
stateDiagram-v2
    [*] --> CheckStorage: ページ読み込み
    CheckStorage --> ApplyStored: 設定あり
    CheckStorage --> CheckSystem: 設定なし
    CheckSystem --> ApplySystem: システム設定適用
    ApplyStored --> Ready
    ApplySystem --> Ready
    Ready --> Toggle: ユーザー操作
    Toggle --> SaveStorage: 設定保存
    SaveStorage --> Ready
```

### カテゴリ/タグフィルタリング方式

**Filtering Approach**: ビルド時生成方式（Static Generation）

動的ルートを使用してビルド時に全ページを事前生成する。

```
src/app/
├── categories/
│   └── [category]/
│       └── page.tsx  → /categories/javascript, /categories/typescript, etc.
└── tags/
    └── [tag]/
        └── page.tsx  → /tags/react, /tags/nextjs, etc.
```

**Rationale**:
- SEO 最適化: 各カテゴリ/タグページが独立したURLを持ち、検索エンジンにインデックス可能
- パフォーマンス: 静的HTMLのためCDNキャッシュが効果的
- `generateStaticParams` で全パスをビルド時に生成

## Requirements Traceability

| Requirement | Summary | Components | Interfaces | Flows |
|-------------|---------|------------|------------|-------|
| 1.1 | 記事一覧を新着順で表示 | ArticleList, ArticleCard | ContentService | - |
| 1.2 | 記事詳細ページ遷移 | ArticleCard | - | 記事表示フロー |
| 1.3 | 記事カード表示 | ArticleCard | ArticleData | - |
| 1.4 | Markdown レンダリング | ArticlePage | ContentService | - |
| 1.5 | シンタックスハイライト | MDXComponents | ShikiConfig | - |
| 2.1 | レスポンシブレイアウト | RootLayout, ArticleList | - | - |
| 2.2 | モバイル単一カラム | ArticleList | - | - |
| 2.3 | デスクトップグリッド | ArticleList | - | - |
| 2.4 | タッチ対応UI | Global CSS | - | - |
| 3.1 | ヘッダーナビゲーション | Header | - | - |
| 3.2 | カテゴリフィルタ | CategoryPage | ContentService | - |
| 3.3 | タグフィルタ | TagPage | ContentService | - |
| 3.4 | フッター | Footer | - | - |
| 4.1 | ダーク/ライトモード | ThemeProvider | ThemeState | テーマ切替フロー |
| 4.2 | テーマ切替ボタン | ThemeToggle | ThemeState | テーマ切替フロー |
| 4.3 | テーマ設定永続化 | ThemeProvider | localStorage | テーマ切替フロー |
| 4.4 | システム設定検出 | ThemeProvider | prefers-color-scheme | テーマ切替フロー |
| 5.1 | SSG 静的生成 | Next.js Build | - | - |
| 5.2 | 画像遅延読み込み | next/image | - | - |
| 5.3 | キャッシュ戦略 | Build Config | - | - |
| 5.4 | Lighthouse 90+ | All Components | - | - |
| 6.1 | メタタグ設定 | Metadata API | MetadataProps | - |
| 6.2 | OG タグ | Metadata API | OGProps | - |
| 6.3 | 構造化データ | ArticlePage | JsonLd | - |
| 6.4 | サイトマップ | sitemap.ts | - | - |
| 6.5 | RSS フィード | route.ts (RSS) | - | - |
| 7.1 | セマンティックHTML | All Components | - | - |
| 7.2 | 画像 alt 属性 | next/image | - | - |
| 7.3 | キーボード操作 | All Interactive | - | - |
| 7.4 | 色コントラスト | Theme CSS | - | - |
| 7.5 | スキップリンク | RootLayout | - | - |

## Components and Interfaces

### Component Summary

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies | Contracts |
|-----------|--------------|--------|--------------|------------------|-----------|
| RootLayout | UI/Shell | ページ共通レイアウト | 2.1, 7.1, 7.5 | Header, Footer (P0) | - |
| Header | UI/Navigation | グローバルナビゲーション | 3.1 | ThemeToggle (P1) | - |
| Footer | UI/Navigation | フッター情報表示 | 3.4 | - | - |
| ThemeProvider | Logic/State | テーマ状態管理 (Client) | 4.1, 4.3, 4.4 | next-themes (P0) | State |
| ThemeToggle | UI/Interactive | テーマ切替ボタン (Client) | 4.2 | ThemeProvider (P0) | State |
| ArticleList | UI/Content | 記事一覧表示 (Server) | 1.1, 2.2, 2.3 | ArticleCard (P0), ContentService (P0) | Service |
| ArticleCard | UI/Content | 記事カード表示 (Server) | 1.2, 1.3, 7.2 | - | - |
| ArticlePage | UI/Content | 記事詳細ページ (Server) | 1.4, 6.3 | ContentService (P0), MDXComponents (P1) | Service |
| MDXComponents | UI/Content | MDX カスタムコンポーネント | 1.5 | Shiki (P0) | - |
| CategoryPage | UI/Navigation | カテゴリ別一覧 (Server) | 3.2 | ContentService (P0) | Service |
| TagPage | UI/Navigation | タグ別一覧 (Server) | 3.3 | ContentService (P0) | Service |

### Content Layer

#### ContentService

| Field | Detail |
|-------|--------|
| Intent | Contentlayer を介した記事データの取得・クエリ |
| Requirements | 1.1, 3.2, 3.3 |

**Responsibilities & Constraints**
- 記事コレクションの定義とスキーマ検証
- 記事の取得、フィルタリング、ソート
- カテゴリ・タグによる絞り込み

**Dependencies**
- External: Contentlayer — コンテンツ管理 (P0)
- External: MDX — Markdown 拡張 (P0)

**Contracts**: Service [x]

##### Service Interface
```typescript
// contentlayer.config.ts
import { defineDocumentType, makeSource } from 'contentlayer2/source-files';
import rehypePrettyCode from 'rehype-pretty-code';

export const Post = defineDocumentType(() => ({
  name: 'Post',
  filePathPattern: 'posts/**/*.mdx',
  contentType: 'mdx',
  fields: {
    title: { type: 'string', required: true },
    description: { type: 'string', required: true },
    pubDate: { type: 'date', required: true },
    updatedDate: { type: 'date', required: false },
    heroImage: { type: 'string', required: false },
    category: { type: 'string', required: true },
    tags: { type: 'list', of: { type: 'string' }, default: [] },
    draft: { type: 'boolean', default: false },
  },
  computedFields: {
    slug: {
      type: 'string',
      resolve: (post) => post._raw.flattenedPath.replace('posts/', ''),
    },
    url: {
      type: 'string',
      resolve: (post) => `/posts/${post._raw.flattenedPath.replace('posts/', '')}`,
    },
  },
}));

export default makeSource({
  contentDirPath: 'content',
  documentTypes: [Post],
  mdx: {
    rehypePlugins: [[rehypePrettyCode, { theme: 'github-dark' }]],
  },
});
```

```typescript
// src/lib/content.ts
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
    allPosts.filter((post) => post.category === category && !post.draft),

  getPostsByTag: (tag) =>
    allPosts.filter((post) => post.tags.includes(tag) && !post.draft),

  getAllCategories: () =>
    [...new Set(allPosts.filter((p) => !p.draft).map((post) => post.category))],

  getAllTags: () =>
    [...new Set(allPosts.filter((p) => !p.draft).flatMap((post) => post.tags))],
};
```

**Implementation Notes**
- Integration: Contentlayer で型安全なコンテンツ管理
- Validation: ビルド時にスキーマ検証
- Risks: Contentlayer のメンテナンス状況 → contentlayer2 フォークを使用

---

### Presentation Layer (Server Components)

#### RootLayout

| Field | Detail |
|-------|--------|
| Intent | 全ページ共通のレイアウト構造を提供 |
| Requirements | 2.1, 7.1, 7.5 |

**Responsibilities & Constraints**
- HTML 文書構造の定義
- ヘッダー・フッター・メインコンテンツの配置
- スキップリンクの提供
- ThemeProvider のラップ

**Dependencies**
- Inbound: 全ページコンポーネント — レイアウト適用 (P0)
- Outbound: Header, Footer, ThemeProvider — 共通UI (P0)

**Contracts**: -

```typescript
// src/app/layout.tsx
import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: {
    default: 'Tech Blog',
    template: '%s | Tech Blog',
  },
  description: 'モダンな技術ブログ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <a href="#main-content" className="skip-link">
            メインコンテンツへスキップ
          </a>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

---

#### ArticleCard

| Field | Detail |
|-------|--------|
| Intent | 記事のプレビューをカード形式で表示 (Server Component) |
| Requirements | 1.2, 1.3, 7.2 |

**Responsibilities & Constraints**
- タイトル、公開日、概要の表示
- サムネイル画像の表示（存在する場合）
- 記事詳細ページへのリンク

**Dependencies**
- Inbound: ArticleList — カードの繰り返し表示 (P0)

**Contracts**: -

```typescript
// src/components/ArticleCard.tsx
import Link from 'next/link';
import Image from 'next/image';
import type { Post } from 'contentlayer/generated';

interface ArticleCardProps {
  post: Post;
}

// Server Component - no 'use client'
export function ArticleCard({ post }: ArticleCardProps) {
  return (
    <article className="...">
      {post.heroImage && (
        <Image
          src={post.heroImage}
          alt={post.title}
          width={400}
          height={200}
          loading="lazy"
        />
      )}
      <Link href={post.url}>
        <h2>{post.title}</h2>
      </Link>
      <time dateTime={post.pubDate}>{formatDate(post.pubDate)}</time>
      <p>{post.description}</p>
    </article>
  );
}
```

---

### Interactive Layer (Client Components)

#### ThemeProvider

| Field | Detail |
|-------|--------|
| Intent | ダークモード/ライトモードの状態管理と永続化 |
| Requirements | 4.1, 4.3, 4.4 |

**Responsibilities & Constraints**
- テーマ状態の管理（light/dark/system）
- localStorage への設定永続化
- システムカラースキーム検出
- SSR フリッカー防止

**Dependencies**
- External: next-themes — テーマ管理ライブラリ (P0)

**Contracts**: State [x]

```typescript
// src/components/ThemeProvider.tsx
'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
```

**Implementation Notes**
- Integration: next-themes で SSR 対応のテーマ管理
- Validation: next-themes がフリッカー防止を自動処理
- Risks: なし - next-themes は Next.js との互換性が高い

---

#### ThemeToggle

| Field | Detail |
|-------|--------|
| Intent | テーマ切替ボタンの UI と操作 |
| Requirements | 4.2 |

**Responsibilities & Constraints**
- 現在のテーマ状態の視覚的表示
- クリックによるテーマ切替
- アクセシブルなボタン実装

**Dependencies**
- Outbound: next-themes useTheme — 状態更新 (P0)

**Contracts**: State [x]

```typescript
// src/components/ThemeToggle.tsx
'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9" />; // Placeholder to prevent layout shift
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label={theme === 'dark' ? 'ライトモードに切替' : 'ダークモードに切替'}
      className="..."
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
```

---

### SEO Layer

#### Metadata API

| Field | Detail |
|-------|--------|
| Intent | ページごとの SEO メタデータを管理 |
| Requirements | 6.1, 6.2, 6.3 |

**Responsibilities & Constraints**
- `<title>`, `<meta description>` の設定
- Open Graph タグの生成
- 記事ページの JSON-LD 構造化データ

**Dependencies**
- Inbound: 各ページコンポーネント — メタデータ提供 (P0)

**Contracts**: Service [x]

```typescript
// src/app/posts/[slug]/page.tsx
import type { Metadata } from 'next';
import { contentService } from '@/lib/content';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = contentService.getPostBySlug(slug);

  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.pubDate,
      modifiedTime: post.updatedDate,
      images: post.heroImage ? [post.heroImage] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  };
}

// JSON-LD for structured data
function generateJsonLd(post: Post) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.pubDate,
    dateModified: post.updatedDate || post.pubDate,
    image: post.heroImage,
    author: {
      '@type': 'Person',
      name: 'Author Name',
    },
  };
}
```

#### Sitemap & RSS

```typescript
// src/app/sitemap.ts
import type { MetadataRoute } from 'next';
import { contentService } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = contentService.getAllPosts();

  return [
    { url: 'https://example.com', lastModified: new Date() },
    ...posts.map((post) => ({
      url: `https://example.com${post.url}`,
      lastModified: new Date(post.updatedDate || post.pubDate),
    })),
  ];
}
```

```typescript
// src/app/feed.xml/route.ts
import RSS from 'rss';
import { contentService } from '@/lib/content';

export async function GET() {
  const feed = new RSS({
    title: 'Tech Blog',
    description: 'モダンな技術ブログ',
    site_url: 'https://example.com',
    feed_url: 'https://example.com/feed.xml',
  });

  const posts = contentService.getAllPosts();

  posts.forEach((post) => {
    feed.item({
      title: post.title,
      description: post.description,
      url: `https://example.com${post.url}`,
      date: post.pubDate,
    });
  });

  return new Response(feed.xml(), {
    headers: { 'Content-Type': 'application/xml' },
  });
}
```

## Data Models

### Domain Model

```mermaid
erDiagram
    Post {
        string slug PK
        string title
        string description
        date pubDate
        date updatedDate
        string heroImage
        string category
        boolean draft
    }

    Category {
        string name PK
    }

    Tag {
        string name PK
    }

    Post }o--|| Category : belongs_to
    Post }o--o{ Tag : has_many
```

**Entities**:
- **Post**: 記事のメインエンティティ
- **Category**: 記事のカテゴリ（1対多）
- **Tag**: 記事のタグ（多対多）

**Business Rules**:
- `draft: true` の記事は本番環境では非表示
- `pubDate` は必須、`updatedDate` は任意
- `slug` はファイルパスから自動生成

### Logical Data Model

**File-based Content**:
- 記事: `content/posts/{slug}.mdx`
- フロントマター: YAML 形式でメタデータ定義
- 本文: MDX 形式（Markdown + JSX）

**Frontmatter Schema**:
```yaml
---
title: string (required)
description: string (required)
pubDate: date (required)
updatedDate: date (optional)
heroImage: string (optional)
category: string (required)
tags: string[] (default: [])
draft: boolean (default: false)
---
```

## Error Handling

### Error Strategy
静的サイトのため、ランタイムエラーは最小限。主にビルド時エラーを処理。

### Error Categories and Responses
**Build Errors**:
- フロントマター検証エラー → Contentlayer エラーメッセージでファイル特定
- 不正な MDX → ビルドログで詳細表示

**Client Errors**:
- テーマ切替失敗 → next-themes がフォールバック処理
- 画像読み込み失敗 → next/image のフォールバック

### Monitoring
- ビルドログによるエラー検出
- Lighthouse CI でパフォーマンス監視

## Testing Strategy

### Unit Tests
- ContentService: フィルタリング、ソートロジック
- ThemeToggle: テーマ切替ロジック
- Metadata: メタタグ生成

### Integration Tests
- Contentlayer: スキーマ検証
- ビルド成功: 全ページ生成確認

### E2E Tests
- ホームページ表示
- 記事詳細ページ遷移
- テーマ切替動作
- レスポンシブレイアウト

### Performance Tests
- Lighthouse スコア測定
- Core Web Vitals 検証

## Optional Sections

### Security Considerations
- XSS: React の自動エスケープ
- CSP: Next.js の設定
- 外部リソース: next/image による最適化

### Performance & Scalability
- **Target**: Lighthouse 90+
- **Strategy**:
  - React Server Components でサーバーレンダリング最大化
  - Turbopack による高速ビルド
  - next/image による画像最適化（WebP、遅延読み込み）
  - CDN キャッシュ活用
