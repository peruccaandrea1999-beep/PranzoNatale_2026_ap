import type { Timestamp } from 'firebase/firestore';

export type Section =
  | 'Pane'
  | 'Antipasti'
  | 'Portata principale'
  | 'Dolci'
  | 'Bevande & Vini';

export type DietaryOption =
  | ''
  | 'Vegetariano'
  | 'Senza glutine'
  | 'Senza lattosio'
  | 'Vegano';

export type ReactionValue = 'up' | 'down';

export interface DishNote {
  uid: string;
  name: string;
  text: string;
  ts: number;
}

export interface Dish {
  id: string;
  eventId: 'natale-2026';
  name: string;
  section: Section;
  order: number;
  quantity: string;
  dietary: DietaryOption;
  bringers: Record<string, string>;
  reactions: Record<string, ReactionValue>;
  notes: Record<string, DishNote>;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface Poll {
  id: string;
  eventId: 'natale-2026';
  question: string;
  options: string[];
  votes: Record<string, number>;
  closed: boolean;
  createdBy: string;
  createdByName: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type RsvpStatus = 'yes' | 'maybe' | 'no';

export interface Guest {
  id: string;
  eventId: 'natale-2026';
  uid: string;
  displayName: string;
  photoURL: string;
  rsvp: RsvpStatus;
  partySize: number;
  dietaryNotes: string;
  bringingSlippers: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface MenuMeta {
  version: number;
  updatedBy: string;
  updatedAt?: Timestamp | null;
}

export type ActiveTab = 'menu' | 'guests' | 'polls' | 'settings';
export type DishFilter = 'all' | 'free' | 'mine' | 'top';

export interface ToastItem {
  id: string;
  message: string;
  variant: 'info' | 'success' | 'error';
}
