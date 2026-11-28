# Simulado CCAR-F — Claude Certified Architect – Foundations

Simulado **não oficial** da prova **CCAR-F (Claude Certified Architect – Foundations)**, feito para rodar direto no navegador e ser publicado no **GitHub Pages**.

> 🇺🇸 *Unofficial CCAR-F mock exam: 2,472 scenario-based questions, 8 languages, 120-minute timer, results only at the end. Static site, no build step — see [English summary](#english-summary).*

## Certificações

A página inicial (`index.html`) lista as 5 certificações Claude:

| Código | Certificação | Status |
|---|---|---|
| CCAO-F | Claude Certified Associate – Foundations | em breve |
| CCDV-F | Claude Certified Developer – Foundations | em breve |
| CCDV-P | Claude Certified Developer – Professional | em breve |
| **CCAR-F** | Claude Certified Architect – Foundations (CCA-F) | `ccar-f.html` — 2.472 questões, 60 por prova, 4 de 6 cenários |
| **CCAR-P** | Claude Certified Architect – Professional | `ccar-p.html` — 210 questões, 70 por prova, sorteio pelos pesos dos 7 domínios (guia v1.1) |

**Sobre “questões reais”:** o conteúdo das provas é confidencial (os candidatos assinam um acordo de confidencialidade) e nenhum material deste projeto vem de provas reais. O banco da CCAR-P são as 210 questões **originais** de Utkarsh Agarwal (MIT), escritas sobre o blueprint oficial v1.1 — por enquanto só em inglês, com a interface nos 8 idiomas. A prova real tem 60 itens pontuados + 10 não pontuados; aqui os 70 contam.

Reimportar: `node tools/import-community.mjs <repo>/professional/mock-exam professional`.

## O que o simulado faz

| Recurso | Detalhe |
|---|---|
| Formato da prova | 60 questões, **120 minutos**, nota mínima **720/1000**, múltipla escolha e **múltipla resposta** (“selecione 2”) |
| Cenários | **4 sorteados de 6** a cada prova (15 questões por cenário), como na prova real |
| Bancos | **Principal:** 2.112 questões (96 tipos × 22 contextos) em 8 idiomas · **Comunidade:** 360 questões em inglês de Utkarsh Agarwal (MIT), com 18 de múltipla resposta · ou **os dois** (2.472) |
| Resultado | Você **só vê o que acertou ou errou no final**: nota estimada, aprovado/reprovado, desempenho por cenário e por domínio, revisão com explicação |
| Idiomas | Português (Brasil), English, Español, Français, Deutsch, 中文（简体）, हिन्दी, العربية (RTL), no **seletor no canto superior direito** |
| Cronômetro | Não pausa; ao zerar, a prova é entregue sozinha. Recarregar a página não perde o progresso |
| Extras | Marcar questão para revisão, navegação por número, atalhos de teclado (A–D / 1–4, ← →), tema claro/escuro, impressão do resultado, layout para celular |

### Os 6 cenários e 5 domínios

| Cenário | | Domínio (peso) |
|---|---|---|
| Agente de Resolução de Suporte ao Cliente | | D1 Arquitetura Agêntica e Orquestração (27%) |
| Geração de Código com Claude Code | | D2 Design de Ferramentas e Integração MCP (18%) |
| Sistema de Pesquisa Multiagente | | D3 Configuração e Fluxos do Claude Code (20%) |
| Produtividade do Desenvolvedor com Claude | | D4 Engenharia de Prompt e Saída Estruturada (20%) |
| Claude Code para Integração Contínua | | D5 Gestão de Contexto e Confiabilidade (15%) |
| Extração de Dados Estruturados | | |

### Como os bancos são formados

Cada **tipo de questão** (96 no total, 16 por cenário) testa um conceito do guia da prova — por exemplo, “usar hook em vez de prompt para regras que precisam valer 100% das vezes”. Cada tipo é aplicado a **22 contextos de empresa** (banco, hospital, seguradora, e-commerce…), que mudam o texto da situação e alguns números. Na prova, cada tipo aparece no máximo uma vez, e a posição da resposta correta é sorteada.

O validador também garante que a alternativa correta **não seja sistematicamente a mais longa** (máx. 40% por cenário e idioma), para que não dê para acertar “pelo tamanho”.

O **banco da comunidade** vem dos 6 simulados Foundations do repositório [claude-architect-exam-guide](https://github.com/utkarsh1agarwal/claude-architect-exam-guide) (MIT, Utkarsh Agarwal), importados com `tools/import-community.mjs`. As questões ficam em inglês (com aviso nos outros idiomas); as alternativas são embaralhadas e as letras citadas entre parênteses nas explicações são remapeadas. Detalhes em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Para reimportar após atualizações do repositório de origem:

```bash
node tools/import-community.mjs <caminho>/claude-architect-exam-guide-main/mock-exam
```

## Rodar localmente

Não há dependências nem etapa de build.

```bash
# opção 1: abrir direto
#   clique duas vezes em index.html

# opção 2: servidor local
python -m http.server 8080
# abra http://localhost:8080
```

### Testes e validação (Node.js 20+)

```bash
npm run validate   # confere o banco: 6 idiomas completos, placeholders, viés de tamanho, ≥ 2000 questões
npm test           # testes do motor: sorteio, embaralhamento, pontuação, aprovação
npm run check      # os dois
```

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `ccar-f-simulado`) e envie esta pasta:
   ```bash
   git init -b main
   git add .
   git commit -m "feat: simulado CCAR-F"
   git remote add origin https://github.com/<seu-usuario>/ccar-f-simulado.git
   git push -u origin main
   ```
2. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. O workflow `.github/workflows/pages.yml` roda os testes e publica o site. O endereço fica em
   `https://<seu-usuario>.github.io/ccar-f-simulado/`.

## Estrutura

```
index.html                 página única (início, prova, resultado)
assets/css/style.css       estilos, tema claro/escuro, responsivo, RTL, impressão
assets/js/i18n.js          textos da interface, nomes de cenários e domínios (8 idiomas)
assets/js/contexts.js      22 contextos de empresa usados para variar as questões
assets/js/engine.js        sorteio da prova, renderização, pontuação, validação do banco
assets/js/bank/*.js        96 tipos de questão (16 por cenário) em 6 idiomas + community.js (360 questões)
assets/js/bank/lang/       traduções em alemão e francês (de-1/2, fr-1/2)
assets/js/app.js           interface: telas, cronômetro, persistência, idioma, tema
tools/validate.mjs         validador do banco
tools/import-community.mjs importador do banco da comunidade
tests/engine.test.mjs      testes unitários (node:test)
```

### Adicionar um tipo de questão

Em `assets/js/bank/<cenario>.js`, adicione um objeto:

```js
{
  id: 'sup17', d: 2,            // id único e domínio (1–5)
  n: [10, 20, 30],              // opcional: valores para {n}
  t: {
    en: ['situação com {items} e {n}', 'CORRETA', 'errada', 'errada', 'errada', 'explicação'],
    pt: [ ... ], es: [ ... ], zh: [ ... ], hi: [ ... ], ar: [ ... ],
    // de e fr ficam em assets/js/bank/lang/*.js (CCAR.addTranslations)
  },
}
```

A alternativa correta é sempre a **segunda posição** do array; o motor embaralha na hora da prova. Rode `npm run check` antes do commit.

## Fontes e aviso

- Formato e tópicos baseados em informações públicas sobre a prova (guia oficial do exame v1.1, resumido no repositório claude-architect-exam-guide) e nos materiais de estudo da pasta original (questões de prática e *The Architect's Playbook*), usados **apenas como referência de conceitos** no banco principal.
- O banco da comunidade é conteúdo MIT de terceiros, usado com atribuição (ver [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
- A nota é uma **estimativa linear** de 100 a 1000; a Anthropic usa escala própria. Número de questões, tempo e pesos podem mudar — confira sempre o guia oficial.
- **Projeto independente, sem vínculo com a Anthropic nem endosso dela.** “Claude” e “Claude Code” são marcas da Anthropic.

## English summary

Unofficial, static mock exam for the **Claude Certified Architect – Foundations (CCAR-F)** certification.
60 questions in 120 minutes, 4 of 6 scenarios drawn per attempt, 720/1000 to pass, results shown only after submission (score estimate, per-scenario and per-domain breakdown, full review with explanations).
The main bank holds 2,112 questions (96 original question types × 22 business contexts) in English, Brazilian Portuguese, Spanish, French, German, Simplified Chinese, Hindi and Arabic (RTL), switchable from the top-right dropdown. An optional community bank adds 360 English questions (18 multiple-response) from Utkarsh Agarwal's MIT-licensed claude-architect-exam-guide.
Run `npm run check` to validate the bank and run the tests; push to `main` with Pages set to *GitHub Actions* to deploy.
Not affiliated with or endorsed by Anthropic. Licensed under MIT.
