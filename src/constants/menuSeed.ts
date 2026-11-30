import type { DietaryOption, Section } from '../types';

export const EVENT_ID = 'natale-2026' as const;
export const MENU_VERSION = 3;
export const ADMIN_EMAIL = 'peruccaandrea1999@gmail.com';

export const SECTIONS: Section[] = [
  'Pane',
  'Antipasti',
  'Portata principale',
  'Dolci',
  'Bevande & Vini',
];

export const DIETARY_OPTIONS: DietaryOption[] = [
  '',
  'Vegetariano',
  'Senza glutine',
  'Senza lattosio',
  'Vegano',
];

export interface SeedDishSpec {
  name: string;
  section: Section;
  tag?: string;
  quantity?: string;
  dietary?: DietaryOption;
}

export const OFFICIAL_SEED: SeedDishSpec[] = [
  // Pane
  { name: 'Pane / taralli / grissini', section: 'Pane', quantity: 'Per tutta la tavola' },

  // Antipasti
  { name: '2 torte salate', section: 'Antipasti', tag: 'M&E', quantity: '2 teglie' },
  { name: '2 pinse (sugo e burrata)', section: 'Antipasti', tag: 'F&D', quantity: '2 pinse', dietary: 'Vegetariano' },
  { name: 'Vol-au-vent', section: 'Antipasti', tag: 'F&D' },
  { name: 'Affettati (crudo, cotto, mortadella, salame)', section: 'Antipasti', dietary: 'Senza glutine' },
  { name: 'Tomini', section: 'Antipasti', tag: 'M&M', dietary: 'Vegetariano' },
  { name: 'Formaggi', section: 'Antipasti', dietary: 'Vegetariano' },
  { name: "Sotto aceto / sott'olio", section: 'Antipasti', dietary: 'Vegano' },

  // Portata principale
  { name: 'Bagna cauda (acciughe, aglio)', section: 'Portata principale', tag: 'G&E', quantity: 'Piatto centrale', dietary: 'Senza glutine' },
  { name: 'Carne cruda', section: 'Portata principale', dietary: 'Senza glutine' },
  { name: 'Patate bollite', section: 'Portata principale', tag: 'F&D', dietary: 'Vegano' },
  { name: 'Peperoni al forno', section: 'Portata principale', dietary: 'Vegano' },
  { name: 'Verza', section: 'Portata principale', tag: 'G&E', dietary: 'Vegano' },
  { name: 'Finocchio', section: 'Portata principale', tag: 'G&E', dietary: 'Vegano' },
  { name: 'Sedano', section: 'Portata principale', dietary: 'Vegano' },
  { name: 'Fonduta di formaggio', section: 'Portata principale', tag: 'G&E', dietary: 'Vegetariano' },
  { name: 'Crostini', section: 'Portata principale', dietary: 'Vegetariano' },

  // Dolci
  { name: 'Panettone', section: 'Dolci', tag: 'L' },
  { name: 'Pandoro', section: 'Dolci', tag: 'L' },
  { name: 'Crema', section: 'Dolci', tag: 'L', dietary: 'Vegetariano' },

  // Bevande & Vini
  { name: 'Vino rosso piemontese (Barbera / Dolcetto)', section: 'Bevande & Vini', quantity: '3–4 bottiglie' },
  { name: 'Bollicine / Moscato per i dolci', section: 'Bevande & Vini', quantity: '2 bottiglie' },
  { name: 'Acqua naturale e frizzante', section: 'Bevande & Vini' },
];

export const normText = (t: string): string =>
  String(t)
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export const slugifyDish = (t: string): string =>
  normText(t).replace(/ /g, '-').slice(0, 64) || 'piatto';

export const tagKey = (t: string): string =>
  'tag_' + t.replace(/[^A-Za-z0-9]/g, '');

export const firstName = (name?: string | null): string => {
  const clean = (name || 'Ospite').trim();
  return clean.split(/\s+/)[0] || 'Ospite';
};

export const initialOf = (name?: string | null): string =>
  ((name || '?').trim()[0] || '?').toUpperCase();

export const daysUntilLunch = (): number => {
  const target = new Date(2026, 11, 6);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86400000);
};
