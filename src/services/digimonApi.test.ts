import { buildListUrl, DigimonApiError, fetchDigimonDetail, fetchDigimonPage, mapDetail } from './digimonApi'

const mockFetch = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const fn = jest.fn().mockResolvedValue({ ok: init.ok ?? true, status: init.status ?? 200, json: async () => body })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

const listBody = {
  content: [
    { id: 1, name: 'Agumon', image: 'a.png' },
    { id: 2, name: 'Airdramon', image: 'b.png' },
  ],
  pageable: { currentPage: 0, totalPages: 75, totalElements: 1488, nextPage: 'x' },
}

const detailBody = {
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
  skills: [{ skill: 'Baby Flame', translation: '', description: 'Spits fire.' }],
  priorEvolutions: [{ id: 472, digimon: 'Gigimon', condition: '', image: 'g.png' }],
  nextEvolutions: [{ id: 493, digimon: 'Agnimon', condition: 'with Coronamon' }],
}

describe('buildListUrl', () => {
  it('monta a URL padrão', () => {
    expect(buildListUrl({ name: '', level: null, attribute: null }, 0)).toBe('https://digi-api.com/api/v1/digimon?page=0&pageSize=20')
  })

  it('inclui nome, nível, atributo e página', () => {
    const url = buildListUrl({ name: ' agu mon ', level: 'Child', attribute: 'Vaccine' }, 2)
    expect(url).toContain('page=2')
    expect(url).toContain('name=agu+mon')
    expect(url).toContain('level=Child')
    expect(url).toContain('attribute=Vaccine')
  })
})

describe('fetchDigimonPage', () => {
  it('retorna itens e paginação', async () => {
    mockFetch(listBody)
    const result = await fetchDigimonPage({ name: '', level: null, attribute: null })
    expect(result.items).toHaveLength(2)
    expect(result.page).toEqual({ currentPage: 0, totalPages: 75, totalElements: 1488, hasNext: true })
  })

  it('marca a última página', async () => {
    mockFetch({ ...listBody, pageable: { currentPage: 74, totalPages: 75, totalElements: 1488, nextPage: '' } })
    const result = await fetchDigimonPage({ name: '', level: null, attribute: null }, 74)
    expect(result.page.hasNext).toBe(false)
  })

  it('trata erro HTTP', async () => {
    mockFetch({}, { ok: false, status: 500 })
    await expect(fetchDigimonPage({ name: '', level: null, attribute: null })).rejects.toThrow(DigimonApiError)
  })

  it('trata falha de rede', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('offline')) as unknown as typeof fetch
    await expect(fetchDigimonPage({ name: '', level: null, attribute: null })).rejects.toThrow(/Sem conexão/)
  })

  it('trata resposta inesperada', async () => {
    mockFetch({})
    await expect(fetchDigimonPage({ name: '', level: null, attribute: null })).rejects.toThrow(/inesperada/)
  })
})

describe('detalhe', () => {
  it('mapeia o detalhe completo', () => {
    const d = mapDetail(detailBody)
    expect(d).toMatchObject({ id: 1, name: 'Agumon', image: 'agumon.png', levels: ['Child'], attributes: ['Vaccine'], types: ['Reptile'], description: 'A Reptile Digimon.' })
    expect(d.skills[0]).toEqual({ name: 'Baby Flame', translation: '', description: 'Spits fire.' })
    expect(d.priorEvolutions[0].name).toBe('Gigimon')
    expect(d.nextEvolutions[0]).toEqual({ id: 493, name: 'Agnimon', condition: 'with Coronamon', image: '' })
  })

  it('busca o detalhe pelo id', async () => {
    const fn = mockFetch(detailBody)
    const d = await fetchDigimonDetail(1)
    expect(fn).toHaveBeenCalledWith('https://digi-api.com/api/v1/digimon/1')
    expect(d.name).toBe('Agumon')
  })

  it('trata Digimon inexistente', async () => {
    mockFetch({}, { ok: false, status: 400 })
    await expect(fetchDigimonDetail(999999)).rejects.toThrow('Digimon não encontrado.')
  })
})
