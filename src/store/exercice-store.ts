
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Exercise = {
    id: string;
    name: string;
    category?: string;
    description?: string;
    objectives?: string[];
    schema?: string; // Data URL for the image
};

type ExerciseState = {
    exercises: Exercise[];
    __hydrated: boolean;
    setHydrated: () => void;
    setExercises: (exercises: Exercise[]) => void;
    addExercise: (exercise: Exercise) => void;
    updateExercise: (id: string, updatedData: Partial<Omit<Exercise, 'id'>>) => void;
    removeExercise: (id: string) => void;
    getExerciseById: (id: string) => Exercise | undefined;
};

export const useExerciseStore = create<ExerciseState>()(
    persist(
        (set, get) => ({
            exercises: [],
            __hydrated: false,
            setHydrated: () => set({ __hydrated: true }),
            setExercises: (exercises) => set({ exercises }),
            addExercise: (exercise) => set((state) => ({ exercises: [...state.exercises, exercise] })),
            updateExercise: (id, updatedData) =>
                set((state) => ({
                    exercises: state.exercises.map((exercise) =>
                        exercise.id === id ? { ...exercise, ...updatedData, id } : exercise
                    ),
                })),
            removeExercise: (id) =>
                set((state) => ({
                    exercises: state.exercises.filter((exercise) => exercise.id !== id),
                })),
            getExerciseById: (id) => get().exercises.find(exercise => exercise.id === id),
        }),
        {
            name: 'exercise-library-storage',
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                if (state) state.setHydrated();
            },
        }
    )
);
