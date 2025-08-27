
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { z } from 'zod';

const exerciseSheetSchema = z.object({
    id: z.string().optional(),
    exerciseNumber: z.string().optional(),
    exerciseType: z.string().optional(),
    date: z.date().optional(),
    club: z.string().optional(),
    category: z.string().optional(),
    lieu: z.string().optional(),
    creneau: z.string().optional(),
    duree: z.string().optional(),
    series: z.string().optional(),
    repetitions: z.string().optional(),
    recuperation: z.string().optional(),
    effectif: z.string().optional(),
    materiel: z.string().optional(),
    themes: z.string().optional(),
    objectifs: z.string().optional(),
    partieSeance: z.string().optional(),
    charge: z.string().optional(),
    contenu: z.string().optional(),
    schema: z.string().optional(),
    observations: z.string().optional(),
});

export type ExerciseSheetData = z.infer<typeof exerciseSheetSchema>;

const defaultSheetData: ExerciseSheetData = {
    id: 'current-sheet',
    exerciseNumber: '',
    exerciseType: '',
    date: undefined,
    club: '',
    category: '',
    lieu: '',
    creneau: '',
    duree: '',
    series: '',
    repetitions: '',
    recuperation: '',
    effectif: '',
    materiel: '',
    themes: '',
    objectifs: '',
    partieSeance: '',
    charge: '',
    contenu: '',
    schema: '',
    observations: '',
};

type ExerciseSheetState = {
    sheetData: ExerciseSheetData;
    __hydrated: boolean;
    setHydrated: () => void;
    setSheetData: (data: ExerciseSheetData) => void;
    reset: () => void;
};

export const useExerciseSheetStore = create<ExerciseSheetState>()(
    persist(
        (set) => ({
            sheetData: defaultSheetData,
            __hydrated: false,
            setHydrated: () => set({ __hydrated: true }),
            setSheetData: (data) => set({ sheetData: data }),
            reset: () => set({ sheetData: { ...defaultSheetData, date: new Date() } }),
        }),
        {
            name: 'exercise-sheet-storage',
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                if (state) state.setHydrated();
            },
        }
    )
);
