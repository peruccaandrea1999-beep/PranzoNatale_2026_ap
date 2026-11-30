import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  MessageSquare,
  Pencil,
  Send,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { firstName, initialOf } from '../constants/menuSeed';
import { isAdminUser } from '../lib/firestoreActions';
import type { Dish, ReactionValue } from '../types';

interface DishCardProps {
  dish: Dish;
  user: User;
  isTopLoved: boolean;
  onToggleBring: (dish: Dish) => Promise<void>;
  onReact: (dish: Dish, reaction: ReactionValue) => Promise<void>;
  onAddNote: (dish: Dish, text: string) => Promise<void>;
  onDeleteNote: (dish: Dish, noteId: string) => Promise<void>;
  onEdit: (dish: Dish) => void;
  onDelete: (dish: Dish) => Promise<void>;
}

function formatNoteTime(ts: number): string {
  const d = new Date(ts);
  return (
    d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' }) +
    ' · ' +
    d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
  );
}

export function DishCard({
  dish,
  user,
  isTopLoved,
  onToggleBring,
  onReact,
  onAddNote,
  onDeleteNote,
  onEdit,
  onDelete,
}: DishCardProps) {
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [busyBring, setBusyBring] = useState(false);
  const [busyReact, setBusyReact] = useState<ReactionValue | null>(null);
  const [busyNote, setBusyNote] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const bringers = dish.bringers || {};
  const bringerEntries = Object.entries(bringers);
  const isMine = Boolean(bringers[user.uid]);
  const myReaction = (dish.reactions || {})[user.uid];
  const likesCount = Object.values(dish.reactions || {}).filter((v) => v === 'up').length;
  const dislikesCount = Object.values(dish.reactions || {}).filter((v) => v === 'down').length;
  const notesList = Object.entries(dish.notes || {}).sort((a, b) => a[1].ts - b[1].ts);
  const canManage = dish.createdBy === user.uid || isAdminUser(user);

  const metadataParts: string[] = [];
  if (dish.quantity) metadataParts.push(dish.quantity);
  if (dish.dietary) metadataParts.push(dish.dietary);

  const handleBringClick = async () => {
    if (busyBring) return;
    setBusyBring(true);
    try {
      await onToggleBring(dish);
    } finally {
      setBusyBring(false);
    }
  };

  const handleReactClick = async (reaction: ReactionValue) => {
    if (busyReact) return;
    setBusyReact(reaction);
    try {
      await onReact(dish, reaction);
    } finally {
      setBusyReact(null);
    }
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = noteDraft.trim();
    if (!clean || busyNote) return;
    setBusyNote(true);
    try {
      await onAddNote(dish, clean);
      setNoteDraft('');
    } finally {
      setBusyNote(false);
    }
  };

  return (
    <article
      className={`rounded-2xl p-5 border transition-colors ${
        isMine
          ? 'bg-[#15271e] border-[#5fbf8a]/45'
          : 'bg-[#111e18] border-white/10 hover:border-white/16'
      }`}
    >
      {/* Top row: quiet unboxed metadata & manage controls */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {(isTopLoved || metadataParts.length > 0) && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-1.5">
              {isTopLoved && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#f0d79a]">
                  <Star className="w-3.5 h-3.5 fill-[#f0d79a] text-[#f0d79a]" />
                  Più amato
                </span>
              )}
              {isTopLoved && metadataParts.length > 0 && (
                <span className="text-white/25" aria-hidden="true">·</span>
              )}
              {metadataParts.map((part, idx) => (
                <React.Fragment key={part}>
                  {idx > 0 && <span className="text-white/25" aria-hidden="true">·</span>}
                  <span className="text-[#98ab9f]">{part}</span>
                </React.Fragment>
              ))}
            </div>
          )}
          <h3 className="text-xl font-medium text-[#f3ecdc] leading-snug">
            {dish.name}
          </h3>
        </div>

        {canManage && (
          <div className="flex items-center gap-1 shrink-0 -mr-1.5 -mt-1">
            <button
              type="button"
              onClick={() => onEdit(dish)}
              aria-label={`Modifica ${dish.name}`}
              className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#98ab9f] hover:text-[#f0d79a] hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
            </button>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={`Elimina ${dish.name}`}
                className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#98ab9f] hover:text-[#e5575f] hover:bg-white/5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1 pl-1">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    void onDelete(dish);
                  }}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#e5575f]/20 text-[#ff8a90] text-xs font-semibold hover:bg-[#e5575f]/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Conferma
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[34px] px-2 rounded-lg text-xs text-[#98ab9f] hover:text-[#f3ecdc] cursor-pointer"
                >
                  No
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bringer assignment row */}
      <div className="mt-4 pt-3.5 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm min-w-0">
          {bringerEntries.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-xs text-[#98ab9f]">Porta:</span>
              <span className="font-semibold text-[#8ee0b2]">
                {bringerEntries.map(([, label]) => label).join(', ')}
              </span>
            </div>
          ) : (
            <span className="text-[#f08b90] font-medium text-sm">
              Ancora da assegnare
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleBringClick}
          disabled={busyBring}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] disabled:opacity-60 ${
            isMine
              ? 'bg-[#d8b46a] text-[#1d1405] hover:bg-[#f0d79a]'
              : 'border border-[#d8b46a]/50 text-[#f0d79a] hover:bg-[#d8b46a]/12'
          }`}
        >
          {isMine && <Check className="w-3.5 h-3.5" />}
          <span>{busyBring ? 'Salvataggio…' : isMine ? 'Lo porto io' : 'Lo porto io'}</span>
        </button>
      </div>

      {/* Reactions & notes toggle */}
      <div className="mt-3.5 flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => handleReactClick('up')}
          disabled={busyReact !== null}
          aria-label="Mi piace"
          aria-pressed={myReaction === 'up'}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
            myReaction === 'up'
              ? 'bg-[#5fbf8a]/18 border-[#5fbf8a]/50 text-[#8ee0b2]'
              : 'border-white/12 text-[#98ab9f] hover:text-[#f3ecdc] hover:border-white/25'
          }`}
        >
          <ThumbsUp className={`w-3.5 h-3.5 ${myReaction === 'up' ? 'fill-current' : ''}`} />
          <span>{likesCount}</span>
        </button>

        <button
          type="button"
          onClick={() => handleReactClick('down')}
          disabled={busyReact !== null}
          aria-label="Non mi piace"
          aria-pressed={myReaction === 'down'}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
            myReaction === 'down'
              ? 'bg-[#e5575f]/18 border-[#e5575f]/50 text-[#ff9399]'
              : 'border-white/12 text-[#98ab9f] hover:text-[#f3ecdc] hover:border-white/25'
          }`}
        >
          <ThumbsDown className={`w-3.5 h-3.5 ${myReaction === 'down' ? 'fill-current' : ''}`} />
          <span>{dislikesCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setNotesOpen((v) => !v)}
          className={`ml-auto inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            notesOpen || notesList.length > 0
              ? 'text-[#f0d79a] hover:bg-white/5'
              : 'text-[#98ab9f] hover:text-[#f3ecdc] hover:bg-white/5'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span className="tabular-nums">
            {notesList.length === 0
              ? 'Aggiungi nota'
              : `${notesList.length} ${notesList.length === 1 ? 'nota' : 'note'}`}
          </span>
        </button>
      </div>

      {/* Expandable notes drawer */}
      {notesOpen && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
          {notesList.length > 0 ? (
            <ul className="space-y-2.5">
              {notesList.map(([noteId, note]) => (
                <li key={noteId} className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {initialOf(note.name)}
                  </span>
                  <div className="flex-1 min-w-0 rounded-xl bg-white/[0.04] px-3 py-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#98ab9f] mb-0.5">
                      <span className="truncate">
                        <strong className="font-semibold text-[#f3ecdc]">
                          {firstName(note.name)}
                        </strong>{' '}
                        · {formatNoteTime(note.ts)}
                      </span>
                      {(note.uid === user.uid || isAdminUser(user)) && (
                        <button
                          type="button"
                          onClick={() => void onDeleteNote(dish, noteId)}
                          className="text-[#98ab9f] hover:text-[#ff8a90] underline underline-offset-2 shrink-0 cursor-pointer"
                        >
                          elimina
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-[#f3ecdc]/95 break-words leading-snug">
                      {note.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#98ab9f]">
              Nessuna nota ancora. Segnala varianti, allergie o dettagli utili.
            </p>
          )}

          <form onSubmit={handleNoteSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              maxLength={240}
              placeholder="Es. senza aglio, porto anche il pane…"
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#f3ecdc] placeholder:text-[#98ab9f]/60 focus:border-[#d8b46a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={busyNote || !noteDraft.trim()}
              aria-label="Invia nota"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-[#d8b46a] text-[#1d1405] flex items-center justify-center hover:bg-[#f0d79a] transition-colors shrink-0 cursor-pointer disabled:opacity-45"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
