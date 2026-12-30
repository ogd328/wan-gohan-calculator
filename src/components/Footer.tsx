import React from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getNamedBreeds } from '../data/breeds';
import { getNamedCatBreeds } from '../data/catBreeds';
import { CAT_FOODS } from '../data/catFoods';
import { COLUMNS } from '../data/columns';
import { FOODS } from '../data/foods';
import { AppLink } from '../lib/router';

export const Footer: React.FC = () => {
  const dogBreedCount = getNamedBreeds().length;
  const catBreedCount = getNamedCatBreeds().length;

  return (
    <footer className="mt-16 border-t border-line bg-surface/85 py-10 text-xs leading-relaxed text-ink-mute">
      <div className="mx-auto max-w-[1160px] space-y-6 px-4 sm:px-6">
        {/* サイトマップ & ポリシーリンク */}
        <div className="grid grid-cols-1 gap-6 border-b border-line-subtle pb-6 sm:grid-cols-2 lg:grid-cols-4 no-print">
          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              犬のごはん計算
            </p>
            <ul className="mt-2.5 space-y-1.5 font-medium text-ink-soft">
              <li>
                <AppLink to="/" className="hover:text-accent hover:underline">
                  犬のごはん計算機（トップ）
                </AppLink>
              </li>
              <li>
                <AppLink to="/breeds/" className="hover:text-accent hover:underline">
                  犬種別ごはん量早見表（{dogBreedCount}犬種）
                </AppLink>
              </li>
              <li>
                <AppLink to="/foods/" className="hover:text-accent hover:underline">
                  市販ドッグフード比較（{FOODS.length}商品）
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              猫のごはん計算
            </p>
            <ul className="mt-2.5 space-y-1.5 font-medium text-ink-soft">
              <li>
                <AppLink to="/cat/" className="hover:text-accent hover:underline">
                  猫のごはん計算機
                </AppLink>
              </li>
              <li>
                <AppLink to="/cat/breeds/" className="hover:text-accent hover:underline">
                  猫種別ごはん量早見表（{catBreedCount}猫種）
                </AppLink>
              </li>
              <li>
                <AppLink to="/cat/foods/" className="hover:text-accent hover:underline">
                  市販キャットフード比較（{CAT_FOODS.length}商品）
                </AppLink>
              </li>
              <li>
                <AppLink to="/guide/" className="hover:text-accent hover:underline">
                  カロリー計算・フード切り替えガイド
                </AppLink>
              </li>
              <li>
                <AppLink to="/columns/" className="hover:text-accent hover:underline">
                  ごはん・ダイエット解説コラム（{COLUMNS.length}記事）
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              サイトについて・規約
            </p>
            <ul className="mt-2.5 space-y-1.5 font-medium text-ink-soft">
              <li>
                <AppLink to="/privacy/" className="hover:text-accent hover:underline">
                  プライバシーポリシー
                </AppLink>
              </li>
              <li>
                <AppLink to="/disclaimer/" className="hover:text-accent hover:underline">
                  免責事項・広告（PR）表記
                </AppLink>
              </li>
              <li>
                <AppLink to="/about/" className="hover:text-accent hover:underline">
                  運営者情報
                </AppLink>
              </li>
              <li>
                <AppLink to="/contact/" className="hover:text-accent hover:underline">
                  お問い合わせ
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              {SITE_CONFIG.affiliate.enabled
                ? '広告掲載と計算の中立性について'
                : '計算の中立性について'}
            </p>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-mute">
              {SITE_CONFIG.affiliate.enabled
                ? '当サイトはGoogle AdSenseおよび各種アフィリエイトプログラム（Amazon・楽天市場・Yahoo!ショッピング・ASP）の広告（PR）を利用しています。ただし、カロリー計算結果およびおすすめフード候補の抽出ロジックは広告の有無に関わらず中立に算出しています。Amazonのアソシエイトとして、しっぽごはん計算機は適格販売により収入を得ています。'
                : 'カロリー計算結果および市販フードの掲載・比較ロジックは、特定のメーカーに偏らず、WSAVA・AAHA等の公開栄養基準および各メーカー公表値に基づき中立に算出しています。'}
            </p>
          </div>
        </div>

        <div className="max-w-3xl space-y-2">
          <p>
            <strong className="font-bold text-ink-soft">ご注意：</strong>
            本サイトの計算は一般的な目安です。持病のある犬・猫、妊娠・授乳中、成長期の子犬・子猫は、かかりつけの獣医師に相談してください。特に猫の急激な減量や絶食は肝リピドーシスの危険があるためご注意ください。
          </p>
          <p>
            フードのカロリーは各メーカーの公表値をもとにした目安です。商品の改定などで数値が変わることがあるため、必ずお手持ちのパッケージ記載の「代謝エネルギー」をご確認ください。
          </p>
          <p>
            愛犬・愛猫のプロフィールと体重の記録は、このブラウザ内（localStorage）にのみ保存されます。外部への送信は行いません。
          </p>
        </div>

        <details className="group pt-1">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 font-bold text-ink-soft hover:text-accent-deep">
            <span>データの出典・根拠を見る</span>
            <ChevronDown
              className="h-3.5 w-3.5 transition-transform duration-150 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5">
            <li>
              エネルギー計算：RER＝70×体重(kg)^0.75、維持係数は{' '}
              <a
                href="https://vmc.vet.osu.edu/services/companion-animal-nutrition-support-service"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink-soft underline underline-offset-4 hover:text-accent-deep"
              >
                Ohio State University Veterinary Medical Center
              </a>{' '}
              および{' '}
              <a
                href="https://wsava.org/global-guidelines/global-nutrition-guidelines/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink-soft underline underline-offset-4 hover:text-accent-deep"
              >
                WSAVA Global Nutrition Guidelines
              </a>{' '}
              の代表値
            </li>
            <li>
              おやつは1日の10%以内：
              <a
                href="https://wsava.org/global-guidelines/global-nutrition-guidelines/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink-soft underline underline-offset-4 hover:text-accent-deep"
              >
                WSAVA Global Nutrition Guidelines
              </a>
            </li>
            <li>
              減量ペース（AAHA 2014原典は犬 週1〜2%／猫 週0.5〜2%。当サイトでは猫は肝リピドーシス予防のため週0.5〜1%を推奨目安に設定）：
              <a
                href="https://jaaha.kglmeridian.com/view/journals/aaha/50/1/article-p1.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink-soft underline underline-offset-4 hover:text-accent-deep"
              >
                AAHA 2014 Weight Management Guidelines
              </a>
            </li>
            <li>
              フードのカロリー：各メーカー公式商品ページの「代謝エネルギー」表示（2026年11〜12月確認）
            </li>
            <li>
              犬種・猫種の体重目安：
              <a
                href="https://pawlov.jp/tools/breed-size-compare/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink-soft underline underline-offset-4 hover:text-accent-deep"
              >
                Pawlov 犬種比較表
              </a>
              （アニコム損保・JKC情報）／各種猫種標準・日本語版Wikipedia
            </li>
          </ul>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-4 text-[11px] text-ink-mute">
          <span className="font-numeral tabular-nums">
            データ確認 2026年12月 · 犬フード{FOODS.length}商品 · 猫フード{CAT_FOODS.length}商品 · 犬種{dogBreedCount}種＋猫種{catBreedCount}種
          </span>
          <span className="font-display text-xs font-extrabold text-ink-soft">
            しっぽごはん<span className="text-accent">計算機</span>
          </span>
        </div>
      </div>
    </footer>
  );
};
