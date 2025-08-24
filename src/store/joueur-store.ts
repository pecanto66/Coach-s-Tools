
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Player = {
    id: string;
    nom: string;
    prenom: string;
    dateNaissance: string;
    club?: string;
    categorie?: string;
    poste?: string;
    tel?: string;
    email?: string;
    adresse?: string;
    photo?: string; // Data URL
};

type PlayerState = {
    players: Player[];
    __hydrated: boolean;
    setHydrated: () => void;
    setPlayers: (players: Player[]) => void;
    addPlayer: (player: Player) => void;
    updatePlayer: (id: string, updatedData: Partial<Omit<Player, 'id'>>) => void;
    removePlayer: (id: string) => void;
    getPlayerById: (id: string) => Player | undefined;
};

export const usePlayerStore = create<PlayerState>()(
    persist(
        (set, get) => ({
            players: [],
            __hydrated: false,
            setHydrated: () => set({ __hydrated: true }),
            setPlayers: (players) => set({ players }),
            addPlayer: (player) => set((state) => ({ players: [...state.players, player] })),
            updatePlayer: (id, updatedData) =>
                set((state) => ({
                    players: state.players.map((player) =>
                        player.id === id ? { ...player, ...updatedData } : player
                    ),
                })),
            removePlayer: (id) =>
                set((state) => ({
                    players: state.players.filter((player) => player.id !== id),
                })),
            getPlayerById: (id) => get().players.find(player => player.id === id),
        }),
        {
            name: 'player-info-storage',
            storage: createJSONStorage(() => localStorage),
            onRehydrateStorage: () => (state) => {
                state?.setHydrated();
            },
        }
    )
);
