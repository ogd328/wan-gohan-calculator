import React, { useState } from 'react';
import { Plus, Pencil, Copy, Trash2, Check, X } from 'lucide-react';
import { PROFILE_COLORS } from '../lib/storage';
import { currentBreedLabel, fmtKg } from '../lib/calc';
import type { DogProfile, PetSpecies, ProfileColorKey } from '../types/dog';

interface ProfileBarProps {
  profiles: DogProfile[];
  activeProfile: DogProfile;
  currentSpecies?: PetSpecies;
  onSelect: (id: string) => void;
  onAdd: (name: string, color: ProfileColorKey, species: PetSpecies) => void;
  onUpdateMeta: (id: string, name: string, color: ProfileColorKey) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ProfileBar: React.FC<ProfileBarProps> = ({
  profiles,
  activeProfile,
  currentSpecies = 'dog',
  onSelect,
  onAdd,
  onUpdateMeta,
  onDuplicate,
  onDelete,
}) => {
  const [editorMode, setEditorMode] = useState<'closed' | 'add' | 'edit'>('closed');
  const [draftName, setDraftName] = useState('');
  const [draftColor, setDraftColor] = useState<ProfileColorKey>('sage');
  const [draftSpecies, setDraftSpecies] = useState<PetSpecies>(currentSpecies);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const hasMixedSpecies =
    profiles.some((p) => p.species === 'dog') &&
    profiles.some((p) => p.species === 'cat');

  const openAdd = () => {
    setConfirmDeleteId(null);
    const labelPrefix = currentSpecies === 'cat' ? '愛猫' : '愛犬';
    const sameCount = profiles.filter((p) => p.species === currentSpecies).length;
    setDraftSpecies(currentSpecies);
    setDraftName(`${labelPrefix} ${sameCount + 1}`);
    setDraftColor(PROFILE_COLORS[profiles.length % PROFILE_COLORS.length].key);
    setEditorMode('add');
  };

  const openEdit = () => {
    setConfirmDeleteId(null);
    setDraftName(activeProfile.name);
    setDraftColor(activeProfile.color);
    setDraftSpecies(activeProfile.species);
    setEditorMode('edit');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (!cleaned) return;
    if (editorMode === 'add') {
      onAdd(cleaned, draftColor, draftSpecies);
    } else if (editorMode === 'edit') {
      onUpdateMeta(activeProfile.id, cleaned, draftColor);
    }
    setEditorMode('closed');
  };

  const colorInfo = (key: ProfileColorKey) =>
    PROFILE_COLORS.find((c) => c.key === key) ?? PROFILE_COLORS[0];

  return (
    <section
      aria-label="愛犬・愛猫プロフィール切り替え"
      className="mb-6 rounded-2xl border border-line bg-surface p-3 shadow-[0_6px_22px_rgba(68,42,24,0.05)] no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
          {profiles.map((p) => {
            const active = p.id === activeProfile.id;
            const c = colorInfo(p.color);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelect(p.id);
                  setEditorMode('closed');
                  setConfirmDeleteId(null);
                }}
                aria-pressed={active}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-accent-soft font-bold text-accent-deep ring-1 ring-accent/25'
                    : 'bg-transparent font-medium text-ink-soft hover:bg-surface-soft hover:text-ink'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: c.swatch }}
                  aria-hidden="true"
                />
                {hasMixedSpecies && (
                  <span className="rounded bg-surface/80 px-1 py-0.5 text-[10px] font-bold text-ink-mute">
                    {p.species === 'cat' ? '猫' : '犬'}
                  </span>
                )}
                <span className="max-w-[140px] truncate">{p.name}</span>
                {p.weight !== null && (
                  <span
                    className={`font-numeral tabular-nums text-xs font-semibold ${
                      active ? 'text-accent-deep/80' : 'text-ink-mute'
                    }`}
                  >
                    {fmtKg(p.weight)}kg
                  </span>
                )}
              </button>
            );
          })}

          {profiles.length < 10 && (
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-dashed border-accent/40 px-3 py-2 text-xs font-bold text-accent transition-colors hover:bg-accent-soft whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {currentSpecies === 'cat' ? '愛猫を追加' : '愛犬を追加'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="hidden pr-2 text-xs text-ink-mute lg:inline">
            {currentBreedLabel(activeProfile)}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-numeral tabular-nums font-semibold">
              {activeProfile.log.length}
            </span>
            件の記録
          </span>
          <button
            type="button"
            onClick={openEdit}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold text-ink-soft transition-colors hover:bg-surface-soft hover:text-ink cursor-pointer"
            title="名前・カラーを編集"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">編集</span>
          </button>
          {profiles.length < 10 && (
            <button
              type="button"
              onClick={() => onDuplicate(activeProfile.id)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold text-ink-soft transition-colors hover:bg-surface-soft hover:text-ink cursor-pointer"
              title="この設定を複製して新しいプロフィールを作成"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">複製</span>
            </button>
          )}
          {profiles.length > 1 && confirmDeleteId !== activeProfile.id && (
            <button
              type="button"
              onClick={() => {
                setEditorMode('closed');
                setConfirmDeleteId(activeProfile.id);
              }}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl px-2 text-ink-mute transition-colors hover:bg-amber-soft hover:text-amber-brand cursor-pointer"
              aria-label={`${activeProfile.name}を削除`}
              title="このプロフィールを削除"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {confirmDeleteId === activeProfile.id && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-soft px-3.5 py-2.5 text-xs">
          <span className="font-bold text-amber-brand">
            「{activeProfile.name}」のデータと体重きろくを削除しますか？
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="min-h-[36px] rounded-lg bg-surface px-3 py-1.5 font-bold text-ink-soft hover:text-ink cursor-pointer"
            >
              キャンセル
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete(activeProfile.id);
                setConfirmDeleteId(null);
              }}
              className="min-h-[36px] rounded-lg bg-amber-brand px-3 py-1.5 font-bold text-white hover:opacity-90 cursor-pointer"
            >
              削除する
            </button>
          </div>
        </div>
      )}

      {editorMode !== 'closed' && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 flex flex-wrap items-end gap-3.5 border-t border-line-subtle pt-3.5"
        >
          {editorMode === 'add' && (
            <div>
              <span className="block text-xs font-bold text-ink-soft">種別</span>
              <div className="mt-1.5 inline-flex h-11 items-center rounded-xl bg-surface-soft p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDraftSpecies('dog');
                    if (draftName.startsWith('愛猫')) {
                      const cnt = profiles.filter((p) => p.species === 'dog').length;
                      setDraftName(`愛犬 ${cnt + 1}`);
                    }
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    draftSpecies === 'dog'
                      ? 'bg-surface text-accent-deep shadow-xs'
                      : 'text-ink-soft'
                  }`}
                >
                  犬
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftSpecies('cat');
                    if (draftName.startsWith('愛犬')) {
                      const cnt = profiles.filter((p) => p.species === 'cat').length;
                      setDraftName(`愛猫 ${cnt + 1}`);
                    }
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    draftSpecies === 'cat'
                      ? 'bg-surface text-accent-deep shadow-xs'
                      : 'text-ink-soft'
                  }`}
                >
                  猫
                </button>
              </div>
            </div>
          )}

          <div className="min-w-[180px] flex-1">
            <label
              htmlFor="profileNameInput"
              className="block text-xs font-bold text-ink-soft"
            >
              {editorMode === 'add'
                ? `新しく追加する${draftSpecies === 'cat' ? '愛猫' : '愛犬'}の名前`
                : '名前'}
            </label>
            <input
              id="profileNameInput"
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={20}
              placeholder="例：モカ、こむぎ"
              autoFocus
              className="mt-1.5 h-11 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3.5 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-bold text-ink-soft">
              目印の色
            </span>
            <div className="mt-1.5 flex h-11 items-center gap-2">
              {PROFILE_COLORS.map((c) => {
                const selected = draftColor === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setDraftColor(c.key)}
                    aria-label={c.label}
                    aria-pressed={selected}
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform cursor-pointer ${
                      selected ? 'ring-2 ring-ink ring-offset-2' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.swatch }}
                  >
                    {selected && <Check className="h-3.5 w-3.5 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={!draftName.trim()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-accent-hover disabled:opacity-45 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {editorMode === 'add' ? '追加する' : '保存する'}
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('closed')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-surface-soft px-3 text-xs font-bold text-ink-soft hover:text-ink cursor-pointer"
              aria-label="閉じる"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
