import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { DIETARY_OPTIONS, SECTIONS } from '../constants/menuSeed';
import type { DietaryOption, Dish, Section } from '../types';

interface DishModalProps {
  open: boolean;
  editingDish: Dish | null;
  defaultSection?: Section;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    section: Section;
    quantity: string;
    dietary: DietaryOption;
    bringItMyself: boolean;
  }) => Promise<void>;
}

export function DishModal({
  open,
  editingDish,
  defaultSection = 'Antipasti',
  onClose,
  onSubmit,
}: DishModalProps) {
  const [name, setName] = useState('');
  const [section, setSection] = useState<Section>(defaultSection);
  const [quantity, setQuantity] = useState('');
  const [dietary, setDietary] = useState<DietaryOption>('');
  const [bringItMyself, setBringItMyself] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingDish) {
      setName(editingDish.name);
      setSection(editingDish.section);
      setQuantity(editingDish.quantity || '');
      setDietary(editingDish.dietary || '');
      setBringItMyself(false);
    } else {
      setName('');
      setSection(defaultSection);
      setQuantity('');
      setDietary('');
      setBringItMyself(false);
    }
  }, [open, editingDish, defaultSection]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        section,
        quantity: quantity.trim(),
        dietary,
        bringItMyself,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#111e18] border border-white/12 p-6 shadow-2xl">
        <div className="w-10 h-1.5 rounded-full bg-white/15 mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 id="dish-modal-title" className="text-2xl font-medium text-[#f3ecdc]">
            {editingDish ? 'Modifica piatto' : 'Nuovo piatto'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Chiudi finestra"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#98ab9f] hover:text-[#f3ecdc] hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="dish-name" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
              Nome del piatto
            </label>
            <input
              id="dish-name"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Es. Insalata russa fatta in casa"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-[#f3ecdc] placeholder:text-[#98ab9f]/60 text-sm focus:border-[#d8b46a] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dish-section" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
                Portata
              </label>
              <select
                id="dish-section"
                value={section}
                onChange={(e) => setSection(e.target.value as Section)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#16271f] border border-white/15 text-[#f3ecdc] text-sm focus:border-[#d8b46a] focus:outline-none"
              >
                {SECTIONS.map((sec) => (
                  <option key={sec} value={sec} className="bg-[#16271f]">
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dish-dietary" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
                Indicazione alimentare
              </label>
              <select
                id="dish-dietary"
                value={dietary}
                onChange={(e) => setDietary(e.target.value as DietaryOption)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#16271f] border border-white/15 text-[#f3ecdc] text-sm focus:border-[#d8b46a] focus:outline-none"
              >
                {DIETARY_OPTIONS.map((opt) => (
                  <option key={opt || 'none'} value={opt} className="bg-[#16271f]">
                    {opt || 'Nessuna specifica'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="dish-qty" className="block text-xs font-medium text-[#98ab9f] mb-1.5">
              Porzioni o quantità (opzionale)
            </label>
            <input
              id="dish-qty"
              type="text"
              maxLength={60}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Es. 2 bottiglie, per 11 persone, 1 teglia"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-[#f3ecdc] placeholder:text-[#98ab9f]/60 text-sm focus:border-[#d8b46a] focus:outline-none"
            />
          </div>

          {!editingDish && (
            <label className="flex items-center gap-3 pt-1 cursor-pointer select-none min-h-[44px]">
              <input
                type="checkbox"
                checked={bringItMyself}
                onChange={(e) => setBringItMyself(e.target.checked)}
                className="w-4 h-4 rounded accent-[#d8b46a]"
              />
              <span className="text-sm text-[#f3ecdc]">
                Segna subito che lo porto io
              </span>
            </label>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="min-h-[44px] px-5 py-2 rounded-xl border border-white/15 text-sm font-medium text-[#f3ecdc] hover:bg-white/5 transition-colors cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="min-h-[44px] px-6 py-2 rounded-xl bg-[#d8b46a] text-[#1d1405] text-sm font-semibold hover:bg-[#f0d79a] transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Salvataggio…' : editingDish ? 'Salva modifiche' : 'Aggiungi al menu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
