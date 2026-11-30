import { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogOut, RefreshCw, Share2 } from 'lucide-react';
import { initialOf } from '../constants/menuSeed';
import type { Dish } from '../types';

interface SettingsTabProps {
  user: User;
  dishes: Dish[];
  onSyncSeed: () => Promise<void>;
  onCopySummary: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function SettingsTab({
  user,
  dishes,
  onSyncSeed,
  onCopySummary,
  onLogout,
}: SettingsTabProps) {
  const [syncing, setSyncing] = useState(false);

  const myLikes = dishes.filter((d) => Boolean(d.reactions?.[user.uid])).length;
  const myDishes = dishes.filter((d) => Boolean(d.bringers?.[user.uid])).length;
  const myNotes = dishes.reduce(
    (acc, d) => acc + Object.values(d.notes || {}).filter((n) => n.uid === user.uid).length,
    0
  );

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await onSyncSeed();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="text-xs font-semibold text-[#d8b46a] mb-1.5">Account</p>
        <h1 className="text-3xl sm:text-4xl font-medium text-[#f3ecdc]">
          Profilo e impostazioni
        </h1>
      </div>

      {/* Profile card */}
      <section className="rounded-2xl bg-[#111e18] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-full bg-[#d8b46a] text-[#1d1405] font-bold text-xl flex items-center justify-center overflow-hidden shrink-0">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Profilo'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              initialOf(user.displayName || user.email)
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl font-medium text-[#f3ecdc] truncate">
              {user.displayName || 'Ospite'}
            </h2>
            <p className="text-sm text-[#98ab9f] truncate">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/15 text-sm font-medium text-[#f3ecdc] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Esci</span>
        </button>
      </section>

      {/* Personal contribution */}
      <section className="rounded-2xl bg-[#111e18] border border-white/10 p-6">
        <h2 className="text-xl font-medium text-[#f3ecdc] mb-4">Il tuo contributo</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-white/[0.04] p-4">
            <p className="font-display text-3xl text-[#f0d79a] tabular-nums">{myDishes}</p>
            <p className="text-xs text-[#98ab9f] mt-1">Piatti che porti</p>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-4">
            <p className="font-display text-3xl text-[#f3ecdc] tabular-nums">{myLikes}</p>
            <p className="text-xs text-[#98ab9f] mt-1">Voti espressi</p>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-4">
            <p className="font-display text-3xl text-[#f3ecdc] tabular-nums">{myNotes}</p>
            <p className="text-xs text-[#98ab9f] mt-1">Note lasciate</p>
          </div>
        </div>
      </section>

      {/* Official menu sync & export */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-xl font-medium text-[#f3ecdc] mb-2">
              Menu ufficiale del 6 dicembre
            </h2>
            <p className="text-sm text-[#98ab9f] leading-relaxed">
              Ripristina eventuali piatti ufficiali mancanti e allinea le assegnazioni iniziali senza perdere voti o note.
            </p>
          </div>
          <button
            type="button"
            disabled={syncing}
            onClick={handleSync}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#d8b46a]/50 text-sm font-semibold text-[#f0d79a] hover:bg-[#d8b46a]/12 transition-colors cursor-pointer disabled:opacity-55"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Aggiornamento…' : 'Riallinea menu ufficiale'}</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-xl font-medium text-[#f3ecdc] mb-2">
              Condividi sul gruppo
            </h2>
            <p className="text-sm text-[#98ab9f] leading-relaxed">
              Copia un riepilogo pulito con il menu completo, chi porta cosa e i piatti ancora scoperti pronto per WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onCopySummary()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Copia riepilogo WhatsApp</span>
          </button>
        </div>
      </section>
    </div>
  );
}
