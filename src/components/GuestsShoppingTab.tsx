import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, Copy, Minus, Plus, Share2, Users, Utensils } from 'lucide-react';
import { initialOf, SECTIONS } from '../constants/menuSeed';
import type { Dish, Guest, RsvpStatus } from '../types';

interface GuestsShoppingTabProps {
  user: User;
  dishes: Dish[];
  guests: Guest[];
  onSaveRsvp: (input: {
    displayName: string;
    rsvp: RsvpStatus;
    partySize: number;
    dietaryNotes: string;
    bringingSlippers: boolean;
  }) => Promise<void>;
  onToggleBring: (dish: Dish) => Promise<void>;
  onCopySummary: () => Promise<void>;
}

const RSVP_LABELS: Record<RsvpStatus, string> = {
  yes: 'Ci sono',
  maybe: 'In forse',
  no: 'Non riesco',
};

export function GuestsShoppingTab({
  user,
  dishes,
  guests,
  onSaveRsvp,
  onToggleBring,
  onCopySummary,
}: GuestsShoppingTabProps) {
  const myGuest = guests.find((g) => g.uid === user.uid);

  const [displayName, setDisplayName] = useState(
    myGuest?.displayName || user.displayName || 'Ospite'
  );
  const [rsvp, setRsvp] = useState<RsvpStatus>(myGuest?.rsvp || 'yes');
  const [partySize, setPartySize] = useState<number>(myGuest?.partySize || 1);
  const [dietaryNotes, setDietaryNotes] = useState(myGuest?.dietaryNotes || '');
  const [bringingSlippers, setBringingSlippers] = useState(
    myGuest?.bringingSlippers ?? true
  );
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (myGuest) {
      setDisplayName(myGuest.displayName);
      setRsvp(myGuest.rsvp);
      setPartySize(myGuest.partySize);
      setDietaryNotes(myGuest.dietaryNotes);
      setBringingSlippers(myGuest.bringingSlippers);
    }
  }, [myGuest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await onSaveRsvp({
        displayName,
        rsvp,
        partySize,
        dietaryNotes,
        bringingSlippers,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    await onCopySummary();
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  // Group dishes by bringer label
  const groupedByBringer = useMemo(() => {
    const map = new Map<string, Dish[]>();
    for (const d of dishes) {
      const entries = Object.values(d.bringers || {});
      for (const name of entries) {
        const list = map.get(name) || [];
        list.push(d);
        map.set(name, list);
      }
    }
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  }, [dishes]);

  const unassignedDishes = useMemo(
    () =>
      dishes
        .filter((d) => Object.keys(d.bringers || {}).length === 0)
        .sort((a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section)),
    [dishes]
  );

  const confirmedCount = guests
    .filter((g) => g.rsvp === 'yes')
    .reduce((sum, g) => sum + (g.partySize || 1), 0);
  const maybeCount = guests
    .filter((g) => g.rsvp === 'maybe')
    .reduce((sum, g) => sum + (g.partySize || 1), 0);
  const dietaryAlerts = guests.filter((g) => g.rsvp !== 'no' && g.dietaryNotes.trim());

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#d8b46a] mb-1.5">
            Organizzazione &amp; Spesa
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium text-[#f3ecdc]">
            Ospiti e chi porta cosa
          </h1>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          <span>{copied ? 'Riepilogo copiato' : 'Copia per WhatsApp'}</span>
        </button>
      </div>

      {/* Top 2-column grid: My RSVP + Guests Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl bg-[#111e18] border border-white/10 p-6 space-y-5"
        >
          <div>
            <h2 className="text-2xl font-medium text-[#f3ecdc]">La tua presenza</h2>
            <p className="text-sm text-[#98ab9f] mt-1">
              Conferma se ci sei il 6 dicembre e segnala eventuali intolleranze.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Stato presenza">
            {(['yes', 'maybe', 'no'] as RsvpStatus[]).map((status) => (
              <button
                key={status}
                type="button"
                role="radio"
                aria-checked={rsvp === status}
                onClick={() => setRsvp(status)}
                className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  rsvp === status
                    ? status === 'yes'
                      ? 'bg-[#5fbf8a]/20 border-[#5fbf8a]/60 text-[#8ee0b2]'
                      : status === 'maybe'
                        ? 'bg-[#d8b46a]/20 border-[#d8b46a]/60 text-[#f0d79a]'
                        : 'bg-[#e5575f]/20 border-[#e5575f]/60 text-[#ff9399]'
                    : 'border-white/12 text-[#98ab9f] hover:text-[#f3ecdc]'
                }`}
              >
                {RSVP_LABELS[status]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rsvp-name" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
                Nome o coppia
              </label>
              <input
                id="rsvp-name"
                type="text"
                required
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Es. Andrea & Sara"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#f3ecdc] focus:border-[#d8b46a] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#98ab9f] mb-1.5">
                Persone incluse
              </span>
              <div className="flex items-center justify-between min-h-[44px] px-2 rounded-xl bg-white/5 border border-white/15">
                <button
                  type="button"
                  onClick={() => setPartySize((n) => Math.max(1, n - 1))}
                  aria-label="Riduci persone"
                  className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#f3ecdc] hover:bg-white/10 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-semibold text-[#f3ecdc] tabular-nums">
                  {partySize} {partySize === 1 ? 'persona' : 'persone'}
                </span>
                <button
                  type="button"
                  onClick={() => setPartySize((n) => Math.min(6, n + 1))}
                  aria-label="Aumenta persone"
                  className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#f3ecdc] hover:bg-white/10 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="rsvp-diet" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
              Allergie o note alimentari (opzionale)
            </label>
            <input
              id="rsvp-diet"
              type="text"
              maxLength={160}
              value={dietaryNotes}
              onChange={(e) => setDietaryNotes(e.target.value)}
              placeholder="Es. senza glutine, niente aglio, vegetariano…"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#f3ecdc] placeholder:text-[#98ab9f]/60 focus:border-[#d8b46a] focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none min-h-[40px]">
            <input
              type="checkbox"
              checked={bringingSlippers}
              onChange={(e) => setBringingSlippers(e.target.checked)}
              className="w-4 h-4 rounded accent-[#d8b46a]"
            />
            <span className="text-sm text-[#f3ecdc]">
              Ho messo in lista le pantofole
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[46px] rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors cursor-pointer disabled:opacity-55"
          >
            {saving ? 'Salvataggio…' : myGuest ? 'Aggiorna presenza' : 'Salva presenza'}
          </button>
        </form>

        {/* Guests Roster & Dietary Summary */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-[#111e18] border border-white/10 p-6">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <h2 className="text-2xl font-medium text-[#f3ecdc]">Partecipanti</h2>
              <p className="text-xs text-[#98ab9f] tabular-nums">
                {confirmedCount} confermati · {maybeCount} in forse
              </p>
            </div>

            {guests.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#98ab9f]">
                <Users className="w-6 h-6 text-[#d8b46a] mx-auto mb-2" />
                Nessuno ha ancora confermato: salva la tua presenza qui accanto.
              </div>
            ) : (
              <ul className="divide-y divide-white/8">
                {guests.map((g) => (
                  <li key={g.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#d8b46a]/20 text-[#f0d79a] font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                        {g.photoURL ? (
                          <img
                            src={g.photoURL}
                            alt={g.displayName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          initialOf(g.displayName)
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#f3ecdc] truncate">
                          {g.displayName}
                        </p>
                        <p className="text-xs text-[#98ab9f] truncate">
                          <span className="tabular-nums">
                            {g.partySize} {g.partySize === 1 ? 'posto' : 'posti'}
                          </span>
                          {g.bringingSlippers && ' · Pantofole ok'}
                          {g.dietaryNotes && ` · ${g.dietaryNotes}`}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                        g.rsvp === 'yes'
                          ? 'text-[#8ee0b2]'
                          : g.rsvp === 'maybe'
                            ? 'text-[#f0d79a]'
                            : 'text-[#ff9399]'
                      }`}
                    >
                      {RSVP_LABELS[g.rsvp]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {dietaryAlerts.length > 0 && (
            <div className="rounded-2xl bg-[#111e18] border border-white/10 p-5">
              <h3 className="text-lg font-medium text-[#f0d79a] mb-2">
                Note alimentari da ricordare
              </h3>
              <ul className="space-y-1.5 text-sm text-[#f3ecdc]/90">
                {dietaryAlerts.map((g) => (
                  <li key={g.id}>
                    <span className="font-semibold">{g.displayName}:</span>{' '}
                    <span className="text-[#98ab9f]">{g.dietaryNotes}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Chi porta cosa + Unassigned */}
      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl sm:text-3xl font-medium text-[#f3ecdc] whitespace-nowrap">
            Riepilogo spesa
          </h2>
          <div className="h-px flex-1 bg-gradient-to-r from-[#d8b46a]/45 to-transparent" />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f0d79a] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copied ? 'Copiato' : 'Copia lista'}</span>
          </button>
        </div>

        {/* Unassigned dishes callout */}
        {unassignedDishes.length > 0 && (
          <div className="rounded-2xl bg-[#111e18] border border-[#e5575f]/30 p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <h3 className="text-xl font-medium text-[#f3ecdc]">
                Piatti ancora scoperti
              </h3>
              <span className="text-xs font-semibold text-[#ff9399] tabular-nums">
                {unassignedDishes.length} da assegnare
              </span>
            </div>
            <ul className="divide-y divide-white/8">
              {unassignedDishes.map((dish) => (
                <li
                  key={dish.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#f3ecdc] truncate">
                      {dish.name}
                    </p>
                    <p className="text-xs text-[#98ab9f]">
                      {dish.section}
                      {dish.quantity ? ` · ${dish.quantity}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onToggleBring(dish)}
                    className="min-h-[40px] px-4 rounded-xl border border-[#d8b46a]/50 text-xs font-semibold text-[#f0d79a] hover:bg-[#d8b46a] hover:text-[#1d1405] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Lo porto io
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Grouped by bringer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groupedByBringer.map(([bringerName, items]) => (
            <div
              key={bringerName}
              className="rounded-2xl bg-[#111e18] border border-white/10 p-5"
            >
              <div className="flex items-center justify-between gap-3 mb-3 pb-3 border-b border-white/8">
                <h3 className="text-lg font-medium text-[#f0d79a] truncate">
                  {bringerName}
                </h3>
                <span className="text-xs text-[#98ab9f] tabular-nums shrink-0">
                  {items.length} {items.length === 1 ? 'piatto' : 'piatti'}
                </span>
              </div>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.id} className="text-sm flex items-start gap-2">
                    <Utensils className="w-3.5 h-3.5 text-[#5fbf8a] shrink-0 mt-1" />
                    <div className="min-w-0">
                      <p className="text-[#f3ecdc] leading-snug">{item.name}</p>
                      <p className="text-xs text-[#98ab9f]">
                        {item.section}
                        {item.quantity ? ` · ${item.quantity}` : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
