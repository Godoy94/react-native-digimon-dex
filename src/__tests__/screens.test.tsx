import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import DexScreen from '../app/index'
import DetailScreen from '../app/digimon/[id]'
import TeamScreen from '../app/team'
import { useTeamStore } from '../store/teamStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = { index: DexScreen, 'digimon/[id]': DetailScreen, team: TeamScreen }

const all = [
  { id: 1, name: 'Agumon', image: 'a.png' },
  { id: 2, name: 'Gabumon', image: 'g.png' },
  { id: 3, name: 'Patamon', image: 'p.png' },
]

const detail = {
  id: 1,
  name: 'Agumon',
  xAntibody: false,
  images: [{ href: 'agumon.png' }],
  levels: [{ level: 'Child' }],
  types: [{ type: 'Reptile' }],
  attributes: [{ attribute: 'Vaccine' }],
  fields: [{ field: 'Deep Savers' }],
  releaseDate: '1997',
  descriptions: [{ language: 'en_us', description: 'A Reptile Digimon.' }],
  skills: [{ skill: 'Baby Flame', translation: '', description: 'Spits a fiery breath.' }],
  priorEvolutions: [{ id: 472, digimon: 'Gigimon', condition: '', image: 'g.png' }],
  nextEvolutions: [{ id: 4, digimon: 'Greymon', condition: '', image: 'gr.png' }],
}

function mockApi(options: { failList?: boolean; failDetail?: boolean } = {}) {
  const fn = jest.fn(async (rawUrl: string) => {
    const url = String(rawUrl)
    const detailMatch = url.match(/\/digimon\/(\d+)$/)
    if (detailMatch) {
      if (options.failDetail) return { ok: false, status: 400, json: async () => ({}) }
      return { ok: true, status: 200, json: async () => ({ ...detail, id: Number(detailMatch[1]) }) }
    }
    if (options.failList) return { ok: false, status: 500, json: async () => ({}) }
    const params = new URL(url).searchParams
    const page = Number(params.get('page') ?? 0)
    let items = all
    if (params.get('name')) items = all.filter((d) => d.name.toLowerCase().includes(params.get('name')!.toLowerCase()))
    if (params.get('level') === 'Adult') items = [all[1]]
    if (page === 1) items = [{ id: 4, name: 'Greymon', image: 'gr.png' }]
    return { ok: true, status: 200, json: async () => ({ content: items, pageable: { currentPage: page, totalPages: 2, totalElements: items.length + (page === 0 ? 1 : 0), nextPage: '' } }) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useTeamStore.setState({ team: [] })
  mockApi()
})

describe('Digidex', () => {
  it('lista os Digimons da API', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Agumon')).toBeTruthy()
    expect(screen.getByText('Gabumon')).toBeTruthy()
    expect(screen.getByText('#0001')).toBeTruthy()
  })

  it('busca por nome', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Agumon')
    await fireEvent.changeText(screen.getByLabelText('Buscar'), 'gabu')
    await waitFor(() => expect(screen.queryByText('Agumon')).toBeNull())
    expect(screen.getByText('Gabumon')).toBeTruthy()
  })

  it('filtra por nível', async () => {
    const fn = mockApi()
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Agumon')
    await fireEvent.press(screen.getByLabelText('Adulto'))
    await waitFor(() => expect(screen.queryByText('Agumon')).toBeNull())
    expect(screen.getByText('Gabumon')).toBeTruthy()
    expect(fn.mock.calls.some(([url]) => String(url).includes('level=Adult'))).toBe(true)
  })

  it('filtra por atributo', async () => {
    const fn = mockApi()
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Agumon')
    await fireEvent.press(screen.getByLabelText('Vírus'))
    await waitFor(() => expect(fn.mock.calls.some(([url]) => String(url).includes('attribute=Virus'))).toBe(true))
  })

  it('mostra estado vazio e limpa filtros', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Agumon')
    await fireEvent.changeText(screen.getByLabelText('Buscar'), 'zzzz')
    expect(await screen.findByText('Nenhum Digimon encontrado')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar busca e filtros'))
    expect(await screen.findByText('Agumon')).toBeTruthy()
  })

  it('carrega mais resultados', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Agumon')
    await fireEvent.press(screen.getByText('Carregar mais'))
    expect(await screen.findByText('Greymon')).toBeTruthy()
    expect(screen.getByText('Agumon')).toBeTruthy()
  })

  it('adiciona ao time pela estrela', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await fireEvent.press(await screen.findByLabelText('Adicionar Agumon ao time'))
    expect(useTeamStore.getState().team.map((m) => m.name)).toEqual(['Agumon'])
    expect(screen.getByLabelText('Remover Agumon do time')).toBeTruthy()
  })

  it('mostra erro e tenta novamente', async () => {
    mockApi({ failList: true })
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText(/respondeu com erro \(500\)/)).toBeTruthy()
    mockApi()
    await fireEvent.press(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('Agumon')).toBeTruthy()
  })

  it('abre a ficha ao tocar no card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await fireEvent.press(await screen.findByLabelText('Ver ficha de Agumon'))
    expect(await screen.findByText('Habilidades (1)')).toBeTruthy()
  })
})

describe('ficha do Digimon', () => {
  it('mostra nível, atributo, descrição, habilidades e evoluções', async () => {
    await renderRouter(routes, { initialUrl: '/digimon/1' })
    expect(await screen.findByText('Descrição')).toBeTruthy()
    expect(screen.getByText('Nível: Criança')).toBeTruthy()
    expect(screen.getByText('Atributo: Vacina')).toBeTruthy()
    expect(screen.getByText('A Reptile Digimon.')).toBeTruthy()
    expect(screen.getByText('Baby Flame')).toBeTruthy()
    expect(screen.getByText('Gigimon')).toBeTruthy()
    expect(screen.getByText('Greymon')).toBeTruthy()
  })

  it('adiciona e remove do time', async () => {
    await renderRouter(routes, { initialUrl: '/digimon/1' })
    await fireEvent.press(await screen.findByLabelText('Adicionar Agumon ao time'))
    expect(useTeamStore.getState().team).toHaveLength(1)
    await fireEvent.press(screen.getByLabelText('Remover Agumon do time'))
    expect(useTeamStore.getState().team).toHaveLength(0)
  })

  it('avisa quando o time está cheio', async () => {
    useTeamStore.setState({ team: [2, 3, 4, 5, 6, 7].map((id) => ({ id, name: `D${id}`, image: '' })) })
    await renderRouter(routes, { initialUrl: '/digimon/1' })
    await fireEvent.press(await screen.findByLabelText('Adicionar Agumon ao time'))
    expect(await screen.findByText(/já tem 6 Digimons/)).toBeTruthy()
  })

  it('mostra erro quando não encontra o Digimon', async () => {
    mockApi({ failDetail: true })
    await renderRouter(routes, { initialUrl: '/digimon/999999' })
    expect(await screen.findByText('Digimon não encontrado.')).toBeTruthy()
  })
})

describe('time', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/team' })
    expect(await screen.findByText('Seu time está vazio')).toBeTruthy()
  })

  it('lista membros, remove um e limpa o time', async () => {
    useTeamStore.setState({ team: [{ id: 1, name: 'Agumon', image: 'a.png' }, { id: 2, name: 'Gabumon', image: 'g.png' }] })
    await renderRouter(routes, { initialUrl: '/team' })
    expect(await screen.findByText('Time favorito · 2/6')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Remover Gabumon do time'))
    await waitFor(() => expect(screen.queryByText('Gabumon')).toBeNull())
    await fireEvent.press(screen.getByText('Limpar time'))
    expect(await screen.findByText('Seu time está vazio')).toBeTruthy()
  })
})
