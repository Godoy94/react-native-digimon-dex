export interface DigimonSummary {
  id: number
  name: string
  image: string
}

export interface PageInfo {
  currentPage: number
  totalPages: number
  totalElements: number
  hasNext: boolean
}

export interface DigimonPage {
  items: DigimonSummary[]
  page: PageInfo
}

export interface Evolution {
  id: number
  name: string
  condition: string
  image: string
}

export interface Skill {
  name: string
  translation: string
  description: string
}

export interface DigimonDetail {
  id: number
  name: string
  xAntibody: boolean
  image: string
  levels: string[]
  attributes: string[]
  types: string[]
  fields: string[]
  releaseDate: string
  description: string
  skills: Skill[]
  priorEvolutions: Evolution[]
  nextEvolutions: Evolution[]
}

export interface TeamMember {
  id: number
  name: string
  image: string
}

export interface Filters {
  name: string
  level: string | null
  attribute: string | null
}
