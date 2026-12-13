# kamishibai

表示名は「ぱそこん紙芝居」です。コンピュータの仕組みを、一コマずつ動かしながら学ぶ静的サイトです。

公開先は [https://toku1.tech/](https://toku1.tech/) です。フォントは `@fontsource` で同梱します。アクセス計測は、本番ブランチ `main` のビルドだけ Google アナリティクス 4 を読みます。

## ローカルで見る

Node.js 20 以上が必要です。

```bash
npm ci
npm run dev
```

ブラウザで http://localhost:4321/ を開きます。

本番と同じファイルを確認するときは、次です。

```bash
npm ci
npm run build
npm run preview
```

ビルド結果は `dist/` に出ます。

## アニメーションを追加する

フォルダを1つ足すと、一覧に載ります。

1. `src/animations/<slug>/meta.ts` を作る
2. `src/animations/<slug>/Animation.tsx` を作る（default export）
3. カードの図が要るときは `src/components/thumbs/<slug>.astro` を作る

`<slug>` は英小文字・数字・ハイフンだけにして、`meta.slug` とフォルダ名を同じにします。ページの URL は `/a/<slug>/` です。

`category` は次のいずれかです。

- アルゴリズム
- データ構造
- ネットワーク
- セキュリティ
- OS
- データベース
- コンピュータアーキテクチャ
- AI・機械学習

検索、分類、タグ、並び順はヘッダーの検索ボタンから開きます。条件が付いているときは、パネルを閉じていても一覧の上に残ります。`tags` はカードと検索に出る言葉です。日本語でも技術用語でも構いません。`keywords` は検索だけに使う言い換えで、画面には出しません。解説一覧はタイトル、概要、分類、タグ、キーワードを、大文字小文字・全角半角・ひらがなカタカナを区別せずに絞り込みます。

```ts
import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "my-topic",
  title: "作品のタイトル",
  description: "学習ページの概要",
  category: "アルゴリズム",
  tags: ["ソート", "配列"],
  keywords: ["並び替え"],
  date: "2026-12-06",
} satisfies AnimationMeta;
```

学習ページの操作（最初に戻る、前のコマ、次のコマ、自動再生、再生速度、スライダー、← → キー）は `useStepper` と `Stepper` にまとまっています。新しい作品でも、これを使うと操作が揃います。ページの末尾には、タグを共有する解説への「関連する解説」を出します。

```tsx
import { useCallback } from "react";
import { Stepper } from "../../components/Stepper";
import { useStepper } from "../../components/useStepper";

const STEPS = [
  { title: "はじまり", body: "最初に起きること。" },
  { title: "つぎ", body: "その次に起きること。" },
];

export default function Animation() {
  const getAutoplayMs = useCallback(() => 8000, []);
  const player = useStepper(STEPS.length, { getAutoplayMs });
  const current = STEPS[player.step];
  if (!current) return null;

  return (
    <div>
      <h2>{current.title}</h2>
      <p>{current.body}</p>
      <Stepper
        step={player.step}
        count={player.count}
        titles={STEPS.map((step) => step.title)}
        auto={player.auto}
        speed={1}
        onPrev={player.goPrev}
        onNext={player.goNext}
        onReset={player.reset}
        onAuto={player.setAuto}
        onSelect={player.setStep}
        onSpeed={() => undefined}
      />
    </div>
  );
}
```

再生速度で待ち時間を変えるときは、`getAutoplayMs` の戻り値を速度で割ります。図や表が長いときはファイルを分けて構いません。入口は `Animation.tsx` のままです。

## Cloudflare Pages

Git 連携で、次の設定にします。

| 項目 | 値 |
| --- | --- |
| フレームワークプリセット | Astro |
| ビルドコマンド | `npm run build` |
| ビルド出力ディレクトリ | `dist` |
| 本番ブランチ | `main` |
| Node.js | 20（`.node-version` と `.nvmrc`） |
| ルートディレクトリ | リポジトリ直下 |
| カスタムドメイン | `toku1.tech` |

Node.js の版は `.node-version` と `.nvmrc` で 20 に固定しています。Pages のダッシュボード環境変数には依存しません。

### Google アナリティクス

測定 ID は `src/lib/ga.ts` の `GA_MEASUREMENT_ID`（`G-LFGHLVCLPP`）です。公開してよい値です。`PUBLIC_GA_MEASUREMENT_ID` をビルド時に置くと、その値で上書きします。

タグを出すのは次のどちらかのときだけです。

- Cloudflare Pages が付ける `CF_PAGES_BRANCH` が `main`（本番）
- `PUBLIC_GA_MEASUREMENT_ID` を明示したビルド

プレビューブランチと手元の `npm run build` では出しません。出すビルドは `gtag.js` を読み、各ページで `page_view` を送ります。

カスタムイベントは `gtag('event', 名前, パラメータ)` です。

| イベント | パラメータ | いつ |
| --- | --- | --- |
| `like_click` | `slug`, `like_action`（`like` または `unlike`） | いいね、または取り消しが成功したとき |
| `step_next` | `slug` | そのページのセッションで最初の「次のコマ」 |
| `step_prev` | `slug` | そのページのセッションで最初の「前のコマ」 |
| `autoplay_start` | `slug` | そのページのセッションで最初の自動再生 |
| `catalog_search` | `query_length`, `category`, `tags` | 検索や絞り込みの操作から約 0.7 秒後。`tags` はカンマ区切り。クエリ本文は送りません |

### いいね

いいね数は Cloudflare D1 `kamishibai-likes`（バインディング `LIKES_DB`）に保存します。定義は `migrations/0001_likes.sql`、ローカルのバインディングは `wrangler.toml` です。`GET /api/likes` が一覧、`POST` と `DELETE` の `/api/likes/:slug` が加算と取り消しです。投票者は IP と User-Agent とソルトの SHA-256 だけで、生の IP は保存しません。
