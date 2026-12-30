import React from 'react';
import { ArrowRight, BookOpen, Calculator, CheckCircle2, Clock } from 'lucide-react';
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

  return (
    <main className="mx-auto max-w-[960px] px-4 pt-8 pb-6 sm:px-6">
      <nav aria-label="パンくずリスト" className="text-xs font-medium text-ink-mute">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <AppLink to="/" className="hover:text-accent hover:underline">
              ホーム
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <AppLink to="/columns/" className="hover:text-accent hover:underline">
              コラム一覧
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">{article.shortTitle}</li>
        </ol>
      </nav>

      <article className="mt-4 space-y-7">
        <header className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span
              className={`rounded-lg px-2.5 py-1 font-bold ${
                article.targetSpecies === 'cat'
                  ? 'bg-mint-soft text-mint'
                  : 'bg-accent-soft text-accent-deep'
              }`}
            >
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-ink-mute">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              読了目安 {article.readMinutes}分
            </span>
            <span className="font-numeral text-ink-mute">
              公開：{article.publishedAt} / 更新：{article.updatedAt}
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold leading-snug text-ink sm:text-3xl">
            {article.title}
          </h1>

          <p className="mt-4 text-sm leading-[1.85] text-ink-soft">
            {article.lead}
          </p>

          {article.heroImage && (
            <figure className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface-soft">
              <img
                src={article.heroImage.src}
                alt={article.heroImage.alt}
                width={1024}
                height={768}
                loading="lazy"
                className={`max-h-[440px] w-full ${
                  article.heroImage.fit === 'contain'
                    ? 'bg-[#FAF6F1] object-contain'
                    : 'object-cover'
                }`}
              />
              <figcaption className="px-4 py-2.5 text-[11px] font-medium text-ink-mute">
                {article.heroImage.caption}
              </figcaption>
            </figure>
          )}

          {/* この記事のポイント */}
          <div className="mt-6 rounded-2xl border border-accent/20 bg-accent-soft/55 p-5">
            <p className="font-display text-sm font-extrabold text-accent-deep">
              この記事のポイント
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
              {article.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 目次 */}
          <nav
            aria-label="記事の目次"
            className="mt-5 rounded-2xl border border-line bg-surface-soft/70 p-4"
          >
            <p className="text-xs font-extrabold text-ink">目次</p>
            <ol className="mt-2 space-y-1.5 text-xs font-medium text-ink-soft">
              {article.sections.map((sec, idx) => (
                <li key={sec.heading}>
                  <a
                    href={`#sec-${idx}`}
                    className="hover:text-accent hover:underline"
                  >
                    {sec.heading}
                  </a>
                </li>
              ))}
              {article.faqs.length > 0 && (
                <li>
                  <a href="#sec-faq" className="hover:text-accent hover:underline">
                    よくある質問（FAQ）
                  </a>
                </li>
              )}
            </ol>
          </nav>
        </header>

        {article.sections.map((section, idx) => (
          <React.Fragment key={section.heading}>
            <section
              id={`sec-${idx}`}
              className="scroll-mt-24 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]"
            >
              <h2 className="font-display text-lg font-extrabold text-ink sm:text-xl">
                {section.heading}
              </h2>

              <div className="mt-3.5 space-y-4 text-sm leading-[1.85] text-ink-soft">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {section.blocks?.map(renderBlock)}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {section.table && (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
                  <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                    <thead className="bg-surface-soft text-[11px] font-bold text-ink-soft">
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
                <div className="mt-5 rounded-2xl border border-mint/25 bg-mint-soft/60 p-4">
                  <p className="text-xs font-extrabold text-mint sm:text-sm">
                    {section.callout.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                    {section.callout.body}
                  </p>
                </div>
              )}

              {idx === 0 && article.diagramId && (
                <ColumnDiagram id={article.diagramId} />
              )}
            </section>

            {idx === midInsertIndex && (
              <AdSlot slotKey="articleInfeed" format="auto" />
            )}
          </React.Fragment>
        ))}

        {/* 看板犬ビスケとの実体験メモ */}
        {article.ownerNote && (
          <section className="rounded-3xl border border-amber-brand/25 bg-[#FFF9F0] p-6 sm:p-7 shadow-[0_6px_20px_rgba(68,42,24,0.03)]">
            <div className="flex items-start gap-3.5">
              <img
                src="/images/bisuke/bisuke-portrait.jpg"
                alt="看板犬ビスケ（ロングコートチワワ）"
                width={52}
                height={52}
                loading="lazy"
                className="h-[52px] w-[52px] shrink-0 rounded-2xl border border-amber-brand/20 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-amber-brand">
                  飼い主の実体験メモ｜看板犬ビスケ
                </p>
                <h2 className="mt-1 font-display text-sm font-extrabold leading-snug text-ink sm:text-base">
                  {article.ownerNote.title}
                </h2>
                <div className="mt-2.5 space-y-2.5 text-xs leading-[1.85] text-ink-soft sm:text-sm">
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
            className="scroll-mt-24 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]"
          >
            <h2 className="font-display text-lg font-extrabold text-ink">
              よくある質問（FAQ）
            </h2>
            <dl className="mt-5 divide-y divide-line-subtle">
              {article.faqs.map((faq) => (
                <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
                  <dt className="text-sm font-bold text-ink">{faq.q}</dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                    {faq.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* CTA */}
        <section className="rounded-3xl border border-accent/25 bg-accent-soft/60 p-6 sm:p-8 text-center">
          <h2 className="font-display text-lg font-extrabold text-ink">
            {article.relatedCta.label}
          </h2>
          <p className="mt-2 text-xs text-ink-soft sm:text-sm">
            {article.relatedCta.description}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <AppLink
              to={article.relatedCta.to}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/25 hover:bg-accent-hover transition-colors"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              計算機で試してみる
            </AppLink>
            <AppLink
              to="/guide/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
            >
              計算の根拠ガイドを見る
            </AppLink>
          </div>
        </section>

        {/* 参考にした資料 */}
        {article.sources && article.sources.length > 0 && (
          <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
            <h2 className="font-display text-lg font-extrabold text-ink">
              参考にした資料
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-soft">
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent hover:underline"
                  >
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 編集・確認方針 */}
        <ColumnEditorialBox hasOwnerExperience={Boolean(article.ownerNote)} />

        {/* 関連コラム */}
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="font-display text-lg font-extrabold text-ink">
                あわせて読みたい解説コラム
              </h2>
            </div>
            <AppLink
              to="/columns/"
              className="inline-flex items-center gap-1 text-xs font-bold text-accent-deep hover:underline"
            >
              全{COLUMNS.length}記事を見る
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {relatedColumns.map((col) => (
              <AppLink
                key={col.slug}
                to={`/columns/${col.slug}/`}
                className="group rounded-2xl border border-line bg-[#FFFDFB] p-4 transition-colors hover:border-accent/50 hover:bg-accent-soft/35"
              >
                <span className="inline-block rounded bg-surface-soft px-2 py-0.5 text-[10px] font-bold text-ink-mute">
                  {col.category}
                </span>
                <p className="mt-1.5 font-display text-xs font-extrabold leading-snug text-ink group-hover:text-accent-deep sm:text-sm">
                  {col.shortTitle}
                </p>
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-ink-mute">
                  {col.summary}
                </p>
              </AppLink>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
};
