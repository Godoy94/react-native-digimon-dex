import type { DigimonDetail, DigimonPage, Evolution, Filters } from '../types'
import { normalizeName, pickDescription } from '../utils/digimon'

export const API_URL = 'https://digi-api.com/api/v1/digimon'
export const PAGE_SIZE = 20

export class DigimonApiError extends Error {}

interface RawList {
  content?: { id: number; name: string; image: string }[]
  pageable?: { currentPage: number; totalPages: number; totalElements: number; nextPage: string }
}

interface RawEvolution {
  id: number
  digimon: string
  condition?: string
  image?: string
}

interface RawDetail {
  id: number
  name: string
  xAntibody?: boolean
  images?: { href: string }[]
  levels?: { level: string }[]
  attributes?: { attribute: string }[]
  types?: { type: string }[]
  fields?: { field: string }[]
  releaseDate?: string
  descriptions?: { language: string; description: string }[]
  skills?: { skill: string; translation?: string; description?: string }[]
  priorEvolutions?: RawEvolution[]
  nextEvolutions?: RawEvolution[]
}

export function buildListUrl(filters: Filters, page: number, pageSize = PAGE_SIZE): string {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  const name = normalizeName(filters.name)
  if (name) params.set('name', name)
  if (filters.level) params.set('level', filters.level)
  if (filters.attribute) params.set('attribute', filters.attribute)
  return `${API_URL}?${params.toString()}`
}

async function getJson<T>(url: string, notFoundMessage: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new DigimonApiError('Sem conexão com a Digimon API. Verifique sua internet.')
  }
  if (response.status === 404 || response.status === 400) throw new DigimonApiError(notFoundMessage)
  if (!response.ok) throw new DigimonApiError(`A Digimon API respondeu com erro (${response.status}).`)
  try {
    return (await response.json()) as T
  } catch {
    throw new DigimonApiError('Resposta inesperada da Digimon API.')
  }
}

export async function fetchDigimonPage(filters: Filters, page = 0): Promise<DigimonPage> {
  const data = await getJson<RawList>(buildListUrl(filters, page), 'Não foi possível buscar Digimons com esses filtros.')
  if (!Array.isArray(data.content)) throw new DigimonApiError('Resposta inesperada da Digimon API.')
  const currentPage = data.pageable?.currentPage ?? page
  const totalPages = data.pageable?.totalPages ?? 1
  return {
    items: data.content.map((d) => ({ id: d.id, name: d.name, image: d.image })),
    page: {
      currentPage,
      totalPages,
      totalElements: data.pageable?.totalElements ?? data.content.length,
      hasNext: currentPage + 1 < totalPages,
    },
  }
}

const mapEvolution = (e: RawEvolution): Evolution => ({ id: e.id, name: e.digimon, condition: e.condition ?? '', image: e.image ?? '' })

export function mapDetail(raw: RawDetail): DigimonDetail {
  return {
    id: raw.id,
    name: raw.name,
    xAntibody: !!raw.xAntibody,
    image: raw.images?.[0]?.href ?? '',
    levels: (raw.levels ?? []).map((l) => l.level),
    attributes: (raw.attributes ?? []).map((a) => a.attribute),
    types: (raw.types ?? []).map((t) => t.type),
    fields: (raw.fields ?? []).map((f) => f.field),
    releaseDate: raw.releaseDate ?? '',
    description: pickDescription(raw.descriptions),
    skills: (raw.skills ?? []).map((s) => ({ name: s.skill, translation: s.translation ?? '', description: s.description ?? '' })),
    priorEvolutions: (raw.priorEvolutions ?? []).map(mapEvolution),
    nextEvolutions: (raw.nextEvolutions ?? []).map(mapEvolution),
  }
}

export async function fetchDigimonDetail(id: number | string): Promise<DigimonDetail> {
  const data = await getJson<RawDetail>(`${API_URL}/${encodeURIComponent(String(id))}`, 'Digimon não encontrado.')
  if (!data || typeof data.id !== 'number') throw new DigimonApiError('Digimon não encontrado.')
  return mapDetail(data)
}
