
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type TestData = {
  id: string; // Unique ID for the row, e.g., `${playerId}-${timestamp}` or manual
  playerId: string; // From PlayerStore, empty for manual entries
  nom: string;
  prenom: string;
  test1: string | number;
  date1: string;
  test2: string | number;
  date2: string;
  moyenne: string | number;
};

export type TestCategory = 'formationBase' | 'preFormation' | 'formation' | 'performance';

type EvaluationStateData = {
  [key in TestCategory]?: TestData[];
};

type EvaluationState = {
  data: EvaluationStateData;
  __hydrated: boolean;
  setHydrated: () => void;
  setData: (category: TestCategory, data: TestData[]) => void;
};

export const useEvaluationStore = create<EvaluationState>()(
  persist(
    (set) => ({
      data: {
        formationBase: [],
        preFormation: [],
        formation: [],
        performance: [],
      },
      __hydrated: false,
      setHydrated: () => set({ __hydrated: true }),
      setData: (category, data) => {
        set((state) => ({
          data: {
            ...state.data,
            [category]: data,
          },
        }));
      },
    }),
    {
      name: 'evaluation-storage-v3', // new version for new data structure
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) state.setHydrated();
      },
    }
  )
);
