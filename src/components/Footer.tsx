import React from 'react';
import { ChevronDown } from 'lucide-react';
import { BREEDS } from '../data/breeds';
import { FOODS } from '../data/foods';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-line bg-surface/80 py-10 text-xs leading-relaxed text-ink-mute">
      <div className="mx-auto max-w-[1160px] space-y-3 px-4 sm:px-6">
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
            データ確認 2026年11月 · フード{FOODS.length}商品 · 犬種{BREEDS.length - 1}種＋ミックス対応
          </span>
          <span className="font-display text-xs font-extrabold text-ink-soft">
            わんごはん<span className="text-accent">計算機</span>
          </span>
        </div>
      </div>
    </footer>
  );
};
