# Vortex E2E

[![Playwright Tests](https://github.com/lucasalves-dev594/vortex-e2e/actions/workflows/e2e.yml/badge.svg)](https://github.com/lucasalves-dev594/vortex-e2e/actions/workflows/e2e.yml)

Testes end-to-end (Playwright + TypeScript) do app **Vortex** publicado na Vercel.

Cobrem o fluxo completo do protótipo: login (e alternância para "Criar conta"), carregamento,
escolha de plano, as cinco abas, a execução guiada de treino, seguir/deixar de seguir na
comunidade, o raio de busca em Serviços e a galeria do perfil. Rodam em Chromium desktop e em
viewport de celular (Pixel 5). São 18 cenários, executados nos dois projetos
(desktop e celular), totalizando 36 execuções por rodada completa.

| Área | Cenários |
|---|---|
| Tela de login | 4 |
| Escolha de plano | 2 |
| Navegação entre as cinco abas | 5 |
| Home (suplementos) | 1 |
| Treino (execução guiada) | 2 |
| Comunidade | 1 |
| Serviços | 1 |
| Perfil | 2 |

## Rodando

```bash
npm ci
npx playwright install chromium
BASE_URL=https://SEU-APP.vercel.app npx playwright test
npx playwright show-report
```

Sem `BASE_URL`, os testes usam `http://localhost:5173` (o servidor do Vite do projeto `vortex-app`).

## CI (GitHub Actions)

O workflow `.github/workflows/e2e.yml` roda a cada push na `main`, toda segunda-feira e manualmente.
Configure a URL em **Settings, Secrets and variables, Actions, aba Variables**: crie a variável
`BASE_URL` com a URL do app. O relatório HTML fica como artefato da execução.

## Observações

- O login do app é visual (sem backend), então os testes não validam credenciais.
- Os seletores usam texto e papel acessível (`getByRole`, `getByText`), porque o app não tem `data-testid`.
  Se o texto da interface mudar, os testes correspondentes precisam acompanhar.
