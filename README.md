# Digimon Dex — React Native (Expo)

App mobile de **enciclopédia Digimon** feito com **React Native + Expo (SDK 58) + TypeScript**. Navegue por mais de 1.400 Digimons da [Digimon API](https://digi-api.com/) (pública e sem chave), busque pelo nome, filtre por nível e atributo, abra a ficha completa com descrição, habilidades e evoluções e monte um time favorito. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos: o time fica salvo no aparelho com AsyncStorage.

[![CI](https://github.com/Godoy94/react-native-digimon-dex/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/react-native-digimon-dex/actions/workflows/ci.yml)

<p align="center">
  <img src="docs/screenshot.png" alt="Digidex com grade de Digimons" width="300" />
</p>

## Funcionalidades

- **Digidex em grade** com imagem, número e nome de cada Digimon, paginada de 20 em 20 com **Carregar mais** (ou rolagem até o fim).
- **Busca por nome** com pequeno atraso (debounce) para evitar requisições a cada tecla.
- **Filtros por nível** (Bebê I, Bebê II, Criança, Adulto, Perfeito, Final, Armadura, Híbrido…) e **por atributo** (Vacina, Dados, Vírus, Livre, Variável…), traduzidos para pt-BR.
- **Ficha detalhada**: imagem, número, ano de lançamento, nível, atributo, tipo, X-Antibody, descrição, campos, **habilidades** e **evoluções** (evolui de / evolui para) navegáveis.
- **Time favorito** com até 6 Digimons, salvo no AsyncStorage (Zustand `persist`), com aviso quando o time está cheio.
- **Estados de carregamento, erro com "Tentar novamente" e vazio** (busca sem resultado).
- **Visual escuro e moderno**, pensado primeiro para celular, com rótulos de acessibilidade.

> As descrições e habilidades vêm em inglês da Digimon API; toda a interface do app está em português.

| Ficha do Agumon | Meu time |
| --- | --- |
| <img src="docs/ficha.png" width="220" alt="Ficha detalhada do Agumon" /> | <img src="docs/time.png" width="220" alt="Time favorito" /> |

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): Digidex, digimon/[id] e time
├── components/   # DigimonCard, SearchBar, botões, chips, cards e estados
├── services/     # Cliente da Digimon API
├── store/        # Time favorito persistido com Zustand
├── hooks/        # useAsync, useHydrated
├── utils/        # Traduções de níveis/atributos e formatação
├── theme/        # Paleta escura
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://digi-api.com/api/v1/digimon?pageSize=20&page=0` — lista paginada (aceita `name`, `level` e `attribute`).
- `https://digi-api.com/api/v1/digimon/{id}` — ficha detalhada.

Digimon e todos os nomes relacionados são marcas de seus respectivos detentores. Projeto feito apenas para fins de estudo e portfólio.

## Licença

Projeto de portfólio, uso livre para estudo.
