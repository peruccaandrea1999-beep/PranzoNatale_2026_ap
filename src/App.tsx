import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  BarChart3,
  Plus,
  Settings,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { DishModal } from './components/DishModal';
import { GuestsShoppingTab } from './components/GuestsShoppingTab';
import { LoginView } from './components/LoginView';
import { MenuTab } from './components/MenuTab';
import { PollsTab } from './components/PollsTab';
import { SettingsTab } from './components/SettingsTab';
import { ToastStack } from './components/Toast';
import { EVENT_ID, SECTIONS } from './constants/menuSeed';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  auth,
  db,
  formatFriendlyError,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import {
  addDishNote,
  createDish,
  createPoll,
  deleteDishNote,
  removeDish,
  removePoll,
  saveGuestRsvp,
  syncOfficialMenu,
  toggleBringDish,
  toggleClosePoll,
  toggleReaction,
  updateDishDetails,
  votePoll,
} from './lib/firestoreActions';
import type {
  ActiveTab,
  DietaryOption,
  Dish,
  Guest,
  Poll,
  ReactionValue,
  RsvpStatus,
  Section,
  ToastItem,
} from './types';

const VALID_TABS: ActiveTab[] = ['menu', 'guests', 'polls', 'settings'];

function getTabFromHash(): ActiveTab {
  const hash = window.location.hash.replace('#', '') as ActiveTab;
  return VALID_TABS.includes(hash) ? hash : 'menu';
}

export function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState<ActiveTab>(getTabFromHash);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);

  const [dishesReady, setDishesReady] = useState(false);
  const [pollsReady, setPollsReady] = useState(false);
  const [metaReady, setMetaReady] = useState(false);
  const [metaVersion, setMetaVersion] = useState(0);

  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [defaultModalSection, setDefaultModalSection] = useState<Section>('Antipasti');

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const autoSeedAttempted = useRef(false);
  const pwa = usePWAInstall();

  const pushToast = useCallback(
    (message: string, variant: ToastItem['variant'] = 'info') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((next: ActiveTab) => {
    setTab(next);
    if (window.location.hash !== `#${next}`) {
      window.location.hash = next;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHash = () => setTab(getTabFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (!u) {
        setDishes([]);
        setPolls([]);
        setGuests([]);
        setDishesReady(false);
        setPollsReady(false);
        setMetaReady(false);
        setMetaVersion(0);
        autoSeedAttempted.current = false;
      }
    });
    return unsub;
  }, []);

  // Firestore real-time listeners (strictly gated on authReady && user)
  useEffect(() => {
    if (!authReady || !user) return;

    const dishesQ = query(
      collection(db, 'dishes'),
      where('eventId', '==', EVENT_ID)
    );
    const unsubDishes = onSnapshot(
      dishesQ,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Dish, 'id'>) }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setDishes(list);
        setDishesReady(true);
      },
      (err) => {
        setDishesReady(true);
        try {
          handleFirestoreError(err, OperationType.LIST, 'dishes');
        } catch (wrapped) {
          pushToast(formatFriendlyError(wrapped), 'error');
        }
      }
    );

    const pollsQ = query(
      collection(db, 'polls'),
      where('eventId', '==', EVENT_ID)
    );
    const unsubPolls = onSnapshot(
      pollsQ,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Poll, 'id'>) }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? 0;
            const tb = b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
        setPolls(list);
        setPollsReady(true);
      },
      (err) => {
        setPollsReady(true);
        try {
          handleFirestoreError(err, OperationType.LIST, 'polls');
        } catch (wrapped) {
          pushToast(formatFriendlyError(wrapped), 'error');
        }
      }
    );

    const guestsQ = query(
      collection(db, 'guests'),
      where('eventId', '==', EVENT_ID)
    );
    const unsubGuests = onSnapshot(
      guestsQ,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Guest, 'id'>) }))
          .sort((a, b) => a.displayName.localeCompare(b.displayName, 'it'));
        setGuests(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'guests');
        } catch (wrapped) {
          pushToast(formatFriendlyError(wrapped), 'error');
        }
      }
    );

    const unsubMeta = onSnapshot(
      doc(db, 'meta', 'menu'),
      (snap) => {
        setMetaVersion(snap.exists() ? Number(snap.data().version || 0) : 0);
        setMetaReady(true);
      },
      (err) => {
        setMetaReady(true);
        try {
          handleFirestoreError(err, OperationType.GET, 'meta/menu');
        } catch {
          // Non-fatal if meta doc is unreadable before initial seed
        }
      }
    );

    return () => {
      unsubDishes();
      unsubPolls();
      unsubGuests();
      unsubMeta();
    };
  }, [authReady, user, pushToast]);

  // Auto-seed the official menu on first visit when database is empty
  useEffect(() => {
    if (
      !user ||
      !dishesReady ||
      !metaReady ||
      autoSeedAttempted.current ||
      dishes.length > 0 ||
      metaVersion > 0
    ) {
      return;
    }
    autoSeedAttempted.current = true;
    void syncOfficialMenu(user, [])
      .then(() => pushToast('Menu ufficiale del 6 dicembre caricato', 'success'))
      .catch((err) => pushToast(formatFriendlyError(err), 'error'));
  }, [user, dishesReady, metaReady, dishes.length, metaVersion, pushToast]);

  const handleLogin = async () => {
    if (loginBusy) return;
    setLoginBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast('Accesso effettuato', 'success');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      pushToast('Disconnesso dall’account', 'info');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleToggleBring = async (dish: Dish) => {
    if (!user) return;
    try {
      const nowMine = await toggleBringDish(dish, user);
      pushToast(
        nowMine
          ? `Segnato: porti tu "${dish.name}"`
          : `Rimosso "${dish.name}" dai tuoi piatti`,
        'success'
      );
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleReact = async (dish: Dish, reaction: ReactionValue) => {
    if (!user) return;
    try {
      await toggleReaction(dish, user, reaction);
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleAddNote = async (dish: Dish, text: string) => {
    if (!user) return;
    try {
      await addDishNote(dish, user, text);
      pushToast('Nota aggiunta', 'success');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleDeleteNote = async (dish: Dish, noteId: string) => {
    try {
      await deleteDishNote(dish, noteId);
      pushToast('Nota eliminata', 'info');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleSaveDishModal = async (payload: {
    name: string;
    section: Section;
    quantity: string;
    dietary: DietaryOption;
    bringItMyself: boolean;
  }) => {
    if (!user) return;
    try {
      if (editingDish) {
        await updateDishDetails(editingDish.id, payload);
        pushToast('Piatto aggiornato', 'success');
      } else {
        await createDish(user, payload);
        pushToast(`"${payload.name}" aggiunto al menu`, 'success');
      }
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
      throw err;
    }
  };

  const handleDeleteDish = async (dish: Dish) => {
    try {
      await removeDish(dish.id);
      pushToast(`"${dish.name}" eliminato`, 'info');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleSyncSeed = async () => {
    if (!user) return;
    try {
      const res = await syncOfficialMenu(user, dishes);
      pushToast(
        res.created > 0
          ? `Menu aggiornato (${res.created} piatti aggiunti)`
          : 'Menu ufficiale già allineato',
        'success'
      );
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleCreatePoll = async (question: string, options: string[]) => {
    if (!user) return;
    try {
      await createPoll(user, question, options);
      pushToast('Sondaggio pubblicato', 'success');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleVotePoll = async (poll: Poll, optionIndex: number) => {
    if (!user) return;
    try {
      await votePoll(poll, user, optionIndex);
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleToggleClosePoll = async (poll: Poll) => {
    try {
      await toggleClosePoll(poll);
      pushToast(poll.closed ? 'Sondaggio riaperto' : 'Sondaggio chiuso', 'info');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleDeletePoll = async (pollId: string) => {
    try {
      await removePoll(pollId);
      pushToast('Sondaggio eliminato', 'info');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleSaveRsvp = async (input: {
    displayName: string;
    rsvp: RsvpStatus;
    partySize: number;
    dietaryNotes: string;
    bringingSlippers: boolean;
  }) => {
    if (!user) return;
    const existing = guests.find((g) => g.uid === user.uid);
    try {
      await saveGuestRsvp(user, existing, input);
      pushToast('Presenza salvata', 'success');
    } catch (err) {
      pushToast(formatFriendlyError(err), 'error');
    }
  };

  const handleCopySummary = async () => {
    const lines: string[] = [
      'PRANZO DEL 6 DICEMBRE 2026',
      'Ricordatevi le pantofole!',
      '',
    ];

    const confirmed = guests.filter((g) => g.rsvp === 'yes');
    if (confirmed.length > 0) {
      const totalSeats = confirmed.reduce((s, g) => s + (g.partySize || 1), 0);
      lines.push(`CONFERMATI (${totalSeats} posti): ${confirmed.map((g) => g.displayName).join(', ')}`);
      lines.push('');
    }

    for (const sec of SECTIONS) {
      const items = dishes.filter((d) => d.section === sec);
      if (items.length === 0) continue;
      lines.push(`— ${sec.toUpperCase()} —`);
      for (const item of items) {
        const who = Object.values(item.bringers || {});
        const assignee = who.length > 0 ? who.join(', ') : 'DA ASSEGNARE';
        lines.push(`• ${item.name} → ${assignee}`);
      }
      lines.push('');
    }

    const free = dishes.filter((d) => Object.keys(d.bringers || {}).length === 0);
    if (free.length > 0) {
      lines.push(`MANCANO ANCORA (${free.length}): ${free.map((d) => d.name).join(', ')}`);
    } else {
      lines.push('Tutti i piatti del menu sono coperti!');
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      pushToast('Riepilogo copiato: pronto da incollare su WhatsApp', 'success');
    } catch {
      pushToast('Impossibile accedere agli appunti su questo browser', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-2xl text-[#f3ecdc]">Pranzo del 6 dicembre</p>
          <p className="text-sm text-[#98ab9f]">Caricamento del menu…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginView onLogin={handleLogin} loading={loginBusy} />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const navItems: { id: ActiveTab; label: string; shortLabel: string; icon: typeof UtensilsCrossed }[] = [
    { id: 'menu', label: 'Menu', shortLabel: 'Menu', icon: UtensilsCrossed },
    { id: 'guests', label: 'Ospiti & Spesa', shortLabel: 'Ospiti', icon: Users },
    { id: 'polls', label: 'Sondaggi', shortLabel: 'Sondaggi', icon: BarChart3 },
    { id: 'settings', label: 'Impostazioni', shortLabel: 'Profilo', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-12">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#0b1410]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          <a
            href="#menu"
            onClick={(e) => {
              e.preventDefault();
              navigate('menu');
            }}
            className="font-display text-lg font-medium text-[#f3ecdc] tracking-tight whitespace-nowrap shrink-0"
          >
            Pranzo del 6 dicembre
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="Navigazione principale"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={tab === item.id ? 'page' : undefined}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  tab === item.id
                    ? 'text-[#f0d79a] border-[#d8b46a]'
                    : 'text-[#98ab9f] border-transparent hover:text-[#f3ecdc]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              setEditingDish(null);
              setDefaultModalSection('Antipasti');
              setDishModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#d8b46a] text-[#1d1405] text-xs sm:text-sm font-semibold hover:bg-[#f0d79a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Aggiungi piatto</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {tab === 'menu' && (
          <MenuTab
            user={user}
            dishes={dishes}
            guests={guests}
            loading={!dishesReady}
            onOpenAddDish={(sec) => {
              setEditingDish(null);
              setDefaultModalSection(sec || 'Antipasti');
              setDishModalOpen(true);
            }}
            onEditDish={(d) => {
              setEditingDish(d);
              setDishModalOpen(true);
            }}
            onToggleBring={handleToggleBring}
            onReact={handleReact}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onDeleteDish={handleDeleteDish}
            onSyncSeed={handleSyncSeed}
            onGoToGuests={() => navigate('guests')}
          />
        )}

        {tab === 'guests' && (
          <GuestsShoppingTab
            user={user}
            dishes={dishes}
            guests={guests}
            onSaveRsvp={handleSaveRsvp}
            onToggleBring={handleToggleBring}
            onCopySummary={handleCopySummary}
          />
        )}

        {tab === 'polls' && (
          <PollsTab
            user={user}
            polls={polls}
            loading={!pollsReady}
            onCreatePoll={handleCreatePoll}
            onVote={handleVotePoll}
            onToggleClose={handleToggleClosePoll}
            onDelete={handleDeletePoll}
          />
        )}

        {tab === 'settings' && (
          <SettingsTab
            user={user}
            dishes={dishes}
            pwa={pwa}
            onSyncSeed={handleSyncSeed}
            onCopySummary={handleCopySummary}
            onLogout={handleLogout}
            onNotify={pushToast}
          />
        )}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-6 py-8 text-center text-xs text-[#98ab9f]/75 border-t border-white/8">
        © 2026 AP Studio · Pranzo del 6 dicembre
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0b1410]/95 backdrop-blur-md border-t border-white/10"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        aria-label="Navigazione mobile"
      >
        <div className="grid grid-cols-4 h-16 max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                  active ? 'text-[#f0d79a]' : 'text-[#98ab9f]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <DishModal
        open={dishModalOpen}
        editingDish={editingDish}
        defaultSection={defaultModalSection}
        onClose={() => {
          setDishModalOpen(false);
          setEditingDish(null);
        }}
        onSubmit={handleSaveDishModal}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
