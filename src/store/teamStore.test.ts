import AsyncStorage from '@react-native-async-storage/async-storage'
import { isInTeam, STORAGE_KEY, useTeamStore } from './teamStore'

const member = (id: number) => ({ id, name: `Digimon ${id}`, image: `${id}.png` })

beforeEach(async () => {
  await AsyncStorage.clear()
  useTeamStore.setState({ team: [] })
})

describe('teamStore', () => {
  it('adiciona e remove alternando', () => {
    expect(useTeamStore.getState().toggleMember(member(1))).toBe(true)
    expect(isInTeam(useTeamStore.getState().team, 1)).toBe(true)
    useTeamStore.getState().toggleMember(member(1))
    expect(useTeamStore.getState().team).toHaveLength(0)
  })

  it('limita o time a 6 membros', () => {
    for (let i = 1; i <= 6; i++) useTeamStore.getState().toggleMember(member(i))
    expect(useTeamStore.getState().toggleMember(member(7))).toBe(false)
    expect(useTeamStore.getState().team).toHaveLength(6)
    expect(useTeamStore.getState().toggleMember(member(3))).toBe(true)
    expect(useTeamStore.getState().team).toHaveLength(5)
  })

  it('remove um membro e limpa o time', () => {
    useTeamStore.getState().toggleMember(member(1))
    useTeamStore.getState().toggleMember(member(2))
    useTeamStore.getState().removeMember(1)
    expect(useTeamStore.getState().team.map((m) => m.id)).toEqual([2])
    useTeamStore.getState().clearTeam()
    expect(useTeamStore.getState().team).toEqual([])
  })

  it('persiste o time no AsyncStorage', async () => {
    useTeamStore.getState().toggleMember(member(9))
    await new Promise((r) => setTimeout(r, 0))
    const stored = await AsyncStorage.getItem(STORAGE_KEY)
    expect(JSON.parse(stored as string).state.team[0].id).toBe(9)
  })
})
