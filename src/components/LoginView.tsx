import { useState } from 'react';
import { ArrowRight, Calendar, Users, Utensils } from 'lucide-react';
import { daysUntilLunch } from '../constants/menuSeed';
import heroTableImg from '../assets/images/hero_christmas_table_1796027265391.jpg';

interface LoginViewProps {
  onLogin: () => Promise<void>;
  loading: boolean;
}

export function LoginView({ onLogin, loading }: LoginViewProps) {
  const [imgError, setImgError] = useState(false);
  const days = daysUntilLunch();

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-8 border-b border-white/10">
        <span className="font-display text-lg font-medium tracking-tight text-[#f3ecdc] whitespace-nowrap shrink-0">
          Pranzo del 6 dicembre
        </span>
        <span className="hidden sm:inline text-sm text-[#98ab9f] whitespace-nowrap shrink-0">
          Natale 2026
        </span>
        <button
          type="button"
          onClick={onLogin}
          disabled={loading}
          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {loading ? 'Accesso…' : 'Accedi'}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10 lg:py-16 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch w-full">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#d8b46a] mb-4">
              Domenica 6 dicembre 2026 · Tavola di Natale
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] font-medium text-[#f3ecdc] mb-5">
              Un menu <em className="italic text-[#f0d79a]">fatto insieme</em>, in tempo reale.
            </h1>
            <p className="text-base text-[#98ab9f] leading-relaxed max-w-xl mb-8">
              Vota i piatti della tradizione, segna in un tocco cosa porti, condividi note su allergie o abbinamenti e conferma la tua presenza.
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-10">
              <button
                type="button"
                onClick={onLogin}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-xl bg-[#d8b46a] text-[#1d1405] font-semibold text-sm hover:bg-[#f0d79a] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? 'Collegamento con Google…' : 'Accedi con Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-sm text-[#f0d79a]/90 font-medium">
                Ricordati le pantofole
              </span>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-[#98ab9f] mb-1">
                  <Calendar className="w-3.5 h-3.5 text-[#d8b46a]" />
                  <span>Conto alla rovescia</span>
                </div>
                <p className="font-display text-2xl text-[#f3ecdc] tabular-nums">
                  {days > 0 ? `${days} gg` : days === 0 ? 'Oggi' : 'Fatto'}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-[#98ab9f] mb-1">
                  <Users className="w-3.5 h-3.5 text-[#d8b46a]" />
                  <span>Tavolata</span>
                </div>
                <p className="font-display text-2xl text-[#f3ecdc] tabular-nums">11 ospiti</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-[#98ab9f] mb-1">
                  <Utensils className="w-3.5 h-3.5 text-[#d8b46a]" />
                  <span>Portate</span>
                </div>
                <p className="font-display text-2xl text-[#f3ecdc] tabular-nums">5 sezioni</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/10 min-h-[300px] lg:min-h-[460px] bg-[#111e18]">
            {!imgError ? (
              <img
                src={heroTableImg}
                alt="Tavola natalizia illuminata da candele con pane artigianale, vino rosso e rametti di rosmarino"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#16271f] to-[#0b1410] text-center">
                <Utensils className="w-10 h-10 text-[#d8b46a] mb-3" />
                <p className="font-display text-2xl text-[#f3ecdc]">Pranzo del 6 dicembre</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1410]/85 via-[#0b1410]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="text-xs font-medium text-[#f0d79a] mb-1">
                Tradizione piemontese · Bagna cauda &amp; Fonduta
              </p>
              <p className="text-sm text-[#f3ecdc]/90 leading-relaxed">
                Ogni modifica al menu, ai voti e alle assegnazioni si aggiorna in diretta per tutti gli invitati.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 py-6 text-center text-xs text-[#98ab9f]/80 border-t border-white/10">
        © 2026 AP Studio · Pranzo del 6 dicembre
      </footer>
    </div>
  );
}
