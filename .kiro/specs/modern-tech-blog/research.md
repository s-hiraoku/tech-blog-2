# Research & Design Decisions

---
**Purpose**: modern-tech-blog フィーチャーのディスカバリー結果と設計判断を記録
---

## Summary
- **Feature**: `modern-tech-blog`
- **Discovery Scope**: New Feature (グリーンフィールドプロジェクト)
- **Key Findings**:
  - Next.js 16 が技術ブログに最適なフレームワーク（Turbopack、React 19.2 対応）
  - Tailwind CSS v4 でCSS変数ベースのダークモード実装が推奨
  - Contentlayer2 によるタイプセーフなコンテンツ管理

## Research Log

### SSGフレームワーク選定
- **Context**: モダンな技術ブログに最適なSSGフレームワークの選定
- **Sources Consulted**:
  - [Next.js 16 公式ブログ](https://nextjs.org/blog/next-16)
  - [InfoQ - Next.js 16 Release](https://www.infoq.com/news/2025/12/nextjs-16-release/)
  - [LogRocket - Next.js 16 What's New](https://blog.logrocket.com/next-js-16-whats-new/)
- **Findings**:
  - Next.js 16: Turbopack がデフォルト（10x 高速）、React 19.2 統合
  - Cache Components による明示的なキャッシュ制御
  - proxy.ts による新しいネットワーク境界管理
  - React Compiler で自動メモ化
- **Implications**: Next.js 16 を採用し、App Router + SSG で構築

### Next.js 16 主要機能
- **Context**: Next.js 16 の新機能と技術ブログへの適用
- **Sources Consulted**:
  - [Next.js 16 公式ドキュメント](https://nextjs.org/blog/next-16)
  - [Appwrite - Everything New in Next.js 16](https://appwrite.io/blog/post/everything-new-in-nextjs16)
- **Findings**:
  - **Turbopack (Stable)**: デフォルトバンドラー、50% 以上の採用率
  - **Cache Components**: "use cache" ディレクティブで明示的キャッシュ
  - **React 19.2**: View Transitions、useEffectEvent、Activity
  - **React Compiler**: 自動メモ化で useMemo/useCallback 不要
  - **DevTools MCP**: AI支援デバッグ
- **Implications**: Turbopack の高速ビルドと React 19.2 の新機能を活用

### シンタックスハイライト
- **Context**: 技術ブログにおけるコードブロックの表示品質
- **Sources Consulted**:
  - [rehype-pretty-code](https://rehype-pretty-code.netlify.app/)
  - [Shiki](https://shiki.matsu.io/)
- **Findings**:
  - Shiki は VS Code と同じハイライトエンジン
  - rehype-pretty-code で MDX に統合可能
  - ダーク/ライト両テーマ対応
- **Implications**: rehype-pretty-code + Shiki で実装

### ダークモード実装
- **Context**: SSGサイトでのフリッカーなしダークモード実装
- **Sources Consulted**:
  - [Tailwind CSS Dark Mode Docs](https://tailwindcss.com/docs/dark-mode)
  - [next-themes](https://github.com/pacocoursey/next-themes)
- **Findings**:
  - next-themes が Next.js との互換性が最も高い
  - SSR フリッカー防止を自動処理
  - Tailwind CSS v4 の `@custom-variant` と組み合わせ可能
- **Implications**: next-themes + Tailwind CSS v4 で実装

### Content Layer
- **Context**: タイプセーフなブログ記事管理
- **Sources Consulted**:
  - [Contentlayer2](https://github.com/timlrx/contentlayer2)
  - [MDX](https://mdxjs.com/)
- **Findings**:
  - Contentlayer はオリジナルがメンテナンス停止
  - contentlayer2 フォークが活発にメンテナンス
  - TypeScript 型の自動生成
  - MDX 対応で JSX コンポーネント埋め込み可能
- **Implications**: contentlayer2 + MDX で記事管理

## Architecture Pattern Evaluation

| Option | Description | Strengths | Risks / Limitations | Notes |
|--------|-------------|-----------|---------------------|-------|
| Next.js 16 App Router | RSC + SSG | React エコシステム、Turbopack 高速ビルド | やや学習コスト高 | **採用** - ユーザー希望 |
| Astro Islands | 静的HTML + アイランド | ゼロJS、最高パフォーマンス | インタラクティブ機能限定 | 不採用 |
| Hugo | Go ベースの高速SSG | 最速のビルド | テンプレート言語の学習コスト | 不採用 |

## Design Decisions

### Decision: SSGフレームワークとして Next.js 16 を採用
- **Context**: モダンな技術ブログに最適なフレームワーク選定（ユーザー希望）
- **Alternatives Considered**:
  1. Astro — コンテンツ駆動、ゼロJS
  2. Hugo — 最速ビルド、Go テンプレート
  3. Next.js 16 — React エコシステム、Turbopack
- **Selected Approach**: Next.js 16 を採用
- **Rationale**:
  - ユーザーが Next.js を希望
  - Turbopack による 10x 高速な Fast Refresh
  - React Server Components でサーバーレンダリング最大化
  - React 19.2 の View Transitions 等の新機能
  - 豊富な React エコシステム
- **Trade-offs**: Astro より JS バンドルサイズ大だが、RSC で最小化可能
- **Follow-up**: Turbopack の安定性を確認

### Decision: コンテンツ管理に Contentlayer2 を採用
- **Context**: タイプセーフな MDX コンテンツ管理
- **Alternatives Considered**:
  1. next-mdx-remote — 動的MDX読み込み
  2. @next/mdx — Next.js 組み込み
  3. Contentlayer2 — 型生成付きコンテンツ管理
- **Selected Approach**: Contentlayer2
- **Rationale**:
  - TypeScript 型の自動生成
  - スキーマ検証でビルド時エラー検出
  - computed fields で slug/url 自動生成
- **Trade-offs**: 追加依存だが、型安全性のメリットが大きい
- **Follow-up**: contentlayer2 のアップデート追従

### Decision: テーマ管理に next-themes を採用
- **Context**: SSR 対応のダークモード実装
- **Alternatives Considered**:
  1. カスタム実装 — localStorage + useEffect
  2. next-themes — SSR 対応ライブラリ
- **Selected Approach**: next-themes
- **Rationale**:
  - SSR フリッカー防止を自動処理
  - Next.js との高い互換性
  - システム設定検出対応
- **Trade-offs**: なし
- **Follow-up**: なし

## Risks & Mitigations
- **Contentlayer2 のメンテナンス** — コミュニティフォークのため長期サポート不確定 → 代替として next-mdx-remote を検討可能
- **Next.js 16 の安定性** — 新バージョンのため未知の問題の可能性 → Turbopack は stable、主要機能は検証済み
- **ビルド時間** — 記事数増加に伴うビルド時間増加 → Turbopack の高速ビルドで軽減

## References
- [Next.js 16 公式ブログ](https://nextjs.org/blog/next-16) — 公式リリースノート
- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs/) — 公式ドキュメント
- [next-themes](https://github.com/pacocoursey/next-themes) — テーマ管理ライブラリ
- [Contentlayer2](https://github.com/timlrx/contentlayer2) — コンテンツ管理
- [rehype-pretty-code](https://rehype-pretty-code.netlify.app/) — シンタックスハイライト
