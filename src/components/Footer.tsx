import React from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getNamedBreeds } from '../data/breeds';
import { getNamedCatBreeds } from '../data/catBreeds';
import { CAT_FOODS } from '../data/catFoods';
import { FOODS } from '../data/foods';
import { AppLink } from '../lib/router';

export const Footer: React.FC = () => {
  const dogBreedCount = getNamedBreeds().length;
  const catBreedCount = getNamedCatBreeds().length;

  return (
    <footer className="mt-16 border-t border-line bg-surface/85 py-10 text-xs leading-relaxed text-ink-mute">
      <div className="mx-auto max-w-[1160px] space-y-6 px-4 sm:px-6">
        {/* サイトマップ & ポリシーリンク */}
        <div className="grid grid-cols-1 gap-6 border-b border-line-subtle pb-6 sm:grid-cols-3 no-print">
          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              計算する
            </p>
            <ul className="mt-2.5 space-y-2 font-medium text-ink-soft">
              <li>
                <AppLink to="/" className="hover:text-accent-deep hover:underline">
                  犬のごはん計算機
                </AppLink>
              </li>
              <li>
                <AppLink to="/cat/" className="hover:text-accent-deep hover:underline">
                  猫のごはん計算機
                </AppLink>
              </li>
              <li>
                <AppLink to="/guide/" className="hover:text-accent-deep hover:underline">
                  計算方法ガイド
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              調べる
            </p>
            <ul className="mt-2.5 space-y-2 font-medium text-ink-soft">
              <li>
                <AppLink to="/breeds/" className="hover:text-accent-deep hover:underline">
                  犬種別・早見表
                </AppLink>
              </li>
              <li>
                <AppLink to="/cat/breeds/" className="hover:text-accent-deep hover:underline">
                  猫種別・早見表
                </AppLink>
              </li>
              <li>
                <AppLink to="/foods/" className="hover:text-accent-deep hover:underline">
                  ドッグフード一覧
                </AppLink>
              </li>
              <li>
                <AppLink to="/cat/foods/" className="hover:text-accent-deep hover:underline">
                  キャットフード一覧
                </AppLink>
              </li>
              <li>
                <AppLink to="/columns/" className="hover:text-accent-deep hover:underline">
                  コラム一覧
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              サイトについて
            </p>
            <ul className="mt-2.5 space-y-2 font-medium text-ink-soft">
              <li>
                <AppLink to="/about/" className="hover:text-accent-deep hover:underline">
                  運営者情報
                </AppLink>
              </li>
              <li>
                <AppLink to="/contact/" className="hover:text-accent-deep hover:underline">
                  お問い合わせ
                </AppLink>
              </li>
              <li>
                <AppLink to="/privacy/" className="hover:text-accent-deep hover:underline">
                  プライバシーポリシー
                </AppLink>
              </li>
              <li>
                <AppLink to="/disclaimer/" className="hover:text-accent-deep hover:underline">
                  免責事項
                </AppLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-3xl space-y-2 text-xs leading-[1.8] text-ink-soft">
          <p>
            <strong className="font-bold text-ink">ご注意：</strong>
            計算結果は家庭向けの一般的な目安です。持病のある子や妊娠・授乳中、成長期の子はかかりつけの獣医師にご相談ください。猫の急な減量・絶食は肝リピドーシスの危険があるためご注意ください。
          </p>
          <p>
            計算式は WSAVA・Ohio State University VMC・AAHA（2014）の公開栄養ガイドライン、フードのカロリー数値は各メーカー公式公表値を参照しています。商品改定で数値が変わる場合があるため、パッケージ記載値を優先してください。
          </p>
          <p>
            入力したプロフィールと体重記録はお使いのブラウザ内（localStorage）にのみ保存され、外部サーバーへ送信されません。
            {SITE_CONFIG.affiliate.enabled && (
              <>
                {' '}
                一部ショップリンクには広告（PR）が含まれます。Amazonのアソシエイトとして、しっぽごはん計算機は適格販売により収入を得ています。
              </>
            )}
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
