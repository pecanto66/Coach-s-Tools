
'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type SeancePart = {
  id: number;
  type: 'PARTIE PREPARATOIRE' | 'PARTIE PRINCIPALE' | 'PARTIE FINALE';
  exercise?: string;
  objectifs: string;
  contenu: string;
  dosage: string;
  schema?: string;
  observations: string;
};

type SeanceState = {
  seanceParts: SeancePart[];
  __hydrated: boolean;
  setHydrated: () => void;
  setSeanceParts: (parts: SeancePart[]) => void;
  addPart: (type: SeancePart['type']) => void;
  updatePart: (id: number, updatedData: Partial<Omit<SeancePart, 'id'>>) => void;
  removePart: (id: number) => void;
  reset: () => void;
};

const initialParts: SeancePart[] = [
    { id: 1, type: 'PARTIE PREPARATOIRE', exercise: '1', objectifs: '', contenu: '', dosage: '', observations: '', schema: '' },
    { id: 2, type: 'PARTIE PRINCIPALE', exercise: '1', objectifs: '', contenu: '', dosage: '', observations: '', schema: '' },
    { id: 3, type: 'PARTIE FINALE', exercise: '1', objectifs: '', contenu: '', dosage: '', observations: '', schema: '' },
];

const findLastIndex = <T,>(array: T[], predicate: (value: T, index: number, obj: T[]) => unknown): number => {
    let l = array.length;
    while (l--) {
      if (predicate(array[l], l, array)) return l;
    }
    return -1;
};

export const useSeanceStore = create<SeanceState>()(
    persist(
        (set, get) => ({
            seanceParts: initialParts,
            __hydrated: false,
            setHydrated: () => set({ __hydrated: true }),
            setSeanceParts: (parts) => set({ seanceParts: parts }),
            addPart: (type) => {
                const newPart: SeancePart = {
                    id: Date.now(),
                    type: type,
                    objectifs: '',
                    contenu: '',
                    dosage: '',
                    observations: '',
                    exercise: '1',
                    schema: '',
                };

                set(state => {
                    const seanceParts = state.seanceParts;
                    const lastIndex = findLastIndex(seanceParts, (p) => p.type === type);
                    const newParts = [...seanceParts];

                    if (lastIndex !== -1) {
                        newParts.splice(lastIndex + 1, 0, newPart);
                    } else {
                        if (type === 'PARTIE PREPARATOIRE') newParts.unshift(newPart);
                        else if (type === 'PARTIE FINALE') newParts.push(newPart);
                        else {
                            const prepIndex = findLastIndex(newParts, p => p.type === 'PARTIE PREPARATOIRE');
                            newParts.splice(prepIndex + 1, 0, newPart);
                        }
                    }
                    return { seanceParts: newParts };
                })
            },
            updatePart: (id, updatedData) =>
                set((state) => ({
                    seanceParts: state.seanceParts.map((part) =>
                        part.id === id ? { ...part, ...updatedData } : part
                    ),
                })),
            removePart: (id) =>
                set((state) => ({
                    seanceParts: state.seanceParts.filter((part) => part.id !== id),
                })),
            reset: () => set({ seanceParts: initialParts }),
        }),
        {
            name: 'seance-storage',
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                state?.setHydrated();
            },
        }
    )
);

