import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { ColumnDiagram, ColumnEditorialBox } from '../components/ColumnVisuals';
import { COLUMNS, columnBySlug, type ColumnBlock } from '../data/columns';
import { AppLink } from '../lib/router';

interface ColumnDetailPageProps {
  slug: string;
}

const renderBold = (text: string): React.ReactNode[] =>
  text.split('**').map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={idx} className="font-bold text-ink">
        {part}
      </strong>
    ) : (
      part
    )
  );

const renderBlock = (block: ColumnBlock, idx: number): React.ReactNode => {
  if (block.type === 'p') return <p key={idx}>{renderBold(block.text)}</p>;
  const items = block.items.map((item) => <li key={item}>{renderBold(item)}</li>);
  return block.type === 'ol' ? (
    <ol key={idx} start={block.start} className="list-decimal space-y-2 pl-5">
      {items}
    </ol>
  ) : (
    <ul key={idx} className="list-disc space-y-2 pl-5">
      {items}
    </ul>
  );
};

export const ColumnDetailPage: React.FC<ColumnDetailPageProps> = ({ slug }) => {
  const article = columnBySlug(slug);
  if (!article) return null;

  const currentIdx = COLUMNS.findIndex((c) => c.slug === article.slug);
  const candidates = COLUMNS.filter((c) => c.slug !== article.slug);
  const rotated =
    currentIdx >= 0
      ? [
          ...candidates.slice(currentIdx % candidates.length),
          ...candidates.slice(0, currentIdx % candidates.length),
        ]
      : candidates;
  const relatedColumns = rotated
    .map((c, order) => {
      let score = 0;
      if (c.category === article.category) score += 2;
      if (c.targetSpecies === article.targetSpecies) score += 2;
      else if (c.targetSpecies === 'both' || article.targetSpecies === 'both') score += 1;
      return { c, score, order };
    })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 3)
    .map((x) => x.c);
  const midInsertIndex = Math.min(1, Math.max(0, article.sections.length - 1));
  const diagramSectionIdx = article.diagramSectionIndex ?? 0;

  return (
    <main className="mx-auto max-w-[780px] px-4 pt-8 pb-8 sm:px-6">
      <nav aria-label="パンくずリスト" className="text-xs font-medium text-ink-mute">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <AppLink to="/" className="hover:text-accent-deep hover:underline">
              ホーム
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <AppLink to="/columns/" className="hover:text-accent-deep hover:underline">
              コラム一覧
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">{article.shortTitle}</li>
        </ol>
      </nav>

      <article className="mt-4 rounded-2xl border border-line bg-surface px-5 py-7 sm:px-10 sm:py-10 shadow-[0_4px_16px_rgba(68,42,24,0.03)]">
        <header>
          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-mute">
            <span
              className={`rounded-md px-2 py-0.5 font-bold ${
                article.targetSpecies === 'cat'
                  ? 'bg-mint-soft text-mint-deep'
                  : 'bg-accent-soft text-accent-deep'
              }`}
            >
              {article.category}
            </span>
            <span className="font-numeral tabular-nums">
              更新：{article.updatedAt}
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold leading-[1.35] text-ink sm:text-[30px]">
            {article.title}
          </h1>

          <p className="mt-4 max-w-[42em] text-[15.5px] leading-[1.85] text-ink-soft sm:text-base">
            {article.lead}
          </p>

          {article.heroImage && (
            <figure className="mt-6 overflow-hidden rounded-xl border border-line bg-surface-soft">
              <img
                src={article.heroImage.src}
                alt={article.heroImage.alt}
                width={1024}
                height={768}
                loading="lazy"
                className={`max-h-[420px] w-full ${
                  article.heroImage.fit === 'contain'
                    ? 'bg-[#FAF6F1] object-contain'
                    : 'object-cover'
                }`}
              />
              <figcaption className="border-t border-line-subtle bg-surface px-4 py-2.5 text-xs leading-[1.65] text-ink-mute">
                {article.heroImage.caption}
              </figcaption>
            </figure>
          )}

          {article.keyTakeaways.length > 0 && (
            <div className="mt-6 rounded-xl bg-surface-soft/85 p-5">
              <p className="text-sm font-bold text-ink">要点メモ</p>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-[1.8] text-ink-soft">
                {article.keyTakeaways.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {article.sections.length >= 4 && (
            <nav
              aria-label="記事の目次"
              className="mt-6 border-t border-b border-line-subtle py-4"
            >
              <p className="text-xs font-bold text-ink-mute">目次</p>
              <ol className="mt-2 space-y-1.5 text-sm font-medium text-ink-soft">
                {article.sections.map((sec, idx) => (
                  <li key={sec.heading}>
                    <a
                      href={`#sec-${idx}`}
                      className="hover:text-accent-deep hover:underline"
                    >
                      {sec.heading}
                    </a>
                  </li>
                ))}
                {article.faqs.length > 0 && (
                  <li>
                    <a href="#sec-faq" className="hover:text-accent-deep hover:underline">
                      よくある質問
                    </a>
                  </li>
                )}
              </ol>
            </nav>
          )}
        </header>

        {article.sections.map((section, idx) => (
          <React.Fragment key={section.heading}>
            <section
              id={`sec-${idx}`}
              className={`scroll-mt-24 ${
                idx === 0
                  ? 'mt-8 border-t border-line-subtle pt-7'
                  : 'mt-10 border-t border-line-subtle pt-8'
              }`}
            >
              <h2 className="font-display text-lg font-extrabold leading-[1.4] text-ink sm:text-[21px]">
                {section.heading}
              </h2>

              <div className="mt-4 max-w-[42em] space-y-4 text-[15.5px] leading-[1.85] text-ink-soft sm:text-base">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {section.blocks?.map(renderBlock)}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 max-w-[42em] list-disc space-y-2 pl-5 text-[15px] leading-[1.8] text-ink-soft sm:text-base">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {section.table && (
                <div className="mt-5 overflow-x-auto rounded-xl border border-line">
                  <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-surface-soft text-xs font-bold text-ink-soft">
                      <tr>
                        {section.table.headers.map((h) => (
                          <th key={h} className="px-4 py-3">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line-subtle">
                      {section.table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`px-4 py-3 ${
                                cellIdx === 0
                                  ? 'font-bold text-ink'
                                  : 'text-ink-soft'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.callout && (
                <div className="mt-5 rounded-xl bg-mint-soft/65 p-4 sm:p-5">
                  <p className="text-sm font-bold text-mint-deep">
                    {section.callout.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-[1.8] text-ink-soft">
                    {section.callout.body}
                  </p>
                </div>
              )}

              {idx === diagramSectionIdx && article.diagramId && (
                <ColumnDiagram id={article.diagramId} />
              )}
            </section>

            {idx === midInsertIndex && (
              <div className="mt-8">
                <AdSlot slotKey="articleInfeed" format="auto" />
              </div>
            )}
          </React.Fragment>
        ))}

        {/* 飼い主の実体験メモ */}
        {article.ownerNote && (
          <section className="mt-10 rounded-xl border border-amber-brand/25 bg-[#FFF9F0] p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <img
                src="/images/bisuke/bisuke-portrait.jpg"
                alt="看板犬ビスケ（ロングコートチワワ）"
                width={56}
                height={56}
                loading="lazy"
                className="h-14 w-14 shrink-0 rounded-xl border border-amber-brand/20 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-amber-brand">
                  飼い主の実体験メモ（看板犬ビスケ）
                </p>
                <h2 className="mt-1 font-display text-base font-extrabold leading-snug text-ink">
                  {article.ownerNote.title}
                </h2>
                <div className="mt-2.5 space-y-2.5 text-sm leading-[1.85] text-ink-soft">
                  {article.ownerNote.body.split('\n\n').map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        {article.faqs.length > 0 && (
          <section
            id="sec-faq"
            className="mt-10 scroll-mt-24 border-t border-line-subtle pt-8"
          >
            <h2 className="font-display text-lg font-extrabold text-ink sm:text-xl">
              よくある質問
            </h2>
            <dl className="mt-4 divide-y divide-line-subtle">
              {article.faqs.map((faq) => (
                <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
                  <dt className="text-[15px] font-bold text-ink">{faq.q}</dt>
                  <dd className="mt-1.5 text-sm leading-[1.85] text-ink-soft sm:text-[15px]">
                    {faq.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* 計算機への控えめな導線 */}
        <section className="mt-10 rounded-xl bg-accent-soft/60 p-5 sm:p-6">
          <h2 className="font-display text-base font-extrabold text-ink sm:text-lg">
            {article.relatedCta.label}
          </h2>
          <p className="mt-1.5 text-sm leading-[1.75] text-ink-soft">
            {article.relatedCta.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <AppLink
              to={article.relatedCta.to}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-accent px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              計算機を開く
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </AppLink>
            <AppLink
              to="/guide/"
              className="text-sm font-bold text-accent-deep underline"
            >
              計算の根拠を見る
            </AppLink>
          </div>
        </section>

        {/* 参考資料 */}
        {article.sources && article.sources.length > 0 && (
          <section className="mt-8 border-t border-line-subtle pt-6">
            <h2 className="font-display text-sm font-extrabold text-ink">
              参考資料
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-[1.75] text-ink-soft sm:text-[13px]">
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-line hover:text-accent-deep hover:decoration-accent-deep"
                  >
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <ColumnEditorialBox hasOwnerExperience={Boolean(article.ownerNote)} />
      </article>

      {/* 関連コラム（記事外） */}
      <section className="mt-10 border-t border-line pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold text-ink">
            ほかの読みもの
          </h2>
          <AppLink
            to="/columns/"
            className="inline-flex items-center gap-1 text-sm font-bold text-accent-deep hover:underline"
          >
            全{COLUMNS.length}記事を見る
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <ul className="mt-4 divide-y divide-line-subtle">
          {relatedColumns.map((col) => (
            <li key={col.slug} className="py-3.5 first:pt-0">
              <AppLink to={`/columns/${col.slug}/`} className="group block">
                <p className="font-display text-[15px] font-bold leading-snug text-ink group-hover:text-accent-deep">
                  {col.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-[1.7] text-ink-soft">
                  {col.summary}
                </p>
              </AppLink>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
};
