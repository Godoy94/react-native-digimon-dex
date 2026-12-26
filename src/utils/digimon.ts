export const LEVELS = ['Baby I', 'Baby II', 'Child', 'Adult', 'Perfect', 'Ultimate', 'Armor', 'Hybrid', 'Unknown']
export const ATTRIBUTES = ['Vaccine', 'Data', 'Virus', 'Free', 'Variable', 'Unknown', 'No Data']

export const LEVEL_PT: Record<string, string> = {
  'Baby I': 'Bebê I',
  'Baby II': 'Bebê II',
  'In-Training': 'Em treinamento',
  Child: 'Criança',
  Rookie: 'Novato',
  Adult: 'Adulto',
  Champion: 'Campeão',
  Perfect: 'Perfeito',
  Ultimate: 'Final',
  Mega: 'Mega',
  Armor: 'Armadura',
  Hybrid: 'Híbrido',
  Unknown: 'Desconhecido',
}

export const ATTRIBUTE_PT: Record<string, string> = {
  Vaccine: 'Vacina',
  Data: 'Dados',
  Virus: 'Vírus',
  Free: 'Livre',
  Variable: 'Variável',
  Unknown: 'Desconhecido',
  'No Data': 'Sem dados',
}

export const ATTRIBUTE_COLORS: Record<string, string> = {
  Vaccine: '#34d399',
  Data: '#60a5fa',
  Virus: '#fb7185',
  Free: '#fbbf24',
  Variable: '#c084fc',
  Unknown: '#9aa6d1',
  'No Data': '#9aa6d1',
}

export function levelLabel(level: string): string {
  return LEVEL_PT[level] ?? level
}

export function attributeLabel(attribute: string): string {
  return ATTRIBUTE_PT[attribute] ?? attribute
}

export function attributeColor(attribute: string): string {
  return ATTRIBUTE_COLORS[attribute] ?? '#9aa6d1'
}

export function formatId(id: number): string {
  return `#${String(id).padStart(4, '0')}`
}

export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count.toLocaleString('pt-BR')} ${count === 1 ? singular : plural}`
}

/** Escolhe a descrição em inglês; se não houver, usa a primeira disponível. */
export function pickDescription(descriptions: { language: string; description: string }[] = []): string {
  const english = descriptions.find((d) => d.language === 'en_us')
  return (english ?? descriptions[0])?.description ?? ''
}

export const MAX_TEAM = 6
