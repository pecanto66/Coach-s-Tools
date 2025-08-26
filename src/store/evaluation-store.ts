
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

// The key will be a unique identifier for a specific test, e.g., "formationBase_Vitesse-10m"
export type EvaluationStateData = {
  [testKey: string]: TestData[];
};

type EvaluationState = {
  data: EvaluationStateData;
  __hydrated: boolean;
  setHydrated: () => void;
  getTestData: (testKey: string) => TestData[] | undefined;
  setTestData: (testKey: string, data: TestData[]) => void;
  setAllData: (data: EvaluationStateData) => void;
};

export const useEvaluationStore = create<EvaluationState>()(
  persist(
    (set, get) => ({
      data: {},
      __hydrated: false,
      setHydrated: () => set({ __hydrated: true }),
      getTestData: (testKey) => {
        return get().data[testKey];
      },
      setTestData: (testKey, data) => {
        set((state) => ({
          data: {
            ...state.data,
            [testKey]: data,
          },
        }));
      },
      setAllData: (data) => set({ data }),
    }),
    {
      name: 'evaluation-storage-v4', // new version for new data structure
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) state.setHydrated();
      },
    }
  )
);
