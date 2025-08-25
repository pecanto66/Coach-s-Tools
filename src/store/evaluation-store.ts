
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type TestDefinition = {
  id: string;
  name: string;
  unit: string;
  description?: string;
};

export type TestResult = {
  testId: string;
  playerId: string;
  date: string; // ISO string for date
  value: number;
};

type EvaluationState = {
  tests: TestDefinition[];
  results: TestResult[];
  __hydrated: boolean;
  setHydrated: () => void;
  
  addOrUpdateTest: (test: TestDefinition) => void;
  removeTest: (testId: string) => void;
  setTests: (tests: TestDefinition[]) => void;

  setResults: (newResults: TestResult[]) => void;
  getResultsForTest: (testId: string) => TestResult[];
};

export const useEvaluationStore = create<EvaluationState>()(
  persist(
    (set, get) => ({
      tests: [],
      results: [],
      __hydrated: false,
      setHydrated: () => set({ __hydrated: true }),

      addOrUpdateTest: (test) => {
        const existingTests = get().tests;
        const testIndex = existingTests.findIndex(t => t.id === test.id);
        if (testIndex > -1) {
          const updatedTests = [...existingTests];
          updatedTests[testIndex] = test;
          set({ tests: updatedTests });
        } else {
          set({ tests: [...existingTests, test] });
        }
      },
      
      removeTest: (testId) => {
        set((state) => ({
          tests: state.tests.filter(t => t.id !== testId),
          results: state.results.filter(r => r.testId !== testId), // Also remove associated results
        }));
      },

      setTests: (tests) => set({ tests }),
      
      setResults: (newResults) => {
        set(state => {
            const updatedResults = [...state.results];
            newResults.forEach(nr => {
                const existingIndex = updatedResults.findIndex(
                    r => r.testId === nr.testId && r.playerId === nr.playerId && r.date === nr.date
                );
                if (existingIndex > -1) {
                    updatedResults[existingIndex] = nr; // Update if exists
                } else {
                    updatedResults.push(nr); // Add if new
                }
            });
            return { results: updatedResults };
        });
      },

      getResultsForTest: (testId: string) => {
        return get().results.filter(r => r.testId === testId);
      }
    }),
    {
      name: 'evaluation-storage',
      storage: createJSONStorage(() => localStorage),
       onRehydrateStorage: () => (state) => {
          if(state) state.setHydrated();
      },
    }
  )
);
