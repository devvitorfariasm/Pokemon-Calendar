# Agenda Pokémon

Busca torneios oficiais de Pokémon (League Cups, League Challenges e pré-lançamentos de TCG, VGC e GO) e manda os que você escolher para o Google Agenda.

Os dados vêm da [API de eventos do pokedata.ovh](https://www.pokedata.ovh/events/apiv2/help). Não é um projeto oficial nem afiliado à The Pokémon Company.

## O que faz

- **Filtros**: tipo de evento, país ou raio em km a partir da sua localização, estado, período e busca por loja, cidade ou nome.
- **Visões**: lista agrupada por dia, calendário do mês e aba de eventos salvos.
- **Google Agenda**: cada evento abre o Google Agenda já preenchido com título, horário, endereço e link oficial.
- **Exportar**: os eventos salvos saem juntos em um arquivo `.ics`, que qualquer agenda importa.
- **Tema claro e escuro**, com filtros e salvos lembrados no navegador.

## Como rodar

Precisa de Node 20 ou mais novo.

```bash
npm install
npm run dev
```

O app abre em `http://localhost:5173`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checa os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve a versão de produção localmente |
| `npm test` | Roda os testes |
| `npm run typecheck` | Só checa os tipos |

## Tecnologias

React 19, TypeScript, Vite, Tailwind CSS 4, Vitest e ícones do Lucide.

## Estrutura

O código é organizado por funcionalidade. Dentro de cada uma, as camadas seguem MVC: hooks fazem o papel de controller.

```
src/
├── app/                  Tela principal, cabeçalho e tema de cores
├── features/
│   ├── events/           Busca e exibição de eventos
│   │   ├── models/       Tipos e regras puras (evento, filtros, fuso)
│   │   ├── services/     Acesso à API do pokedata
│   │   ├── controllers/  Hooks: busca, filtros, visão de mês, localização
│   │   └── views/        Componentes de apresentação
│   └── calendar/         Google Agenda, .ics e eventos salvos
│       ├── services/
│       ├── controllers/
│       └── views/
└── shared/               Sem regra de negócio, usado por todas as funcionalidades
    ├── hooks/            usePersistentState, useDebouncedValue, useTheme
    ├── lib/              Datas, distância, texto e localStorage
    └── ui/               Chip, SegmentedControl, StatusMessage
```

Regras de dependência:

- `shared` não importa nada de `features`.
- Views não chamam a API: recebem dados e funções dos controllers.
- Models e services são funções puras ou acesso a dados, sem React.
- Os imports usam o atalho `@/`, que aponta para `src/`.

## Limites conhecidos

- **Duração**: a API não informa quando o evento termina, então a agenda reserva 4 horas.
- **Fuso horário**: no Brasil é deduzido pelo estado. Em outros países o horário entra no fuso da sua agenda.
- **Volume**: buscas com mais de 1.000 eventos carregam só os primeiros 1.000 e avisam na tela.
- **Dados**: os eventos podem mudar depois de publicados. Confirme dia, horário e inscrição com a loja.
