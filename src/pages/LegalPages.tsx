import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { getSiteUrl, SITE_CONFIG } from '../config/site';
import { AppLink } from '../lib/router';

function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="パンくずリスト" className="text-xs font-medium text-ink-mute">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <AppLink to="/" className="hover:text-accent hover:underline">
            ホーム
          </AppLink>
        </li>
        <li aria-hidden="true">/</li>
        <li className="font-bold text-ink-soft">{current}</li>
      </ol>
    </nav>
  );
}

export const PrivacyPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-[860px] px-4 pt-8 pb-6 sm:px-6">
      <Breadcrumb current="プライバシーポリシー" />

      <article className="mt-4 space-y-6 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <header className="border-b border-line-subtle pb-4">
          <h1 className="font-display text-2xl font-extrabold text-ink">
            プライバシーポリシー
          </h1>
          <p className="mt-1.5 text-xs text-ink-mute">
            最終更新日：2026年12月31日 · {SITE_CONFIG.siteName}
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            1. 計算入力データおよび体重記録の取り扱い
          </h2>
          <p>
            当サイト（{SITE_CONFIG.siteName}）において、愛犬・愛猫のプロフィール情報（名前、犬種・猫種、体重、目標体重、フード・おやつ設定、体重記録ログ等）は、利用者のブラウザ内の保存領域（localStorage）にのみ保存されます。これらの入力データが当サイトのサーバーへ送信・収集されることはありません。
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            2. 広告の配信について（Google AdSense）
          </h2>
          <p>
            当サイトでは、第三者配信の広告サービス（Google AdSense）を利用する場合があります。Google などの第三者配信事業者は、ユーザーの興味に応じた広告（パーソナライズ広告）を表示するために Cookie（DoubleClick Cookie 等）を使用することがあります。
          </p>
          <p>
            ユーザーは{' '}
            <a
              href="https://adssettings.google.com/authenticated"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-accent-deep underline"
            >
              Google 広告設定
            </a>{' '}
            にアクセスすることで、パーソナライズ広告を無効にできます。また、{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-accent-deep underline"
            >
              www.aboutads.info
            </a>{' '}
            にて第三者配信事業者がパーソナライズ広告の掲載に Cookie を使用しないよう設定することも可能です。
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            3. アフィリエイトプログラムについて
          </h2>
          {SITE_CONFIG.affiliate.enabled ? (
            <p>
              Amazonのアソシエイトとして、しっぽごはん計算機は適格販売により収入を得ています。また、楽天アフィリエイト、Yahoo!ショッピング（バリューコマース）、その他各種ASP（A8.net、もしもアフィリエイト、afb 等）のアフィリエイトプログラムに参加する場合があります。
            </p>
          ) : (
            <p>
              現在、当サイトでは外部ショップへのアフィリエイト購入リンクを掲載しておりません。将来的にアフィリエイトプログラム（Amazonアソシエイト、楽天アフィリエイト、Yahoo!ショッピング、各種ASP等）を利用する場合は、各商品リンク付近および本ページにて明示いたします。
            </p>
          )}
          <p>
            各プログラムにおいて、リンク経由での商品購入状況の確認のために Cookie が利用されることがありますが、これによって当サイト運営者が個人の氏名・住所等の個人情報を取得することはありません。
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            4. アクセス解析ツールについて
          </h2>
          <p>
            当サイトでは、サイトの利用状況の把握とサービス改善のため、Google Analytics 等のアクセス解析ツールを利用する場合があります。これらのツールはトラフィックデータの収集のために Cookie を使用することがありますが、データは匿名で収集されており、個人を特定するものではありません。Cookie を無効にすることで収集を拒否できます。
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            5. プライバシーポリシーの変更およびお問い合わせ
          </h2>
          <p>
            本ポリシーの内容は法令の改正や運営方針の変更に応じて適宜見直し・改定されることがあります。個人情報や本ポリシーに関するお問い合わせは、
            <AppLink to="/contact/" className="font-bold text-accent-deep underline">
              お問い合わせページ
            </AppLink>
            よりご連絡ください。
          </p>
        </section>
      </article>
    </main>
  );
};

export const DisclaimerPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-[860px] px-4 pt-8 pb-6 sm:px-6">
      <Breadcrumb current="免責事項・広告（PR）表記" />

      <article className="mt-4 space-y-6 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <header className="border-b border-line-subtle pb-4">
          <h1 className="font-display text-2xl font-extrabold text-ink">
            免責事項・広告（PR）表記
          </h1>
          <p className="mt-1.5 text-xs text-ink-mute">
            最終更新日：2026年12月31日 · {SITE_CONFIG.siteName}
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            1. 景品表示法に基づく広告（PR）表記および中立性について
          </h2>
          {SITE_CONFIG.affiliate.enabled ? (
            <p>
              当サイト内のドッグフード・キャットフード紹介リンク・ショップリンク（「Amazonで見る」「楽天市場で見る」「Yahoo!で見る」「公式サイト」等）およびディスプレイ広告枠には、アフィリエイト広告・広告配信（PR）が含まれます。
            </p>
          ) : (
            <p>
              現在、当サイトには外部ショップへのアフィリエイト購入リンクは掲載しておりません。今後アフィリエイト広告やディスプレイ広告を掲載する場合も、各リンク・広告枠付近に分かりやすく「PR」「スポンサーリンク」等と明示いたします。
            </p>
          )}
          <p>
            ただし、カロリー計算式・体重プラン・市販フード候補の抽出は、WSAVA / AAHA / OSU VMC の栄養基準および各メーカー公表の代謝エネルギー値に基づき、広告収益の有無に関わらず同じ計算式・基準で算出しています。
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            2. 獣医療行為ではない旨の免責事項
          </h2>
          <p>
            当サイトが提供するカロリー計算結果、給餌量、減量・増量ペース、および解説情報は一般的な栄養管理の目安であり、獣医師による診断・治療・医療上のアドバイスに代わるものではありません。
          </p>
          <p>
            持病（腎臓病、膵炎、糖尿病、尿路結石、アレルギー等）がある犬・猫、療法食を使用中のペット、妊娠・授乳中、急激な体重変化がある場合は、必ずかかりつけの獣医師にご相談のうえ食事内容を決定してください。特に猫の急激な絶食や無理な減量は肝リピドーシス（脂肪肝）のリスクがあるためご注意ください。
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            3. 掲載データ・外部リンク先の免責
          </h2>
          <p>
            掲載している市販ドッグフード・キャットフードの代謝エネルギーや犬種・猫種情報は2026年12月時点の調査に基づいていますが、メーカーによる商品リニューアルやレシピ改定により数値が変動することがあります。実際にご使用の際は、お手元のパッケージ記載値を優先してください。
          </p>
          <p>
            当サイトから外部リンク・バナー等によって移動された先のサイトで提供される情報、商品価格、在庫状況、サービス内容について、当サイトは一切の責任を負いません。
          </p>
        </section>
      </article>
    </main>
  );
};

export const AboutPage: React.FC = () => {
  const siteUrl = getSiteUrl() || '（独自ドメイン設定時に自動表示）';

  return (
    <main className="mx-auto max-w-[860px] px-4 pt-8 pb-6 sm:px-6">
      <Breadcrumb current="運営者情報" />

      <article className="mt-4 space-y-6 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <header className="border-b border-line-subtle pb-4">
          <h1 className="font-display text-2xl font-extrabold text-ink">
            運営者情報
          </h1>
        </header>

        <dl className="divide-y divide-line-subtle text-sm">
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr]">
            <dt className="font-bold text-ink-mute">サイト名</dt>
            <dd className="font-bold text-ink">{SITE_CONFIG.siteName}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr]">
            <dt className="font-bold text-ink-mute">運営者</dt>
            <dd className="font-bold text-ink">{SITE_CONFIG.operatorName}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr]">
            <dt className="font-bold text-ink-mute">サイトURL</dt>
            <dd className="break-all font-numeral text-ink-soft">{siteUrl}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr]">
            <dt className="font-bold text-ink-mute">サイトの目的</dt>
            <dd className="space-y-1.5 leading-[1.8] text-ink-soft">
              <p>
                愛犬・愛猫の体重やフードのカロリー、その日のおやつ量に合わせて「毎日迷わずはかれるごはん量（g）」を計算できるツールです。
              </p>
              <p>
                多頭飼いの切り替えやウェット併用、無理のない減量ペース確認まで、毎日の食事管理をシンプルに続けられることを目指しています。
              </p>
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr]">
            <dt className="font-bold text-ink-mute">データ確認方針</dt>
            <dd className="space-y-1.5 leading-[1.8] text-ink-soft">
              <p>
                カロリー計算は WSAVA・Ohio State University VMC・AAHA（2014）の公開栄養ガイドラインを参照しています。
              </p>
              <p>
                市販フードのカロリーは、各メーカー公式サイトの公表値を確認して掲載しています。
              </p>
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr]">
            <dt className="font-bold text-ink-mute">お問い合わせ</dt>
            <dd>
              <AppLink to="/contact/" className="font-bold text-accent-deep underline">
                お問い合わせページへ
              </AppLink>
            </dd>
          </div>
        </dl>

        <section className="rounded-2xl border border-amber-brand/25 bg-[#FFF9F0] p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <img
              src="/images/bisuke/bisuke-portrait.jpg"
              alt="看板犬のロングコートチワワ・ビスケ"
              width={120}
              height={120}
              loading="lazy"
              className="h-24 w-24 shrink-0 rounded-2xl border border-amber-brand/20 object-cover sm:h-28 sm:w-28"
            />
            <div className="min-w-0 flex-1 space-y-3">
              <h2 className="font-display text-base font-extrabold leading-snug text-ink sm:text-lg">
                看板犬「ビスケ」との毎日の計量から生まれました
              </h2>
              <dl className="grid grid-cols-1 gap-x-5 gap-y-2 rounded-xl border border-amber-brand/15 bg-white/85 p-3.5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-bold text-ink-mute">犬種・年齢</dt>
                  <dd className="mt-0.5 font-bold text-ink">ロングコートチワワ（4歳・去勢済み）</dd>
                </div>
                <div>
                  <dt className="font-bold text-ink-mute">普段の体重</dt>
                  <dd className="mt-0.5 font-bold text-ink">2.7〜3.0kg を行ったり来たり</dd>
                </div>
                <div>
                  <dt className="font-bold text-ink-mute">いつもの主食</dt>
                  <dd className="mt-0.5 font-bold text-ink">プロマネージ 成犬用 室内犬用（375kcal/100g）</dd>
                </div>
                <div>
                  <dt className="font-bold text-ink-mute">1日の食事量</dt>
                  <dd className="mt-0.5 font-bold text-ink">1日3回に分けて 合計45g（主食 約169kcal）</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-5 space-y-3.5 text-sm leading-[1.85] text-ink-soft">
            <p>
              毎日3回ごはんをあげるので、普段は透明カップで感覚を掴みながらすくい、
              <br className="hidden sm:block" />
              デジタルスケールに乗せたボウルへ注いで重さを確かめています。
            </p>
            <p>
              ただ、同じくらい入れたつもりでも、はかりで見ると{' '}
              <strong className="font-bold text-ink">18g・20g・21.6g・24g</strong>{' '}
              とブレます。
              <br className="hidden sm:block" />
              超小型犬にとって数グラムの差は大きいため、毎回スケールで確認するようにしています。
            </p>
            <p>
              もうひとつ手間だったのが、「おやつを多めにあげたい日、ごはんを何g減らせばいい？」という計算でした。
              <br className="hidden sm:block" />
              毎回電卓で逆算するのが面倒で、自分が毎日サッと使える道具として作り、個人で運用しています。
            </p>
          </div>

          <p className="mt-4 border-t border-amber-brand/15 pt-3 text-xs leading-[1.75] text-ink-mute">
            ※運営者は獣医師ではなく、犬と暮らすいち飼い主です。持病や体調の変化があるとき、療法食を使うときは、かかりつけの動物病院でご相談ください。
          </p>
        </section>

        <section className="space-y-3.5 border-t border-line-subtle pt-6 text-sm leading-[1.85] text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            制作の背景と運営方針
          </h2>
          <p>
            フード袋の給与量表は目安として便利ですが、実際にはもう一歩細かい調整がほしい場面が多くあります。
          </p>
          <ul className="list-disc space-y-1.5 rounded-2xl bg-surface-soft/70 py-3.5 pr-4 pl-8 text-xs leading-[1.8] text-ink sm:text-sm">
            <li>避妊・去勢手術後やシニア期の代謝に合わせたカロリー調整</li>
            <li>おやつを多めにあげた日に、主食を何g減らすかの引き算</li>
            <li>ドライフードとウェットフードを併用するときのグラム換算</li>
            <li>猫の肝リピドーシス（脂肪肝）などに配慮した無理のない減量ペース</li>
          </ul>
          <p>
            {SITE_CONFIG.siteName}では、こうした毎日の計算に加えて、最大10頭までの多頭飼い切り替え・体重グラフ記録・1ヶ月の食費目安までをひとつの画面で扱えるようにまとめています。
          </p>
          <p>
            入力したデータはすべてお使いのブラウザ内だけに保存され、外部サーバーには送信されません。
          </p>
        </section>

        <section className="space-y-3 border-t border-line-subtle pt-6 text-sm leading-[1.8] text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            計算根拠と主な一次情報出典
          </h2>
          <ul className="list-disc space-y-3 pl-5 text-xs sm:text-sm">
            <li>
              <a
                href="https://wsava.org/global-guidelines/global-nutrition-guidelines/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-accent-deep underline"
              >
                WSAVA Global Nutrition Guidelines（世界小動物獣医師会）
              </a>
              <p className="mt-0.5 text-xs leading-[1.75] text-ink-soft sm:text-sm">
                安静時エネルギー要求量（RER＝70×体重^0.75）、BCS評価、おやつ10%以内の栄養基準を参照。
              </p>
            </li>
            <li>
              <a
                href="https://vet.osu.edu/vmc/companion/our-services/nutrition-support-service/basic-calorie-calculator"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-accent-deep underline"
              >
                Ohio State University VMC（オハイオ州立大学獣医医療センター）
              </a>
              <p className="mt-0.5 text-xs leading-[1.75] text-ink-soft sm:text-sm">
                犬・猫のライフステージおよび避妊・去勢有無に応じた維持エネルギー係数（DER係数）を参照。
              </p>
            </li>
            <li>
              <a
                href="https://www.aaha.org/resources/2014-aaha-weight-management-guidelines-for-dogs-and-cats/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-accent-deep underline"
              >
                AAHA 2014 Weight Management Guidelines（米国動物病院協会）
              </a>
              <p className="mt-0.5 text-xs leading-[1.75] text-ink-soft sm:text-sm">
                原典の安全な減量速度は犬 週1〜2%・猫 週0.5〜2%。
                <br className="hidden sm:block" />
                当サイトでは猫の肝リピドーシス予防の安全マージンをとって週0.5〜1%を推奨目安に設定しています。
              </p>
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-line-subtle pt-6 text-sm leading-[1.85] text-ink-soft">
          <h2 className="font-display text-base font-extrabold text-ink">
            掲載データの確認・更新プロセス
          </h2>
          <p>
            掲載している市販ドッグフード（40商品）・キャットフード（16商品）の代謝エネルギー（kcal/100g）は、すべて各メーカー公式サイトの最新公表値を確認して登録しています。
          </p>
          <p>
            商品リニューアル等で数値が変わっている場合や、追加してほしいフードがある場合は、ご連絡いただければ確認のうえ順次更新しています。
          </p>
          <p>
            <AppLink to="/contact/" className="font-bold text-accent-deep underline">
              データ修正・フード追加のリクエスト窓口へ
            </AppLink>
          </p>
        </section>
      </article>
    </main>
  );
};

const INQUIRY_CATEGORIES = [
  '掲載フードの数値修正依頼',
  'フード追加リクエスト',
  '計算機・不具合のご報告',
  '広告・その他のお問い合わせ',
] as const;

const CONTACT_FAQS = [
  {
    q: '掲載されているフードのカロリーが袋の表示と違います。どうすればいいですか？',
    a: 'メーカーのリニューアル等により代謝エネルギー（kcal/100g）が変更されている場合があります。お急ぎの場合は計算機の「フードのカロリー（100gあたり）」欄にパッケージ記載値を入れてご使用ください。あわせて商品名・公式URL等を添えてご連絡いただければ、確認のうえ掲載データを順次更新いたします。',
  },
  {
    q: '追加してほしいドッグフード・キャットフードの条件はありますか？',
    a: 'メーカー公式サイト上で「代謝エネルギー（kcal/100g）」および対象ライフステージが公表されている総合栄養食（ドライ・ウェット・フレッシュ）や主要療法食であれば、リクエストを受け付けております。製品名とメーカー名をお知らせください。',
  },
  {
    q: '入力した愛犬・愛猫の体重や記録はどこに保存されていますか？削除や引き継ぎはできますか？',
    a: 'すべてのプロフィールおよび体重ログはお使いのブラウザ内（localStorage）にのみ保存され、当サイトのサーバーへ送信されることはありません。別端末への引き継ぎ機能はないため、新しい端末では再入力が必要です。データを消したい場合は、各プロフィールの削除ボタン、または最後の1頭を含む全消去はブラウザのサイトデータ削除で行えます。',
  },
];

export const ContactPage: React.FC = () => {
  const { contactFormUrl, contactEmail } = SITE_CONFIG;
  const [category, setCategory] = useState<(typeof INQUIRY_CATEGORIES)[number]>(
    INQUIRY_CATEGORIES[0]
  );
  const [targetName, setTargetName] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const composedSubject = `【${SITE_CONFIG.siteName}】${category}${
    targetName.trim() ? `：${targetName.trim()}` : ''
  }`;
  const composedBody = [
    `お問い合わせ種別：${category}`,
    `対象フード・機能名：${targetName.trim() || '（未記入）'}`,
    '',
    '内容：',
    message.trim() || '（ここにご連絡内容をご記入ください）',
  ].join('\n');

  const mailtoHref = contactEmail
    ? `mailto:${contactEmail}?subject=${encodeURIComponent(composedSubject)}&body=${encodeURIComponent(composedBody)}`
    : '';

  const handleCopyInquiry = () => {
    const fullText = `宛先：${contactEmail || '運営窓口'}\n件名：${composedSubject}\n\n${composedBody}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(fullText)
        .then(() => {
          setCopyFailed(false);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        })
        .catch(() => {
          setCopied(false);
          setCopyFailed(true);
        });
    } else {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  return (
    <main className="mx-auto max-w-[860px] px-4 pt-8 pb-6 sm:px-6">
      <Breadcrumb current="お問い合わせ" />

      <article className="mt-4 space-y-6 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <header className="border-b border-line-subtle pb-4">
          <h1 className="font-display text-2xl font-extrabold text-ink">
            お問い合わせ
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            掲載フードデータの修正連絡、追加してほしいドッグフード・キャットフードのリクエスト、計算機の不具合報告、運営・広告に関するご相談などを受け付けています。通常2〜3営業日以内を目安に内容を確認し、必要に応じて回答・データ更新を行っています。
          </p>
        </header>

        <section className="space-y-4">
          {contactFormUrl ? (
            <a
              href={contactFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-accent/25 hover:bg-accent-hover transition-colors"
            >
              お問い合わせフォームを開く
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}

          {contactEmail ? (
            <div className="rounded-2xl border border-line bg-surface-soft p-4">
              <p className="text-xs font-bold text-ink-mute">直接メールでのご連絡</p>
              <a
                href={`mailto:${contactEmail}`}
                className="mt-1 inline-flex items-center gap-2 font-numeral text-sm font-bold text-accent-deep hover:underline"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {contactEmail}
              </a>
            </div>
          ) : null}

          {import.meta.env.DEV && !contactFormUrl && !contactEmail && (
            <div className="rounded-2xl border border-amber-brand/30 bg-amber-soft p-4 text-xs leading-relaxed text-amber-brand">
              <strong className="font-bold">運営者設定メモ：</strong>
              公開前に環境変数 <code className="font-mono font-bold">VITE_CONTACT_FORM_URL</code>（Googleフォーム等）または{' '}
              <code className="font-mono font-bold">VITE_CONTACT_EMAIL</code> を設定すると、ここにお問い合わせ窓口のボタン／メールアドレスが表示されます。
            </div>
          )}
        </section>

        {/* メール下書き作成 */}
        <section className="space-y-4 rounded-2xl border border-line bg-[#FFFDFB] p-5">
          <div>
            <h2 className="font-display text-base font-extrabold text-ink">
              メールの下書きを作る
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-mute">
              下の項目を入れると、件名と本文をまとめてメールアプリで開いたり、Webメール用にコピーしたりできます（入力内容はサーバーに送信されません）。
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-bold text-ink-soft">
              <span>お問い合わせ種別</span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as (typeof INQUIRY_CATEGORIES)[number])
                }
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink focus:border-accent focus:outline-none"
              >
                {INQUIRY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-xs font-bold text-ink-soft">
              <span>対象フード名・ページ名（任意）</span>
              <input
                type="text"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                placeholder="例：ロイヤルカナン ミニ インドア アダルト"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink placeholder:text-ink-mute/60 focus:border-accent focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-bold text-ink-soft">
              ご連絡内容
            </label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="ご記入ください"
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink placeholder:text-ink-mute/60 focus:border-accent focus:outline-none"
            />
            <p className="text-xs text-ink-mute">
              メーカー公式URLやパッケージ記載のkcal/100g、不具合が出た端末・ブラウザを添えていただくと確認が早くなります。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {mailtoHref && (
              <a
                href={mailtoHref}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-accent px-5 py-2 text-xs font-bold text-white hover:bg-accent-hover transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                メールアプリで開く
              </a>
            )}
            <button
              type="button"
              onClick={handleCopyInquiry}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-bold text-ink hover:bg-surface-soft transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-mint-deep" aria-hidden="true" />
                  コピーしました
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  内容をコピー
                </>
              )}
            </button>
            {copyFailed && (
              <span className="text-xs text-amber-brand">
                自動コピーできませんでした。直接メールアプリから送信してください。
              </span>
            )}
          </div>
        </section>

        {/* お問い合わせ前のFAQ */}
        <section className="space-y-3 border-t border-line-subtle pt-5">
          <h2 className="font-display text-base font-extrabold text-ink">
            お問い合わせ前のよくある質問
          </h2>
          <dl className="divide-y divide-line-subtle">
            {CONTACT_FAQS.map((item) => (
              <div key={item.q} className="py-3.5 first:pt-1 last:pb-0">
                <dt className="text-sm font-bold text-ink">{item.q}</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-2xl bg-surface-soft p-5 text-xs leading-relaxed text-ink-soft">
          <h2 className="font-display text-sm font-extrabold text-ink">
            ご連絡にあたってのお願い
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>ペットの体調不良・アレルギー・投薬・治療方針に関する個別のご相談にはお答えできません。かかりつけの動物病院を受診してください。</li>
            <li>フード数値の修正をご連絡いただく際は、メーカー名・商品名・公式URL等を添えていただけますと確認がスムーズです。</li>
            <li>返信には数日お時間をいただく場合があります。また営業・勧誘目的のご連絡には回答を控えさせていただく場合がございます。</li>
          </ul>
        </section>
      </article>
    </main>
  );
};

export const NotFoundPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-[720px] px-4 py-16 text-center sm:px-6">
      <div className="rounded-3xl border border-line bg-surface p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <p className="font-numeral text-4xl font-extrabold text-accent">404</p>
        <h1 className="mt-2 font-display text-xl font-extrabold text-ink">
          お探しのページが見つかりませんでした
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          URLが変更されたか、ページが移動した可能性があります。
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <AppLink
            to="/"
            className="rounded-2xl bg-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-accent-hover transition-colors"
          >
            計算機トップへ戻る
          </AppLink>
          <AppLink
            to="/breeds/"
            className="rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
          >
            犬種別一覧
          </AppLink>
          <AppLink
            to="/foods/"
            className="rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
          >
            フード一覧
          </AppLink>
        </div>
      </div>
    </main>
  );
};
