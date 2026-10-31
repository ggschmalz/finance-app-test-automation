# 🧪 MonetizAI - Suíte de Automação de Testes E2E (Playwright)

> **Suíte de Testes End-to-End (E2E) com Arquitetura AAA e Page Object Model (POM)**  
> Projetada para validação funcional de alta fidelidade e integração nativa com o **Sistema Multiagente de Self-Healing**.

[![Playwright](https://img.shields.io/badge/Playwright-1.49%2B-45ba4b.svg?logo=playwright)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B%20%7C%2020%2B-339933.svg?logo=node.js)](https://nodejs.org/)
[![Tests Passing](https://img.shields.io/badge/Tests-22%2F22%20Passing-brightgreen.svg)](#-matriz-de-rastreabilidade-user-stories)
[![Architecture](https://img.shields.io/badge/Architecture-AAA%20%2B%20POM-orange.svg)](#-padrões-arquiteturais-adotados)
[![Self-Healing Ready](https://img.shields.io/badge/Self--Healing-Ready-blueviolet.svg)](#-integração-com-o-sistema-de-self-healing)

---

## 📌 Sumário

1. [Visão Geral](#-visão-geral)
2. [Matriz de Rastreabilidade (User Stories & Cenários)](#-matriz-de-rastreabilidade-user-stories)
3. [Padrões Arquiteturais e Boas Práticas](#-padrões-arquiteturais-e-boas-práticas)
   - [Page Object Model (POM)](#1-page-object-model-pom)
   - [Padrão AAA (Arrange, Act, Assert)](#2-padrão-aaa-arrange-act-assert)
   - [Seletores Semânticos e Resilientes](#3-seletores-semânticos-e-resilientes)
   - [Mocking Determinístico e Injeção de Sessão](#4-mocking-determinístico-e-injeção-de-sessão)
4. [Estrutura do Repositório](#-estrutura-do-repositório)
5. [Pré-requisitos e Setup do Ambiente](#-pré-requisitos-e-setup-do-ambiente)
   - [Pré-requisitos de Sistema](#1-pré-requisitos-de-sistema)
   - [Instalação das Dependências](#2-instalação-das-dependências)
   - [Variáveis de Ambiente](#3-variáveis-de-ambiente)
   - [Inicialização da Aplicação Frontend](#4-inicialização-da-aplicação-frontend)
6. [Guia de Execução dos Testes](#-guia-de-execução-dos-testes)
   - [Execução Completa em Modo Headless](#executar-toda-a-suíte-modo-headless)
   - [Execução Visual (Headed)](#executar-em-modo-visual-headed)
   - [Interface Interativa do Playwright (UI Mode)](#executar-interface-interativa-do-playwright-ui-mode)
   - [Modo Depuração (Playwright Inspector)](#executar-em-modo-debug-playwright-inspector)
   - [Execução Filtrada por Arquivo ou Módulo](#executar-uma-suíte-ou-arquivo-específico)
   - [Visualização de Relatórios HTML](#visualizar-o-relatório-html)
   - [Inspeção de Traces](#inspeção-post-mortem-com-playwright-trace-viewer)
7. [Configuração do Playwright (`playwright.config.ts`)](#-configuração-do-playwright)
8. [Integração com o Framework de Self-Healing](#-integração-com-o-sistema-de-self-healing)
9. [Integração Contínua (CI/CD)](#-esteira-de-cicd-github-actions)
10. [Diagnóstico e Resolução de Problemas (Troubleshooting)](#-diagnóstico-e-resolução-de-problemas-troubleshooting)

---

## 📌 Visão Geral

Este repositório contém a suíte completa de testes automatizados End-to-End (E2E) da aplicação financeira **MonetizAI**. Construída com **Playwright** e **TypeScript**, ela valida os fluxos críticos de ponta a ponta da aplicação diretamente no navegador, eliminando *flakiness* e garantindo determinismo.

A suíte foi modelada a partir dos critérios de aceitação formalizados nas **Histórias de Usuário da Fase 1**, cobrindo autenticação, controle de acesso baseado em papéis (RBAC), operações financeiras, dashboards gerenciais e customizações visuais/regionais.

Além de sua finalidade de garantia de qualidade funcional, este projeto atua como o **sensor de telemetria** do ecossistema de autocura do trabalho de conclusão de curso (TCC): as execuções geram dados estruturados (relatórios JSON, traces, vídeos e DOM snapshots) consumidos pelo [`finance-self-healing-framework`](../finance-self-healing-framework) para diagnóstico e correção autônoma de seletores rompidos por meio de agentes LLM.

---

## 🎯 Matriz de Rastreabilidade (User Stories)

A suíte é composta por **22 testes E2E** distribuídos em 5 arquivos de especificação. Cada cenário reflete diretamente as Histórias de Usuário da Fase 1:

| Arquivo de Teste | Módulo | Histórias Mapeadas | Cenários Cobertos (22 testes) |
| :--- | :--- | :--- | :--- |
| [`tests/auth.spec.ts`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/finance-app-test-automation/tests/auth.spec.ts) | **AUT**<br>*(Autenticação)* | `US-AUT-01`<br>`US-AUT-03` | 1. Renderização da tela de login e botão Google OAuth2.<br>2. Redirecionamento forçado de rota privada para `/login` quando não autenticado.<br>3. Logout seguro pelo Header com expurgo de tokens (`localStorage`) e redirecionamento.<br>4. Logout direto a partir da tela de espera (`/waiting`).<br>5. Bloqueio estrito de acesso a rotas privadas pós-logout. |
| [`tests/dashboard.spec.ts`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/finance-app-test-automation/tests/dashboard.spec.ts) | **DSH**<br>*(Dashboard)* | `US-DSH-01`<br>`US-DSH-03` | 1. Renderização dos 3 cartões de indicadores anuais (Receitas, Despesas, Total Líquido).<br>2. Validação da integridade contábil (`Total Líquido == Receitas - Despesas`).<br>3. Alternância do ano fiscal através do seletor dropdown.<br>4. Exibição e atualização de cotações cambiais em tempo real (USD e EUR). |
| [`tests/settings.spec.ts`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/finance-app-test-automation/tests/settings.spec.ts) | **CFG**<br>*(Configurações)* | `US-CFG-01`<br>`US-CFG-02` | 1. Ativação e alternância do Modo Escuro (classe `dark` na raiz).<br>2. Aplicação de paletas personalizadas (Lavanda e Verde).<br>3. Persistência de preferências de tema após recarregamento (F5).<br>4. Alteração de Moeda (BRL, USD, EUR) e Idioma (pt-BR, en-US) com persistência local. |
| [`tests/transactions.spec.ts`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/finance-app-test-automation/tests/transactions.spec.ts) | **TRN**<br>*(Transações)* | `US-TRN-01`<br>`US-TRN-05`<br>`US-TRN-06` | 1. Abertura do modal de cadastro ao clicar em "Nova Transação".<br>2. Preenchimento de formulário com formatação monetária automática.<br>3. Filtragem dinâmica reativa da listagem via campo de busca textual.<br>4. Prevenção de perda de dados: disparo de modal de descarte (*Dirty State*) ao fechar formulário preenchido.<br>5. Retenção de dados preenchidos ao cancelar o modal de descarte. |
| [`tests/users.spec.ts`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/finance-app-test-automation/tests/users.spec.ts) | **USR**<br>*(Gestão & RBAC)* | `US-USR-01`<br>`US-USR-02` | 1. Redirecionamento compulsório de usuário recém-registrado (`UNASSIGNED`) para `/waiting`.<br>2. Exibição de informações contextuais e badge pendente na tela de espera.<br>3. Bloqueio de navegação direta para `/dashboard` por usuário com perfil pendente.<br>4. Acesso administrativo completo à tabela e gestão de papéis para perfil `ADMIN`. |

---

## 🏛️ Padrões Arquiteturais e Boas Práticas

### 1. Page Object Model (POM)
A camada de testes não interage com seletores CSS ou XPath de baixo nível diretamente nos arquivos `.spec.ts`. Cada página ou componente relevante possui uma classe dedicada sob o diretório `pages/`:

```
pages/
├── BasePage.ts           # Métodos globais, Header, Logout, Mock de API e injeção de sessão
├── LoginPage.ts          # Locators e ações da tela de autenticação
├── DashboardPage.ts      # Locators de cartões de KPI, seletor de anos, cotações e cálculo contábil
├── TransactionsPage.ts   # Locators do formulário de transações, busca, tabela e modal dirty state
├── SettingsPage.ts       # Ações para Modo Escuro, paletas de cores, moeda e idioma
├── UsersPage.ts          # Tabela de gestão de usuários e atribuição de papéis (RBAC)
└── WaitingPage.ts        # Locators da tela de aprovação de perfil pendente (UNASSIGNED)
```

**Benefícios:**
- **Centralização:** Mudanças visuais no frontend demandam alteração em apenas um ponto do código.
- **Autocura:** O agente de cura (`HealerAgent`) regenera cirurgicamente a classe Page Object afetada, sem alterar a semântica do teste.

### 2. Padrão AAA (Arrange, Act, Assert)
Todos os testes são organizados de forma legível e previsível:
- **Arrange (Preparação):** Injeção de sessão autenticada, mocks de rotas e navegação à página alvo.
- **Act (Ação):** Execução das interações humanas (digitação, seleção, cliques).
- **Assert (Asserção):** Validação de resultados visuais, regras de negócio e integridade de dados.

### 3. Seletores Semânticos e Resilientes
Para evitar testes frágeis sujeitos a quebras irrelevantes:
- **Acessibilidade:** Uso prioritário de seletores orientados ao usuário (`page.getByRole()`, `page.getByLabel()`, `page.getByPlaceholder()`).
- **TestIDs Semânticos:** Uso de `page.getByTestId()` nos formulários e modais críticos.
- **Expressões Regulares Insensíveis a Caixa:** Permitem flexibilidade diante de variações de texto e internacionalização (ex.: `/confirmar|salvar|save/i`).
- **Sem Esperas Fixas:** Nenhum teste utiliza `page.waitForTimeout()`. O Playwright gerencia auto-waitings nativos em conjunto com web-first assertions (`expect(locator).toBeVisible()`).

### 4. Mocking Determinístico e Injeção de Sessão
Para viabilizar a execução veloz e isolada dos testes (sem dependência de serviços externos, Google OAuth ou dados voláteis no banco relacional):
- **Sessão Simulada (`setupAuthenticatedSession`):** Injeta tokens JWT (`accessToken`, `refreshToken`) e perfis de usuário (`ADMIN`, `STANDARD`, `UNASSIGNED`) diretamente no `localStorage` antes da carga do DOM via `page.addInitScript()`.
- **Mocks de API (`mockApiRoutes`):** Intercepta requisições HTTP (`**/api/**`), devolvendo payloads controlados para transações, cotações de moedas e listagem de usuários, prevenindo 401s inesperados.

---

## 📂 Estrutura do Repositório

```
finance-app-test-automation/
├── pages/                          # Camada de Page Objects (POM)
│   ├── BasePage.ts                 # Base comum com mocks de API, cabeçalho e injeção de sessão
│   ├── DashboardPage.ts            # Page Object do Dashboard financeiro e KPIs
│   ├── LoginPage.ts                # Page Object da tela de Login e OAuth2
│   ├── SettingsPage.ts             # Page Object de Configurações, temas e regionalização
│   ├── TransactionsPage.ts         # Page Object de Transações, busca e modais
│   ├── UsersPage.ts                # Page Object de Administração de Usuários (RBAC)
│   └── WaitingPage.ts              # Page Object da tela de espera (Waiting/Pendente)
├── tests/                          # Suíte de Especificações E2E (Playwright Specs)
│   ├── auth.spec.ts                # Cenários de US-AUT-01 e US-AUT-03
│   ├── dashboard.spec.ts           # Cenários de US-DSH-01 e US-DSH-03
│   ├── settings.spec.ts            # Cenários de US-CFG-01 e US-CFG-02
│   ├── transactions.spec.ts        # Cenários de US-TRN-01, US-TRN-05 e US-TRN-06
│   └── users.spec.ts               # Cenários de US-USR-01 e US-USR-02
├── playwright-report/              # Relatórios gerados pós-execução (HTML e test-results.json)
├── test-results/                   # Artefatos brutos de falhas (traces .zip, screenshots e vídeos)
├── package.json                    # Scripts e dependências do projeto
├── playwright.config.ts            # Configuração do Playwright, reporters e timeouts
├── tsconfig.json                   # Configurações do compilador TypeScript
└── README.md                       # Documentação técnica do repositório
```

---

## ⚙️ Pré-requisitos e Setup do Ambiente

### 1. Pré-requisitos de Sistema
- **Node.js:** Versão `18.x` ou `20.x` (LTS recomendada).
- **Gerenciador de Pacotes:** `npm` (v9+ ou v10+).
- **Navegador:** Chromium (gerenciado automaticamente pelo Playwright).
- **Aplicação Frontend:** A aplicação em produção no domínio oficial `https://monetizai.app.br/` (ou localmente em `http://localhost:5173` via variável de ambiente).

### 2. Instalação das Dependências

Clone este repositório (caso ainda não esteja no diretório) e instale as dependências:

```bash
# 1. Navegue para a pasta da automação
cd finance-app-test-automation

# 2. Instale as dependências Node.js
npm install

# 3. Instale o navegador Chromium do Playwright com as bibliotecas do SO
npx playwright install --with-deps chromium
```

### 3. Variáveis de Ambiente

A suíte conecta por padrão no domínio oficial `https://monetizai.app.br/`. Caso deseje executar contra o ambiente local ou outro endereço, configure a variável `BASE_URL`:

```bash
# Linux / macOS (apontando para ambiente local)
export BASE_URL="http://localhost:5173"

# Windows (PowerShell)
$env:BASE_URL="http://localhost:5173"

# Windows (CMD)
set BASE_URL=http://localhost:5173
```

### 4. Inicialização da Aplicação Frontend

Em um terminal separado, inicie o frontend da aplicação MonetizAI:

```bash
cd ../finance-app-frontend
npm install
npm run dev
```

> [!NOTE]
> Os testes utilizam interceptação de rotas (`mockApiRoutes` em `BasePage.ts`), portanto **não é estritamente obrigatório ter o backend Django/PostgreSQL rodando** para a maior parte dos testes funcionais da interface.

---

## 🚀 Guia de Execução dos Testes

O repositório fornece atalhos prontos via `package.json`:

### Executar Toda a Suíte (Modo Headless)
Executa todos os 22 testes em segundo plano e gera os relatórios:
```bash
npm test
```

### Executar em Modo Visual (Headed)
Abre a janela gráfica do navegador Chromium, permitindo visualizar as ações e preenchimentos em tempo real:
```bash
npm run test:headed
```

### Executar Interface Interativa do Playwright (UI Mode)
Abre o ambiente visual avançado do Playwright com time-travel debugging, inspeção de DOM e execução sob demanda:
```bash
npx playwright test --ui
```

### Executar em Modo Debug (Playwright Inspector)
Pausa a execução a cada passo e permite avançar linha a linha inspecionando seletores:
```bash
npm run test:debug
```

### Executar uma Suíte ou Arquivo Específico
Você pode rodar apenas o arquivo de teste desejado:
```bash
# Autenticação
npx playwright test auth.spec.ts

# Dashboard e Indicadores
npx playwright test dashboard.spec.ts

# Configurações e Temas
npx playwright test settings.spec.ts

# Transações
npx playwright test transactions.spec.ts

# Gestão de Usuários
npx playwright test users.spec.ts
```

### Executar Filtrando por Título de Teste ou User Story
```bash
# Executa apenas os testes relacionados a US-TRN-06 (modal de descarte)
npx playwright test -g "US-TRN-06"

# Executa testes que cobrem logout
npx playwright test -g "logout"
```

### Visualizar o Relatório HTML
Após rodar os testes, abra o relatório interativo gerado:
```bash
npm run report
```

### Inspeção Post-Mortem com Playwright Trace Viewer
Quando um teste falha, um arquivo de trace detalhado (`trace.zip`) é gravado em `test-results/`. Para inspecionar visualmente cada ação da falha:
```bash
npx playwright show-trace test-results/<pasta-do-teste-falho>/trace.zip
```

---

## ⚙️ Configuração do Playwright

O arquivo [`playwright.config.ts`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/finance-app-test-automation/playwright.config.ts) foi parametrizado especificamente para estabilidade e geração de telemetria precisa para o sistema de autocura:

```typescript
export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // Execução sequencial para garantir estado previsível
  retries: 0,           // 0 retentativas para que a falha real acione imediatamente o Self-Healing
  workers: 1,           // 1 worker determinístico
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'playwright-report/test-results.json' }], // Alimenta os agentes LLM
    ['list']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://monetizai.app.br',
    trace: 'retain-on-failure',      // Salva snapshot completo da execução em falhas
    screenshot: 'only-on-failure', // Captura imagem exata da tela no momento do erro
    video: 'retain-on-failure',      // Grava o vídeo da execução que resultou em erro
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
```

> [!IMPORTANT]
> **Por que retries = 0 e workers = 1?**  
> Em pipelines comuns, retentativas automáticas (`retries: 2`) mascaram erros intermitentes. Para a pesquisa de **Self-Healing autônomo**, a falha imediata e determinística é essencial para que o orquestrador capture o erro real e dispare o fluxo corretivo sem desperdício de tempo ou contexto contaminado.

---

## 🤖 Integração com o Sistema de Self-Healing

Esta suíte atua como componente chave na arquitetura multiagente de autocura:

```mermaid
flowchart TD
    subgraph Test_Runner["1. Automação E2E (Playwright)"]
        A[Execução dos Testes Playwright] -->|Falha em Seletor / Asserção| B["playwright-report/test-results.json"]
        A -->|Artefatos de Erro| C["test-results/ (Traces, Screenshots)"]
    end

    subgraph MultiAgent_Framework["2. Sistema Multiagente de Self-Healing"]
        B --> D[Orquestrador Python]
        C --> D
        D --> E["AnalystAgent: Análise de Causa Raiz e Diagnóstico"]
        E --> F["HealerAgent: Síntese de Correção do Page Object"]
        F --> G["VerifierAgent: Reexecução da Suíte Playwright"]
    end

    subgraph Delivery["3. Conclusão e Entrega"]
        G -->|Testes Aprovados| H["GitManager: Criação de Branch & Pull Request"]
        G -->|Nova Falha| E
    end
```

1. **Geração de Telemetria:** No encerramento da execução, o reporter JSON compila a stack trace detalhada, mensagens de erro e locators falhos em `playwright-report/test-results.json`.
2. **Diagnóstico Automatizado:** O `AnalystAgent` (alimentado por modelos Gemini) identifica o seletor obsoleto confrontando a stack trace com o DOM atual.
3. **Regeneração de Page Object:** O `HealerAgent` reescreve a classe correspondente em `pages/` (por exemplo, [`TransactionsPage.ts`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/finance-app-test-automation/pages/TransactionsPage.ts)).
4. **Verificação Empírica:** O `VerifierAgent` invoca `npx playwright test` novamente para atestar que a autocura foi bem-sucedida antes de submeter a contribuição ao repositório via Pull Request.

---

## ☁️ Esteira de CI/CD (GitHub Actions)

A suíte é validada continuamente pelo workflow [`.github/workflows/e2e-self-healing.yml`](file:///C:/Users/guilh/OneDrive/Documentos/TCC/.github/workflows/e2e-self-healing.yml):

- **Gatilhos:** Executado em `push` e `pull_request` nas branches `main` e `develop`.
- **Ambiente:** Runners Ubuntu rodando Node.js 20 e Python 3.11 em paralelo.
- **Armazenamento de Evidências:** Relatórios HTML e traces de falhas são enviados automaticamente para um bucket seguro **AWS S3** provisionado via **Terraform**, permitindo auditoria histórica dos testes.

---

## 🛠️ Diagnóstico e Resolução de Problemas (Troubleshooting)

### 1. Erro de Conexão: `net::ERR_CONNECTION_REFUSED at http://localhost:5173`
**Causa:** O servidor frontend do Vite não está rodando ou subiu em uma porta diferente.  
**Solução:**
- Certifique-se de iniciar o frontend em outro terminal:
  ```bash
  cd ../finance-app-frontend && npm run dev
  ```
- Se o Vite subiu em outra porta (ex.: `5174`), execute os testes informando o `BASE_URL`:
  ```bash
  $env:BASE_URL="http://localhost:5174"; npm test
  ```

### 2. Dependências de Sistema Faltando no Chromium (`Host system is missing dependencies`)
**Causa:** Bibliotecas nativas do sistema operacional necessárias para o Chromium não foram encontradas.  
**Solução:**
```bash
npx playwright install --with-deps chromium
```

### 3. Validação de Tipagem TypeScript sem Executar Navegador
Para checar se alterações em Page Objects introduziram erros de sintaxe ou tipos:
```bash
npx tsc --noEmit
```

---

## 📄 Licença e Autoria

Este projeto faz parte do Trabalho de Conclusão de Curso (TCC) em Engenharia/Ciência da Computação de **Guilherme Silva**, focado em automação de testes E2E resilientes e sistemas multiagentes de autocura para aplicações web.
