import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { BarChart3, Check, Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { firstName } from '../constants/menuSeed';
import { isAdminUser } from '../lib/firestoreActions';
import type { Poll } from '../types';

interface PollsTabProps {
  user: User;
  polls: Poll[];
  loading: boolean;
  onCreatePoll: (question: string, options: string[]) => Promise<void>;
  onVote: (poll: Poll, optionIndex: number) => Promise<void>;
  onToggleClose: (poll: Poll) => Promise<void>;
  onDelete: (pollId: string) => Promise<void>;
}

export function PollsTab({
  user,
  polls,
  loading,
  onCreatePoll,
  onVote,
  onToggleClose,
  onDelete,
}: PollsTabProps) {
  const [question, setQuestion] = useState('');
  const [optionsText, setOptionsText] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const opts = optionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    if (!question.trim() || opts.length < 2 || creating) return;
    setCreating(true);
    try {
      await onCreatePoll(question.trim(), opts);
      setQuestion('');
      setOptionsText('');
    } finally {
      setCreating(false);
    }
  };

  const parsedOptionsCount = optionsText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold text-[#d8b46a] mb-1.5">
          Decidiamo insieme
        </p>
        <h1 className="text-3xl sm:text-4xl font-medium text-[#f3ecdc]">
          Sondaggi del pranzo
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create poll form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl bg-[#111e18] border border-white/10 p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#d8b46a]" />
            <h2 className="text-xl font-medium text-[#f3ecdc]">Nuovo sondaggio</h2>
          </div>

          <div>
            <label htmlFor="poll-q" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
              Domanda
            </label>
            <input
              id="poll-q"
              type="text"
              required
              maxLength={140}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Es. A che ora ci troviamo il 6 dicembre?"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#f3ecdc] placeholder:text-[#98ab9f]/60 focus:border-[#d8b46a] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="poll-opts" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
              Opzioni (una per riga, minimo 2)
            </label>
            <textarea
              id="poll-opts"
              rows={4}
              required
              value={optionsText}
              onChange={(e) => setOptionsText(e.target.value)}
              placeholder={'12:00 puntuali\n12:30 con aperitivo\n13:00 a tavola'}
              className="w-full p-3.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#f3ecdc] placeholder:text-[#98ab9f]/60 focus:border-[#d8b46a] focus:outline-none resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={creating || !question.trim() || parsedOptionsCount < 2}
            className="w-full min-h-[46px] rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors cursor-pointer disabled:opacity-45"
          >
            {creating ? 'Pubblicazione…' : 'Pubblica sondaggio'}
          </button>
        </form>

        {/* Active polls list */}
        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="rounded-2xl bg-[#111e18] border border-white/10 p-6 animate-pulse space-y-3">
              <div className="h-5 w-2/3 rounded bg-white/10" />
              <div className="h-12 w-full rounded-xl bg-white/8" />
              <div className="h-12 w-full rounded-xl bg-white/8" />
            </div>
          ) : polls.length === 0 ? (
            <div className="rounded-2xl bg-[#111e18] border border-white/10 p-10 text-center">
              <BarChart3 className="w-8 h-8 text-[#d8b46a] mx-auto mb-3" />
              <h3 className="text-xl font-medium text-[#f3ecdc] mb-1">
                Ancora nessun sondaggio
              </h3>
              <p className="text-sm text-[#98ab9f]">
                Crea il primo sondaggio per decidere orario, vini, formaggi per la fonduta o giochi post-pranzo.
              </p>
            </div>
          ) : (
            polls.map((poll) => {
              const votes = poll.votes || {};
              const totalVotes = Object.keys(votes).length;
              const myVote = votes[user.uid];
              const canManage = poll.createdBy === user.uid || isAdminUser(user);
              const counts = poll.options.map(
                (_, idx) => Object.values(votes).filter((v) => v === idx).length
              );
              const maxVotes = Math.max(0, ...counts);

              return (
                <article
                  key={poll.id}
                  className="rounded-2xl bg-[#111e18] border border-white/10 p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <p className="text-xs text-[#98ab9f] mb-1">
                        Creato da {firstName(poll.createdByName)} ·{' '}
                        <span className="tabular-nums">
                          {totalVotes} {totalVotes === 1 ? 'voto' : 'voti'}
                        </span>
                        {poll.closed && ' · Chiuso'}
                      </p>
                      <h3 className="text-xl font-medium text-[#f3ecdc] leading-snug">
                        {poll.question}
                      </h3>
                    </div>

                    {canManage && (
                      <div className="flex items-center gap-1 shrink-0">
                        {(!poll.closed || isAdminUser(user)) && (
                          <button
                            type="button"
                            onClick={() => void onToggleClose(poll)}
                            aria-label={poll.closed ? 'Riapri sondaggio' : 'Chiudi sondaggio'}
                            title={poll.closed ? 'Riapri sondaggio' : 'Chiudi sondaggio'}
                            className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#98ab9f] hover:text-[#f0d79a] hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            {poll.closed ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          </button>
                        )}
                        {confirmDeleteId === poll.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                void onDelete(poll.id);
                              }}
                              className="min-h-[34px] px-2.5 rounded-lg bg-[#e5575f]/20 text-[#ff8a90] text-xs font-semibold cursor-pointer"
                            >
                              Elimina
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[34px] px-2 text-xs text-[#98ab9f] cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(poll.id)}
                            aria-label="Elimina sondaggio"
                            className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#98ab9f] hover:text-[#e5575f] hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {poll.options.map((opt, idx) => {
                      const count = counts[idx];
                      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                      const isMine = myVote === idx;
                      const isWinner = poll.closed && maxVotes > 0 && count === maxVotes;

                      return (
                        <button
                          key={`${poll.id}-${idx}`}
                          type="button"
                          disabled={poll.closed}
                          onClick={() => void onVote(poll, idx)}
                          className={`relative w-full min-h-[48px] text-left rounded-xl border overflow-hidden px-4 py-3 transition-colors ${
                            poll.closed ? 'cursor-default' : 'cursor-pointer hover:border-[#d8b46a]/60'
                          } ${
                            isMine || isWinner
                              ? 'border-[#d8b46a]/70'
                              : 'border-white/12'
                          }`}
                        >
                          <div
                            className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                              isMine || isWinner
                                ? 'bg-[#d8b46a]/22'
                                : 'bg-white/[0.06]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative z-10 flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-sm font-medium text-[#f3ecdc]">
                              {isMine && <Check className="w-4 h-4 text-[#f0d79a] shrink-0" />}
                              <span>{opt}</span>
                            </span>
                            <span className="text-xs font-semibold text-[#d5dfd8] tabular-nums whitespace-nowrap shrink-0">
                              {count} · {pct}%
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
