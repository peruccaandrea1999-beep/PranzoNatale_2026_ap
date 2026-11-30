import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { Plus, Search, Utensils, X } from 'lucide-react';
import { daysUntilLunch, firstName, SECTIONS } from '../constants/menuSeed';
import type { Dish, DishFilter, Guest, ReactionValue, Section } from '../types';
import { DishCard } from './DishCard';
import heroTableImg from '../assets/images/hero_christmas_table_1796027265391.jpg';
import bagnaCaudaImg from '../assets/images/feast_bagna_cauda_1796027265387.jpg';
import panettoneImg from '../assets/images/feast_panettone_1796027266761.jpg';

interface MenuTabProps {
  user: User;
  dishes: Dish[];
  guests: Guest[];
  loading: boolean;
  onOpenAddDish: (section?: Section) => void;
  onEditDish: (dish: Dish) => void;
  onToggleBring: (dish: Dish) => Promise<void>;
  onReact: (dish: Dish, reaction: ReactionValue) => Promise<void>;
  onAddNote: (dish: Dish, text: string) => Promise<void>;
  onDeleteNote: (dish: Dish, noteId: string) => Promise<void>;
  onDeleteDish: (dish: Dish) => Promise<void>;
  onSyncSeed: () => Promise<void>;
  onGoToGuests: () => void;
}

const getLikes = (d: Dish) =>
  Object.values(d.reactions || {}).filter((v) => v === 'up').length;

export function MenuTab({
  user,
  dishes,
  guests,
  loading,
  onOpenAddDish,
  onEditDish,
  onToggleBring,
  onReact,
  onAddNote,
  onDeleteNote,
  onDeleteDish,
  onSyncSeed,
  onGoToGuests,
}: MenuTabProps) {
  const [filter, setFilter] = useState<DishFilter>('all');
  const [selectedSection, setSelectedSection] = useState<Section | 'Tutte'>('Tutte');
  const [search, setSearch] = useState('');
  const [heroImgErr, setHeroImgErr] = useState(false);
  const [bagnaImgErr, setBagnaImgErr] = useState(false);
  const [panettoneImgErr, setPanettoneImgErr] = useState(false);

  const days = daysUntilLunch();
  const totalDishes = dishes.length;
  const assignedDishes = dishes.filter((d) => Object.keys(d.bringers || {}).length > 0).length;
  const coveragePct = totalDishes > 0 ? Math.round((assignedDishes / totalDishes) * 100) : 0;
  const myDishesCount = dishes.filter((d) => Boolean(d.bringers?.[user.uid])).length;
  const confirmedHeadcount = guests
    .filter((g) => g.rsvp === 'yes')
    .reduce((sum, g) => sum + (g.partySize || 1), 0);
  const myGuest = guests.find((g) => g.uid === user.uid);

  const bestLikes = useMemo(
    () => Math.max(0, ...dishes.map((d) => getLikes(d))),
    [dishes]
  );

  const filteredDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dishes
      .filter((d) => {
        if (selectedSection !== 'Tutte' && d.section !== selectedSection) return false;
        if (filter === 'free' && Object.keys(d.bringers || {}).length > 0) return false;
        if (filter === 'mine' && !d.bringers?.[user.uid]) return false;
        if (filter === 'top' && getLikes(d) === 0) return false;
        if (q) {
          const bringerText = Object.values(d.bringers || {}).join(' ').toLowerCase();
          const match =
            d.name.toLowerCase().includes(q) ||
            d.section.toLowerCase().includes(q) ||
            (d.dietary || '').toLowerCase().includes(q) ||
            bringerText.includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (filter === 'top') return getLikes(b) - getLikes(a);
        return (a.order ?? 0) - (b.order ?? 0);
      });
  }, [dishes, selectedSection, filter, search, user.uid]);

  const activeSections = useMemo(() => {
    const all = [...SECTIONS];
    return all.filter((sec) => filteredDishes.some((d) => d.section === sec));
  }, [filteredDishes]);

  return (
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#111e18]">
        <div className="relative min-h-[240px] sm:min-h-[260px] flex flex-col justify-end p-6 sm:p-8">
          {!heroImgErr ? (
            <img
              src={heroTableImg}
              alt="Tavola natalizia del 6 dicembre apparecchiata a lume di candela"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgErr(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#193025] to-[#0b1410]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1410] via-[#0b1410]/75 to-[#0b1410]/25" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#f0d79a] mb-2">
                Domenica 6 dicembre 2026 · Ricordati le pantofole
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#f3ecdc] leading-[1.06]">
                Ciao {firstName(user.displayName)}, scegliamo il <em className="italic text-[#f0d79a]">menu insieme</em>
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#d5dfd8] max-w-xl leading-relaxed">
                Vota le portate, segna in un tocco cosa porti o aggiungi una nuova proposta per la tavolata.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAddDish()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Aggiungi piatto</span>
              </button>
              <button
                type="button"
                onClick={onGoToGuests}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0b1410]/75 border border-white/20 text-sm font-medium text-[#f3ecdc] hover:bg-[#111e18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {myGuest
                  ? myGuest.rsvp === 'yes'
                    ? 'Presenza confermata'
                    : myGuest.rsvp === 'maybe'
                      ? 'Presenza: in forse'
                      : 'Non riesco'
                  : 'Conferma presenza'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Riepilogo pranzo">
        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-4 sm:p-5">
          <p className="text-xs text-[#98ab9f] mb-1">Copertura menu</p>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display text-2xl sm:text-3xl text-[#f0d79a] tabular-nums">
              {loading ? '–' : `${assignedDishes}/${totalDishes}`}
            </p>
            <span className="text-xs font-semibold text-[#8ee0b2] tabular-nums">
              {loading ? '' : `${coveragePct}%`}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#5fbf8a] transition-all duration-500"
              style={{ width: `${coveragePct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-4 sm:p-5">
          <p className="text-xs text-[#98ab9f] mb-1">Porti tu</p>
          <p className="font-display text-2xl sm:text-3xl text-[#f3ecdc] tabular-nums">
            {loading ? '–' : myDishesCount}
          </p>
          <p className="mt-1 text-xs text-[#98ab9f]">
            {myDishesCount === 1 ? 'piatto segnato' : 'piatti segnati'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-4 sm:p-5">
          <p className="text-xs text-[#98ab9f] mb-1">Ospiti confermati</p>
          <p className="font-display text-2xl sm:text-3xl text-[#f3ecdc] tabular-nums">
            {confirmedHeadcount}
          </p>
          <p className="mt-1 text-xs text-[#98ab9f]">
            su 11 invitati previsti
          </p>
        </div>

        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-4 sm:p-5">
          <p className="text-xs text-[#98ab9f] mb-1">Al 6 dicembre</p>
          <p className="font-display text-2xl sm:text-3xl text-[#f0d79a] tabular-nums">
            {days > 0 ? `${days} gg` : days === 0 ? 'Oggi' : 'Fatto'}
          </p>
          <p className="mt-1 text-xs text-[#98ab9f]">
            {days === 1 ? 'manca un giorno' : days > 1 ? 'giorni al pranzo' : 'Buon pranzo'}
          </p>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="space-y-3" aria-label="Filtri menu">
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#98ab9f] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cerca piatto, portata o chi lo porta…"
              aria-label="Cerca nel menu"
              className="w-full min-h-[44px] pl-10 pr-9 rounded-xl bg-[#111e18] border border-white/12 text-sm text-[#f3ecdc] placeholder:text-[#98ab9f]/65 focus:border-[#d8b46a] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Cancella ricerca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#98ab9f] hover:text-[#f3ecdc] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-xl bg-[#111e18] border border-white/10 overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="Filtro stato piatti"
          >
            {(
              [
                ['all', 'Tutti'],
                ['free', 'Da assegnare'],
                ['mine', 'I miei'],
                ['top', 'Più votati'],
              ] as [DishFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filter === id}
                onClick={() => setFilter(id)}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === id
                    ? 'bg-[#f3ecdc] text-[#0b1410]'
                    : 'text-[#98ab9f] hover:text-[#f3ecdc]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Section jump tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(['Tutte', ...SECTIONS] as const).map((sec) => {
            const count =
              sec === 'Tutte'
                ? dishes.length
                : dishes.filter((d) => d.section === sec).length;
            const active = selectedSection === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSection(sec)}
                className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#d8b46a]/15 border-[#d8b46a]/60 text-[#f0d79a]'
                    : 'bg-transparent border-white/10 text-[#98ab9f] hover:text-[#f3ecdc] hover:border-white/20'
                }`}
              >
                {sec} · {count}
              </button>
            );
          })}
        </div>
      </section>

      {/* Dishes content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-[#111e18] border border-white/10 p-5 animate-pulse space-y-3"
            >
              <div className="h-5 w-2/3 rounded bg-white/10" />
              <div className="h-4 w-1/2 rounded bg-white/8" />
              <div className="h-10 w-full rounded-xl bg-white/6 mt-4" />
            </div>
          ))}
        </div>
      ) : dishes.length === 0 ? (
        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-10 text-center">
          <Utensils className="w-8 h-8 text-[#d8b46a] mx-auto mb-3" />
          <h2 className="text-2xl font-medium text-[#f3ecdc] mb-2">
            Il menu è pronto per essere caricato
          </h2>
          <p className="text-sm text-[#98ab9f] max-w-md mx-auto mb-6">
            Carica in un clic tutti i piatti ufficiali del 6 dicembre (con le assegnazioni di partenza M&amp;E, F&amp;D, M&amp;M, G&amp;E, L).
          </p>
          <button
            type="button"
            onClick={() => void onSyncSeed()}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors cursor-pointer"
          >
            Carica il menu del 6 dicembre
          </button>
        </div>
      ) : activeSections.length === 0 ? (
        <div className="rounded-2xl bg-[#111e18] border border-white/10 p-10 text-center">
          <p className="text-base text-[#f3ecdc] font-medium mb-1">
            Nessun piatto corrisponde ai filtri selezionati
          </p>
          <p className="text-sm text-[#98ab9f] mb-5">
            Prova a rimuovere la ricerca o a cambiare filtro.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSelectedSection('Tutte');
              setSearch('');
            }}
            className="min-h-[42px] px-5 rounded-xl border border-white/15 text-sm font-medium text-[#f3ecdc] hover:bg-white/5 transition-colors cursor-pointer"
          >
            Mostra tutti i piatti
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {activeSections.map((sec) => {
            const list = filteredDishes.filter((d) => d.section === sec);
            const secCovered = list.filter((d) => Object.keys(d.bringers || {}).length > 0).length;

            return (
              <section key={sec} className="space-y-4">
                <div className="flex items-center gap-4">
                  <h2 className="text-2xl sm:text-3xl font-medium text-[#f3ecdc] whitespace-nowrap shrink-0">
                    {sec}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-[#d8b46a]/45 to-transparent" />
                  <span className="text-xs text-[#98ab9f] tabular-nums whitespace-nowrap shrink-0">
                    {secCovered}/{list.length} assegnati
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenAddDish(sec)}
                    aria-label={`Aggiungi piatto in ${sec}`}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-semibold text-[#f0d79a] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + Aggiungi
                  </button>
                </div>

                {/* Editorial visual highlight for centerpiece courses */}
                {sec === 'Portata principale' && selectedSection === 'Tutte' && !search && filter === 'all' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-2xl overflow-hidden bg-[#111e18] border border-white/10">
                    <div className="lg:col-span-5 relative min-h-[190px] bg-[#16271f]">
                      {!bagnaImgErr ? (
                        <img
                          src={bagnaCaudaImg}
                          alt="Fujòt di terracotta con bagna cauda fumante e verdure invernali piemontesi"
                          referrerPolicy="no-referrer"
                          onError={() => setBagnaImgErr(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-6">
                          <Utensils className="w-8 h-8 text-[#d8b46a]" />
                        </div>
                      )}
                    </div>
                    <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-center">
                      <p className="text-xs font-semibold text-[#d8b46a] mb-1">
                        Piatto simbolo del 6 dicembre
                      </p>
                      <h3 className="text-2xl font-medium text-[#f3ecdc] mb-2">
                        Bagna cauda &amp; Fonduta al centro tavola
                      </h3>
                      <p className="text-sm text-[#98ab9f] leading-relaxed">
                        Accompagnate da patate bollite, peperoni al forno, verza, finocchio, sedano, carne cruda e crostini croccanti. Controlla qui sotto quali verdure sono ancora libere da portare.
                      </p>
                    </div>
                  </div>
                )}

                {sec === 'Dolci' && selectedSection === 'Tutte' && !search && filter === 'all' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-2xl overflow-hidden bg-[#111e18] border border-white/10">
                    <div className="lg:col-span-5 relative min-h-[180px] bg-[#16271f]">
                      {!panettoneImgErr ? (
                        <img
                          src={panettoneImg}
                          alt="Panettone artigianale servito con crema al mascarpone a lume di candela"
                          referrerPolicy="no-referrer"
                          onError={() => setPanettoneImgErr(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-6">
                          <Utensils className="w-8 h-8 text-[#d8b46a]" />
                        </div>
                      )}
                    </div>
                    <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-center">
                      <p className="text-xs font-semibold text-[#d8b46a] mb-1">
                        Gran finale delle feste
                      </p>
                      <h3 className="text-2xl font-medium text-[#f3ecdc] mb-2">
                        Panettone, Pandoro e Crema
                      </h3>
                      <p className="text-sm text-[#98ab9f] leading-relaxed">
                        Il trittico classico delle feste è già coperto da L — se vuoi aggiungere torrone, frutta secca o un dolce fatto in casa, usa il tasto “+ Aggiungi”.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {list.map((dish) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      user={user}
                      isTopLoved={bestLikes >= 2 && getLikes(dish) === bestLikes}
                      onToggleBring={onToggleBring}
                      onReact={onReact}
                      onAddNote={onAddNote}
                      onDeleteNote={onDeleteNote}
                      onEdit={onEditDish}
                      onDelete={onDeleteDish}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
