
'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type AttendanceStatus = 'present' | 'absent' | 'justified' | 'late';

// Key is a date string 'yyyy-MM-dd', value is an object of player statuses
// e.g. { '2024-07-26': { 'player-id-1': 'present', 'player-id-2': 'absent' } }
type AttendanceRecord = Record<string, Record<string, AttendanceStatus>>;

type PresenceState = {
    attendances: AttendanceRecord;
    __hydrated: boolean;
    setHydrated: () => void;
    setAttendance: (date: string, playerId: string, status: AttendanceStatus) => void;
    setAttendances: (records: AttendanceRecord) => void;
};

export const usePresenceStore = create<PresenceState>()(
    persist(
        (set, get) => ({
            attendances: {},
            __hydrated: false,
            setHydrated: () => set({ __hydrated: true }),
            
            setAttendance: (date, playerId, status) => {
                const currentAttendances = get().attendances;
                const todaysAttendances = currentAttendances[date] || {};

                const newAttendances = {
                    ...currentAttendances,
                    [date]: {
                        ...todaysAttendances,
                        [playerId]: status,
                    },
                };
                set({ attendances: newAttendances });
            },

            setAttendances: (records) => set({ attendances: records }),
        }),
        {
            name: 'presence-storage',
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                state?.setHydrated();
            },
        }
    )
);

    