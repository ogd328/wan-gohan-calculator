import React from 'react';
import { ChevronDown } from 'lucide-react';
import { getNamedBreeds } from '../data/breeds';
import { FOODS } from '../data/foods';
import { AppLink } from '../lib/router';

export const Footer: React.FC = () => {
  const breedCount = getNamedBreeds().length;

  return (
    <footer className="mt-16 border-t border-line bg-surface/85 py-10 text-xs leading-relaxed text-ink-mute">
      <div className="mx-auto max-w-[1160px] space-y-6 px-4 sm:px-6">
        {/* サイトマップ & ポリシーリンク */}
        <div className="grid grid-cols-1 gap-6 border-b border-line-subtle pb-6 sm:grid-cols-2 lg:grid-cols-3 no-print">
          <div>
            <p className="font-display text-xs font-extrabold text-ink">
              コンテンツ
            </p>
            <ul className="mt-2.5 space-y-1.5 font-medium text-ink-soft">
              <li>
                <AppLink to="/" className="hover:text-accent hover:underline">
                  しっぽごはん計算機（トップ）
                </AppLink>
              </li>
              <li>
                <AppLink to="/breeds/" className="hover:text-accent hover:underline">
                  犬種別ごはん量・適正カロリー早見表（{breedCount}犬種）
                </AppLink>
              </li>
              <li>
                <AppLink to="/foods/" className="hover:text-accent hover:underline">
                  市販ドッグフード比較一覧（{FOODS.length}商品）
                </AppLink>
              </li>
              <li>
                <AppLink to="/guide/" className="hover:text-accent hover:underline">
                  カロリー計算・フード切り替えガイド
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

          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-display text-xs font-extrabold text-ink">
              広告掲載と計算の中立性について
            </p>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-mute">
              当サイトはGoogle AdSenseおよび各種アフィリエイトプログラム（Amazon・楽天市場・Yahoo!ショッピング等）の広告（PR）を利用しています。ただし、カロリー計算結果およびおすすめフード候補の抽出ロジックは広告の有無に関わらず中立に算出しています。
            </p>
          </div>
        </div>

        <div className="max-w-3xl space-y-2">
          <p>
            <strong className="font-bold text-ink-soft">ご注意：</strong>
            本サイトの計算は一般的な目安です。持病のある犬、妊娠・授乳中の犬、成長期の子犬は、かかりつけの獣医師に相談してください。
          </p>
          <p>
            フードのカロリーは各メーカーの公表値をもとにした目安です。商品の改定などで数値が変わることがあるため、必ずお手持ちのパッケージ記載の「代謝エネルギー」をご確認ください。
          </p>
          <p>
            愛犬のプロフィールと体重の記録は、このブラウザ内（localStorage）にのみ保存されます。外部への送信は行いません。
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
              減量ペース 週1〜2%：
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
              フードのカロリー：各メーカー公式商品ページの「代謝エネルギー」表示（2026年11月確認）
            </li>
            <li>
              犬種の体重目安：
              <a
                href="https://pawlov.jp/tools/breed-size-compare/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink-soft underline underline-offset-4 hover:text-accent-deep"
              >
                Pawlov 犬種比較表
              </a>
              （アニコム損保・JKC情報）／日本語版Wikipedia
            </li>
          </ul>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-4 text-[11px] text-ink-mute">
          <span className="font-numeral tabular-nums">
            データ確認 2026年11月 · フード{FOODS.length}商品 · 犬種{breedCount}種＋ミックス対応
          </span>
          <span className="font-display text-xs font-extrabold text-ink-soft">
            しっぽごはん<span className="text-accent">計算機</span>
          </span>
        </div>
      </div>
    </footer>
  );
};
