
'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type AttendanceStatus = 'present' | 'absent' | 'justified' | 'late';

// Key is 'yyyy-MM' for the month
// Value is another record where key is player ID
// This nested record holds daily statuses: { 'yyyy-MM-dd': status }
type MonthlyAttendanceRecord = Record<string, Record<string, Record<string, AttendanceStatus>>>;

// Key is 'yyyy-MM' for the month
// Value is a record of player IDs to their manually entered names
type ManualNamesRecord = Record<string, Record<string, string>>;

type PresenceState = {
    attendances: MonthlyAttendanceRecord;
    manualNames: ManualNamesRecord;
    __hydrated: boolean;
    setHydrated: () => void;
    setAttendance: (month: string, playerId: string, date: string, status: AttendanceStatus | undefined) => void;
    setAttendances: (records: MonthlyAttendanceRecord) => void;
    setManualName: (month: string, playerId: string, name: string) => void;
};

export const usePresenceStore = create<PresenceState>()(
    persist(
        (set, get) => ({
            attendances: {},
            manualNames: {},
            __hydrated: false,
            setHydrated: () => set({ __hydrated: true }),
            
            setAttendance: (month, playerId, date, status) => {
                set((state) => {
                    const newAttendances = JSON.parse(JSON.stringify(state.attendances));
                    
                    if (!newAttendances[month]) {
                        newAttendances[month] = {};
                    }
                    if (!newAttendances[month][playerId]) {
                        newAttendances[month][playerId] = {};
                    }

                    if (status) {
                        newAttendances[month][playerId][date] = status;
                    } else {
                        delete newAttendances[month][playerId][date];
                    }

                    return { attendances: newAttendances };
                });
            },
            
            setManualName: (month, playerId, name) => {
                const currentManualNames = get().manualNames;
                const monthManualNames = currentManualNames[month] || {};

                const newMonthManualNames = { ...monthManualNames };
                if (name) {
                    newMonthManualNames[playerId] = name;
                } else {
                    delete newMonthManualNames[playerId];
                }

                set({
                    manualNames: {
                        ...currentManualNames,
                        [month]: newMonthManualNames,
                    }
                })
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
