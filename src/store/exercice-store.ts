
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { z } from 'zod';

// We accept string for date persistence, but will work with Date objects in the app
const exerciseSheetSchema = z.object({
    id: z.string().optional(),
    exerciseNumber: z.string().optional(),
    exerciseType: z.string().optional(),
    date: z.union([z.date(), z.string()]).optional(),
    club: z.string().optional(),
    category: z.string().optional(),
    lieu: z.string().optional(),
    creneau: z.string().optional(),
    duree: z.string().optional(),
    series: z.string().optional(),
    repetitions: z.string().optional(),
    recuperation: z.string().optional(),
    effectif: z.string().optional(),
    materiel: z.array(z.string()).optional(),
    themes: z.string().optional(),
    objectifs: z.string().optional(),
    partieSeance: z.string().optional(),
    charge: z.string().optional(),
    contenu: z.string().optional(),
    schema: z.string().optional(),
    observations: z.string().optional(),
});

export type ExerciseSheetData = z.infer<typeof exerciseSheetSchema>;

const defaultSheetData: Omit<ExerciseSheetData, 'date' | 'materiel'> & { date?: Date, materiel?: string[] } = {
    id: 'current-sheet',
    exerciseNumber: '',
    exerciseType: '',
    date: new Date(),
    club: '',
    category: '',
    lieu: '',
    creneau: '',
    duree: '',
    series: '',
    repetitions: '',
    recuperation: '',
    effectif: '',
    materiel: [],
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
    setSheetData: (data: Partial<ExerciseSheetData>) => void;
    reset: () => void;
};

export const useExerciseSheetStore = create<ExerciseSheetState>()(
    persist(
        (set) => ({
            sheetData: defaultSheetData,
            __hydrated: false,
            setHydrated: () => set({ __hydrated: true }),
            setSheetData: (data) => set(state => ({ 
                sheetData: {
                    ...state.sheetData,
                    ...data,
                    // Ensure date is a Date object when setting data
                    date: data.date ? new Date(data.date) : state.sheetData.date,
                }
            })),
            reset: () => set({ sheetData: { ...defaultSheetData, date: new Date(), materiel: [] } }),
        }),
        {
            name: 'exercise-sheet-storage-v3', // version bump for new materiel format
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                if (state) {
                    // When rehydrating, ensure the date string from storage is converted to a Date object
                    const savedDate = state.sheetData.date;
                    state.setSheetData({
                        ...state.sheetData,
                        date: savedDate ? new Date(savedDate) : new Date(),
                        materiel: state.sheetData.materiel || []
                    });
                    state.setHydrated();
                }
            },
        }
    )
);
