import { attributeColor, attributeLabel, formatId, levelLabel, normalizeName, pickDescription, pluralize } from './digimon'

describe('traduções', () => {
  it('traduz níveis conhecidos e mantém os desconhecidos', () => {
    expect(levelLabel('Child')).toBe('Criança')
    expect(levelLabel('Ultimate')).toBe('Final')
    expect(levelLabel('Outro')).toBe('Outro')
  })

  it('traduz atributos e escolhe a cor', () => {
    expect(attributeLabel('Vaccine')).toBe('Vacina')
    expect(attributeLabel('Virus')).toBe('Vírus')
    expect(attributeColor('Virus')).toBe('#fb7185')
    expect(attributeColor('???')).toBe('#9aa6d1')
  })
})

describe('formatação', () => {
  it('formata o número da Digidex', () => {
    expect(formatId(1)).toBe('#0001')
    expect(formatId(1488)).toBe('#1488')
  })

  it('normaliza o nome buscado', () => {
    expect(normalizeName('  Agumon   Black ')).toBe('Agumon Black')
  })

  it('pluraliza com separador de milhar pt-BR', () => {
    expect(pluralize(1, 'Digimon encontrado', 'Digimons encontrados')).toBe('1 Digimon encontrado')
    expect(pluralize(1488, 'Digimon encontrado', 'Digimons encontrados')).toBe('1.488 Digimons encontrados')
  })
})

describe('pickDescription', () => {
  it('prefere a descrição em inglês', () => {
    expect(pickDescription([{ language: 'jap', description: '日本語' }, { language: 'en_us', description: 'English' }])).toBe('English')
  })

  it('usa a primeira disponível ou vazio', () => {
    expect(pickDescription([{ language: 'jap', description: '日本語' }])).toBe('日本語')
    expect(pickDescription([])).toBe('')
  })
})
