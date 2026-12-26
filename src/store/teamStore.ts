import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { TeamMember } from '../types'
import { MAX_TEAM } from '../utils/digimon'

export const STORAGE_KEY = 'digimon-dex:team:v1'

interface State {
  team: TeamMember[]
}

interface Actions {
  /** Adiciona ou remove do time. Retorna false quando o time já está cheio. */
  toggleMember: (member: TeamMember) => boolean
  removeMember: (id: number) => void
  clearTeam: () => void
}

export type TeamStore = State & Actions

export const useTeamStore = create<TeamStore>()(
  persist(
    (set, get) => ({
      team: [],

      toggleMember: (member) => {
        const { team } = get()
        if (team.some((m) => m.id === member.id)) {
          set({ team: team.filter((m) => m.id !== member.id) })
          return true
        }
        if (team.length >= MAX_TEAM) return false
        set({ team: [...team, { id: member.id, name: member.name, image: member.image }] })
        return true
      },

      removeMember: (id) => set((s) => ({ team: s.team.filter((m) => m.id !== id) })),

      clearTeam: () => set({ team: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

export function isInTeam(team: TeamMember[], id: number): boolean {
  return team.some((m) => m.id === id)
}
