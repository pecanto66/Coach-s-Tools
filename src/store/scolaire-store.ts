
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CalculateStudentGradesOutput } from '@/ai/flows/calculate-grades';

export type Student = {
    id: string;
    name: string;
    birthDate: string;
    photo?: string; // Data URL for the image
    trimestre1: number;
    trimestre2: number;
    trimestre3: number;
} & CalculateStudentGradesOutput;

type StudentState = {
    students: Student[];
    addStudent: (student: Student) => void;
    setStudents: (students: Student[]) => void;
    updateStudent: (id: string, student: Partial<Student>) => void;
    removeStudent: (id: string) => void;
    getStudentById: (id: string) => Student | undefined;
    __hydrated: boolean;
};

export const useStudentStore = create<StudentState>()(
    persist(
        (set, get) => ({
            students: [],
            __hydrated: false,
            addStudent: (student) => set((state) => ({ students: [...state.students, student] })),
            setStudents: (students) => set({ students }),
            updateStudent: (id, updatedData) =>
                set((state) => ({
                    students: state.students.map((student) =>
                        student.id === id ? { ...student, ...updatedData, id: student.id } : student
                    ),
                })),
            removeStudent: (id) =>
                set((state) => ({
                    students: state.students.filter((student) => student.id !== id),
                })),
            getStudentById: (id) => get().students.find(student => student.id === id),
        }),
        {
            name: 'student-storage',
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                if (state) state.__hydrated = true;
            },
        }
    )
);
