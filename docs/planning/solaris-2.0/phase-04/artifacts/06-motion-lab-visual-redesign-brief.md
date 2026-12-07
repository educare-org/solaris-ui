# Phase 04 — Motion Lab Visual Redesign Brief (verbatim task)

> Source: maintainer task issued 2026-12-02 (new session), persisted verbatim.
> This file is the task record only. It does NOT replace `phase-04/PHASE_SPEC.md`
> (contract revision `phase-04/r1`, untouched). Language of the verbatim block:
> Brazilian Portuguese, preserved by explicit instruction.

---

# SOLARIS UI — Motion Lab Visual Redesign

## Human Visual Review — REJECTED

O mantenedor avaliou visualmente a implementação atual do Motion Lab e não aprovou sua apresentação.

A infraestrutura funcional apresenta resultados promissores, mas a composição visual reproduz excessivamente os padrões antigos do showcase, cuja reformulação já está prevista no Master Plan.

O Motion Lab atual parece uma página técnica de testes, não uma experiência de experimentação de um design system refinado.

O aceite funcional não implica aceite estético.

## 1. Objective

Reformule exclusivamente a experiência visual do Motion Lab.

Utilize esta página como piloto localizado da futura linguagem visual do showcase.

Direção:

- Quiet Precision & Fluid Intelligence.
- Apple: clareza e protagonismo da experiência.
- Linear: profundidade, contenção e precisão.
- Vercel: tipografia, geometria e composição técnica.
- Transitions.dev: experimentação interativa de movimento.
- Solaris: identidade original, sem reprodução direta das referências.

Carregue solaris-interface-guidelines, solaris-motion e solaris-simplification.

Consulte as decisões aprovadas das fases 02, 03 e 04.

## 2. Problems Identified

Corrija os problemas observados pelo mantenedor:

- Botões excessivamente largos.
- Badge Experimental ocupando toda a linha.
- Demonstrações visualmente pequenas.
- Ausência de áreas de experimentação bem delimitadas.
- Controles sem labels contextuais.
- Agrupamentos numéricos sem unidade ou significado evidente.
- Gráficos de easing pequenos e pouco informativos.
- Ausência de hierarquia visual entre experimentação e documentação.
- Botões com labels duplicadas e ambíguas.
- Stagger demonstrado por pontos excessivamente pequenos.
- Continuidade espacial sem uma composição visual representativa.
- Rotação orbital sem protagonismo.
- Blocos de código excessivamente dominantes.

Não considere a simples aplicação de componentes existentes como garantia de qualidade visual.

## 3. Information Architecture

Organize a página em áreas coerentes:

- Foundations.
- Interactions.
- Presence.
- Spatial Motion.
- Institutional Motion.
- Developer Reference.

Preserve todos os comportamentos funcionais relevantes já implementados.

Adapte a navegação interna à nova organização, mantendo acessibilidade e responsividade.

Não crie navegação redundante.

## 4. Visual Composition

Estabeleça uma hierarquia clara entre:

- Section introduction.
- Interactive stage.
- Configuration controls.
- Computed parameters.
- Technical examples.

Utilize superfícies Carbon, bordas sutis, espaço negativo, Geist Sans e Geist Mono.

Prefira profundidade tonal em vez de sombras exageradas.

Não utilize indiscriminadamente:

- Gradientes.
- Glassmorphism.
- Glow.
- Cores decorativas.
- Badges.
- Cards aninhados.
- Botões de largura integral.

Use componentes existentes em suas variantes apropriadas.

Aplique estilos locais de composição quando necessário, respeitando os tokens e contratos normativos.

Não introduza valores arbitrários em substituição aos tokens existentes.

## 5. Interactive Stages

Cada demonstração relevante deve possuir uma área visual proporcional à experiência apresentada.

### Motion Profiles

- Trilhas de movimento equivalentes.
- Origem e destino claramente identificáveis.
- Comparação simultânea.
- Reprodução manual.
- Duração e parâmetros efetivamente computados.
- Distinção perceptível entre Off, Subtle, Standard e Expressive.

### Easing Explorer

- Gráfico em dimensão adequada.
- Eixos de tempo e progresso.
- Representação matemática correta das curvas.
- Overshoot visível quando existente.
- Controle de duração.
- Identificação da curva selecionada.
- Comparação simultânea de curvas.
- Alteração de destino durante movimento.
- Valores CSS correspondentes.

Não represente uma curva com overshoot utilizando um gráfico que recorte a região acima de 100%.

### Interactions

Demonstre componentes em proporções naturais.

Não estenda botões ou segmented controls para preencher toda a área sem justificativa.

Permita experimentar estados enabled, disabled e loading quando aplicável.

Identifique claramente cada comportamento.

### Presence

Utilize exemplos realistas e distintos para overlays, expansion e recolhimento.

Identifique os controles de abertura por finalidade.

Demonstre origem espacial, interrupção e reabertura.

### Stagger

Substitua a demonstração exclusivamente composta por pontos pequenos por uma sequência de elementos visualmente representativos.

Permita perceber a entrada individual, o intervalo e a duração total.

Preserve o limite de atraso acumulado.

### Spatial Motion

Apresente uma transformação espacial perceptível, com área adequada para expansão, recolhimento, redirecionamento e reversão.

Utilize infraestrutura real.

Não apresente uma simples troca de label como demonstração suficiente de toda a continuidade espacial.

### Orbital Rotation

Crie uma área institucional própria.

Utilize o ativo canônico Balanced R1 em dimensão de destaque.

Permita também testar tamanhos de produção.

Preserve:

- 180 degrees.
- Clockwise.
- 680 ms.
- Fluid ease-out.
- Core and wordmark static.
- No fade.
- No scaling.
- No automatic loop.

Não altere a geometria institucional.

Preserve o favicon e o header aprovados.

## 6. Developer Experience

Disponibilize informações técnicas junto às demonstrações correspondentes.

Apresente:

- Tokens ativos.
- Valores computados.
- Perfil efetivo.
- Duração.
- Easing.
- Intensidade.
- Reduced-motion status.

Os exemplos de consumo devem ser acessíveis, copiáveis e preferencialmente recolhidos por padrão.

Diferencie recursos estáveis de experimentais.

Não apresente valores estáticos como se fossem parâmetros efetivamente computados.

## 7. Responsive and Accessible Composition

Valide:

- Light.
- Dark.
- High contrast.
- Mobile.
- Desktop.
- Ultra-wide.
- Keyboard.
- Focus.
- Reduced motion.
- Text expansion and localization.

Preserve os três idiomas.

Não sacrifique contraste, área interativa ou legibilidade para obter uma composição minimalista.

## 8. Visual Approval

Antes de consolidar a implementação, produza uma composição localizada com as principais áreas representativas:

- Motion Profiles.
- Easing Explorer.
- Orbital Rotation.

Disponibilize capturas reais no navegador.

Solicite aprovação humana da direção visual.

Utilize o Design Reviewer para avaliar especificamente:

- Hierarquia.
- Proporções.
- Espaço negativo.
- Alinhamento.
- Tipografia.
- Consistência.
- Qualidade das superfícies.
- Clareza dos controles.
- Personalidade institucional.

Não substitua avaliação estética por resultados de testes ou correções de i18n.

Aproveite a aprovação da direção visual para concluir as áreas restantes.

## 9. Scope and Governance

Não reformule integralmente o showcase.

Não modifique header, sidebar ou navegação global sem necessidade estritamente localizada.

Não reimplemente a infraestrutura de Motion.

Não altere componentes globais apenas para corrigir problemas de composição desta página.

Não introduza dependências.

Preserve os resultados técnicos válidos anteriores.

Execute testes pertinentes às alterações realizadas e os gates obrigatórios de encerramento.

Atualize STATE.md, DECISIONS.md e os artefatos pertinentes.

Preserve D-GIT-001.

Não faça staging, commit, merge ou push.

Não inicie a fase 05.

Encerre aguardando aprovação estética humana.

---

_End of verbatim brief (source: session task 2026-12-02)._
