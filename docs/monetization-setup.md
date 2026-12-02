# 収益化・公開セットアップガイド（Google AdSense ＋ ペットフード アフィリエイト）

「しっぽごはん計算機（`https://shippogohan.com`）」を Cloudflare Pages で公開し、Google AdSense とペットフードのアフィリエイト収益化を始めるための手順書です。

---

## 1. Cloudflare Email Routing で `info@shippogohan.com` を有効化

サイトのコード上のお問い合わせ窓口は既定で **`info@shippogohan.com`** に設定済みです。まずはこの宛先に届いたメールを受け取れるよう、Cloudflare 側で無料転送を設定します。

1. Cloudflare ダッシュボードで **`shippogohan.com`** を開く。
2. 左メニュー **Email** → **Email Routing** → **Get started**。
3. **Destination addresses** に普段使っている受信メールアドレス（Gmail 等）を追加し、確認メールのリンクをクリックして認証する。
4. **Routing rules** でカスタムアドレス **`info@shippogohan.com`** を作成し、Action を **Send to an email**（上記で認証した宛先）に設定して保存する（DNS の MX/TXT レコード追加は Cloudflare が自動提案・反映してくれます）。

---

## 2. Cloudflare Pages での公開とカスタムドメイン接続

1. Cloudflare ダッシュボード → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. GitHub リポジトリ **`ogd328/wan-gohan-calculator`**（ブランチ `main`）を選択。
3. ビルド設定を入力：
   - **Framework preset**: `None`（または `Vite`）
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. **Environment variables**（Production）に少なくとも以下を設定して初回デプロイ：
   - `VITE_SITE_URL` = `https://shippogohan.com`
   - `VITE_CONTACT_EMAIL` = `info@shippogohan.com`
5. デプロイ後、Pages プロジェクトの **Custom domains** → **Set up a custom domain** から **`shippogohan.com`** を追加（Cloudflare 管理ドメインのため DNS・SSL が自動設定されます）。

### 環境変数の全項目一覧（`.env.example` 参照）

| 環境変数名 | 役割 | 例・補足 |
|---|---|---|
| `VITE_SITE_URL` | 公開URL（末尾スラッシュなし） | `https://shippogohan.com`（`canonical` と `sitemap.xml` に使用） |
| `VITE_OPERATOR_NAME` | 運営者名 | 既定：`しっぽごはん計算機 運営事務局` |
| `VITE_CONTACT_EMAIL` | お問い合わせメールアドレス | 既定：`info@shippogohan.com` |
| `VITE_CONTACT_FORM_URL` | お問い合わせフォームURL（任意） | Googleフォーム等を併用する場合に設定 |
| `VITE_ADSENSE_CLIENT_ID` | AdSense クライアントID | `ca-pub-xxxxxxxxxxxxxxxx` |
| `VITE_ADSENSE_PUB_ID` | AdSense パブリッシャーID | `pub-xxxxxxxxxxxxxxxx`（`ads.txt` 生成用） |
| `VITE_ADSENSE_SLOT_TOP` | ヒーロー直下の広告スロットID | AdSense管理画面で発行した数字 |
| `VITE_ADSENSE_SLOT_MID` | 計算機下部コンテンツの広告スロットID | 同上 |
| `VITE_ADSENSE_SLOT_SIDEBAR` | 結果パネル下（サイドバー）の広告スロットID | 同上 |
| `VITE_ADSENSE_SLOT_ARTICLE` | 犬種別・フード別・ガイド記事内の広告スロットID | 同上 |
| `VITE_AMAZON_TAG` | Amazonアソシエイト トラッキングID | `xxxx-22` |
| `VITE_RAKUTEN_ID` | 楽天アフィリエイトID | `hb.afl.rakuten.co.jp/hgc/〇〇/` のID部分 |
| `VITE_YAHOO_SID` | バリューコマース `sid` | Yahoo!ショッピング提携後に取得 |
| `VITE_YAHOO_PID` | バリューコマース `pid` | Yahoo!ショッピング提携後に取得 |
| `VITE_GA_ID` | Google Analytics 4 測定ID（任意） | `G-XXXXXXXXXX` |

---

## 3. Google Search Console への登録（SEO流入の基盤）

サイト公開後、検索エンジンに全64ページを早く認識させるため、以下を実施してください。

1. [Google Search Console](https://search.google.com/search-console) に **`shippogohan.com`**（ドメインプロパティ推奨）を追加（Cloudflare DNS で自動認証できます）。
2. 左メニュー「サイトマップ」から **`https://shippogohan.com/sitemap.xml`** を送信する。
3. 主要ページ（`/`、`/breeds/`、`/foods/`、`/guide/`）のインデックス登録状況を適宜確認する。

---

## 4. Google AdSense 審査申請と広告枠の有効化

### 審査前（申請フェーズ）
1. Google AdSense でサイト `https://shippogohan.com` を追加し、発行された **`ca-pub-xxxxxxxxxxxxxxxx`** を確認する。
2. Cloudflare Pages の環境変数に以下を設定して再デプロイする（スロットIDはまだ空のままで構いません）：
   - `VITE_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx`
   - `VITE_ADSENSE_PUB_ID=pub-xxxxxxxxxxxxxxxx`
3. デプロイ後、`https://shippogohan.com/ads.txt` にアクセスして `google.com, pub-xxxxxxxxxxxxxxxx, DIRECT, f08c47fec0942fa0` が表示されること、およびページの `<head>` に `adsbygoogle.js` スクリプトが出力されていることを確認する。
4. AdSense 画面で審査をリクエストする。

### 審査通過後（広告表示フェーズ）
1. AdSense の「広告」→「広告ユニットごと」からディスプレイ広告を4つ作成し、それぞれの `data-ad-slot` 番号を取得する。
2. `VITE_ADSENSE_SLOT_TOP` / `MID` / `SIDEBAR` / `ARTICLE` を Cloudflare Pages の環境変数に設定して再デプロイすると、各 `AdSlot` に自動で広告が表示されます。

---

## 5. ペットフード アフィリエイトの連携方法

### 5-1. 物販ECモール（全32商品へ一括反映）
各環境変数を設定して再デプロイするだけで、全32商品の「Amazonで見る」「楽天市場で見る」「Yahoo!で見る」ボタンが自動的にアフィリエイトリンク化されます。

- **Amazonアソシエイト**: 審査通過後、`VITE_AMAZON_TAG` にトラッキングIDを設定
- **楽天アフィリエイト**: `VITE_RAKUTEN_ID` にアフィリエイトIDを設定
- **Yahoo!ショッピング（バリューコマース経由）**: 提携後に `VITE_YAHOO_SID` と `VITE_YAHOO_PID` を設定

### 5-2. 高単価ASP案件（カナガン等の公式定期便）の差し込み
A8.net / もしもアフィリエイト / afb などの ASP でドッグフード公式通販案件（定期初回など単価が高い案件）と提携できたら、[src/config/site.ts](file:///mnt/e/work/wan-gohan-calculator/src/config/site.ts) の `CUSTOM_FOOD_AFFILIATE_LINKS` に `food.id` をキーとして登録します。

```ts
export const CUSTOM_FOOD_AFFILIATE_LINKS: Record<string, CustomAffiliateLink> = {
  'food-22': {
    label: '公式サイト（定期コース）を見る',
    url: 'https://px.a8.net/...', // 提携リンクに置き換え
    badge: '公式',
  },
};
```

登録した商品は、Amazon・楽天・Yahoo!のボタンの先頭に目立つ「公式」バッジ付きボタンとして自動追加されます。

---

## 6. 運用上のルール・コンプライアンス

- **景品表示法（ステマ規制）**: `AffiliateLinks` コンポーネントおよびフッター・免責事項ページにて「PR」「広告」表記を行っています。独自に文言を消さないでください。
- **計算の中立性**: 特定のフードを優先推薦して計算結果や候補抽出順を歪めない設計としています。信頼性を保つため、メーカー公式の代謝エネルギー値を基準に中立な比較を維持してください。
- **Amazonアソシエイトの注意**: Amazonアソシエイトは申請後180日以内に3件の適格販売を達成すると本審査が行われます。まずは楽天やASPとあわせて早期に導線を貼っておくのがおすすめです。
