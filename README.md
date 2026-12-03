# Reuse Luxe — Shopify テーマ（OS 2.0）

中古ブランド品・リユースEC向けのShopifyテーマです。ラグジュアリーリユースECでよく使われる構成（新着、値下げ、期間限定、価格帯特集、週間ランキング、ブランド/カテゴリ導線、店舗一覧、買取・取り寄せ導線）を、他サイトのコード・ロゴ・フォント・文言は使わずに独自に実装しています。

- 依存ライブラリなし（素のCSS/JS）
- Shopify Theme Check：エラー0件
- デザイン確認用の静的プレビュー：`preview/index.html`（ブラウザで直接開けます）

## アップロード

```bash
shopify theme push --unpublished
```

または、このリポジトリをzipにして「オンラインストア → テーマ → テーマを追加 → zipファイルをアップロード」から追加します（`preview/` と `README.md` は除外して構いません）。

## 初期設定

### 1. メニュー（ナビゲーション）
- **main-menu**：3階層まで作るとメガメニューになります
  - 例：`CATEGORY` → `バッグ` → `ハンドバッグ / ショルダーバッグ …`
  - 例：`BRAND` → `HERMES` …
- **footer**：フッターの列ごとにメニューを用意し、セクション設定で割り当てます
- 法務系メニュー（プライバシーポリシー、利用規約、特商法）はフッター設定の「Legal menu」に割り当てます

### 2. 商品メタフィールド（設定 → カスタムデータ → 商品）
| キー | 型 | 用途 |
|---|---|---|
| `custom.condition_rank` | 1行テキスト | 状態ランク（N,S,SA,A,AB,B,BC,C など）。カードのバッジと商品ページのランク表に使います |
| `custom.condition_note` | 複数行テキスト | 状態の補足（スレ・キズなど） |
| `custom.model` | 1行テキスト | モデル名 |
| `custom.model_number` | 1行テキスト | 型番 |
| `custom.material` | 1行テキスト | 素材 |
| `custom.color` | 1行テキスト | カラー |
| `custom.size` | 1行テキスト | サイズ |
| `custom.accessories` | 1行テキスト（リスト可） | 付属品 |
| `custom.serial_note` | 1行テキスト | シリアル・刻印 |
| `custom.price_changed_at` | 日付 | 値下げした日。「11/25の価格から¥X DOWN↓」の日付部分になります |
| `custom.price_drop_note` | 1行テキスト | 値下げ文言を手入力で上書きしたいとき用 |

**値下げ表示**：`compare_at_price`（割引前の価格）に旧価格を入れると、差額が自動で「DOWN↓」として表示されます。

ブランドは **商品の販売元（vendor）** に入れてください（ブランドグリッドや商品ページのブランドリンクに使います）。

### 3. コレクション
トップページの各セクションにコレクションを割り当てます。
- NEW ITEMS：新着（自動コレクション・作成日の新しい順）
- PRICE DOWN：`compare_at_price` が入っている商品、またはタグ `price-down`
- TIME LIMITED / GREAT VALUES：タグや価格条件で作る自動コレクション
- WEEKLY RANKING：タブごとにコレクションを指定（**手動並び替えの順番がそのまま順位になります**）

### 4. フィルター
「Search & Discovery」アプリで、ブランド（販売元）、商品タイプ、価格、在庫、`custom.condition_rank` のフィルターを有効にしてください。

### 5. ページ
- お気に入り：ページを作成してテンプレート `page.favorites` を選び、テーマ設定 → Favorites で指定します（ブラウザ保存のため会員登録不要）
- お問い合わせ / 店舗取り寄せ：テンプレート `page.contact` を使います。商品ページのボタンから `?item=商品ハンドル` 付きで遷移し、対象商品URLが自動で入ります

### 6. カード上のバッジ
- NEW：公開から指定日数以内（テーマ設定で変更できます）
- 任意のバッジ：商品タグに `badge:一点物` のように付けると表示されます

## ファイル構成
```
layout/theme.liquid
sections/  header, announcement-bar, footer, hero-slider, product-carousel, product-ranking,
           brand-grid, category-grid, intro-text, banner-grid, blog-posts, shop-list,
           reviews, features, product-recommendations, main-*
snippets/  product-card, price, icon, facets, toolbar, active-filters, breadcrumb, pagination ...
templates/ index / product / collection / search / cart / page(.contact/.favorites) / blog / article / customers/*
assets/    base.css, theme.js
```
