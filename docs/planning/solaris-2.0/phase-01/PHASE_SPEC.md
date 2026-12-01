# Solaris 2.0 — Phase 01 Contract (PHASE_SPEC)

> Source: maintainer task issued 2026-12-01, persisted verbatim as the phase contract.
> Language of this file: original task language (Brazilian Portuguese) preserved by explicit instruction (§2.2).
> Do NOT replace this contract with a summary. Do NOT modify without explicit maintainer authorization.
> Approved changes must be logged in `../DECISIONS.md` with traceability to the affected contract.
> Contract revision: `phase-01/r1` (initial persistence, 2026-12-01).

---

# SOLARIS UI — PHASE 01

## Technical & Visual Baseline

A fase 00 — Governance & AI Hardening foi aceita pelo mantenedor para progressão do projeto.

Inicie a fase 01 conforme o Solaris Master Plan 2.0, considerando as decisões posteriores tomadas durante a implementação da fase 00.

Esta tarefa contempla também a incorporação das skills inspiradas no Ponytail e a implementação de um protocolo permanente de continuidade entre sessões.

Execute o escopo autorizado integralmente, sem solicitações repetitivas de aprovação para operações rotineiras.

Responda exclusivamente em português do Brasil. Preserve o inglês na documentação técnica permanente, código, identificadores, branches e instruções internas dos agentes. Relatórios operacionais destinados ao mantenedor devem ser produzidos em português.

# 1. Objetivo

Estabelecer um baseline técnico, arquitetural, funcional e visual reproduzível do Solaris antes da reformulação.

O objetivo é compreender o estado atual, identificar oportunidades de simplificação e riscos, preservar implementações de qualidade e produzir evidências para orientar as fases seguintes.

A reformulação seguirá a filosofia aprovada:

**Quiet Precision & Fluid Intelligence.**

Princípio de engenharia:

**Strict for maintainers. Simple for consumers.**

Princípio de simplificação:

**Minimum necessary code. Maximum necessary reliability.**

Não implemente o redesign nesta fase.

Não trate propostas experimentais do Master Plan como contratos definitivos.

# 2. Context Persistence Protocol — obrigatório

A execução poderá atravessar múltiplas sessões independentes do OpenCode devido aos limites de contexto dos modelos.

A continuidade não pode depender exclusivamente do histórico da conversa, da memória do modelo ou de prompts resumidos produzidos ao final de uma sessão.

Implemente um mecanismo persistente de continuidade baseado em arquivos do repositório.

## 2.1. Estrutura

Reutilize a organização documental existente. Caso não exista uma estrutura equivalente, adote:

- `docs/planning/solaris-2.0/MASTER_PLAN.md`
- `docs/planning/solaris-2.0/DECISIONS.md`
- `docs/planning/solaris-2.0/phase-01/PHASE_SPEC.md`
- `docs/planning/solaris-2.0/phase-01/STATE.md`
- `docs/planning/solaris-2.0/phase-01/artifacts/`
- `.opencode/skills/solaris-continuity/SKILL.md`

Evite fontes documentais concorrentes.

Localize o Master Plan existente. Caso não esteja disponível, registre a ausência e não reconstrua decisões estratégicas por suposição.

## 2.2. Contrato da fase

Persista integralmente as instruções desta tarefa em `PHASE_SPEC.md`.

O arquivo deve preservar o conteúdo original, incluindo:

- Objetivos.
- Escopo.
- Restrições.
- Autorizações.
- Critérios de aceite.
- Responsabilidades dos agentes.
- Política de idioma.
- Limitações de autonomia.
- Entregáveis.
- Condição de encerramento.

Não substitua este contrato por um resumo.

Não modifique o contrato da fase sem autorização explícita do mantenedor.

Registre alterações aprovadas em DECISIONS.md, com referência ao contrato afetado. Preserve a rastreabilidade da instrução original.

## 2.3. Estado de execução

Mantenha STATE.md conciso e continuamente atualizado.

Registre:

- Fase ativa.
- Revisão do contrato.
- Branch e HEAD atuais.
- Estado do worktree.
- Arquivos modificados e alterações não commitadas relevantes.
- Pacotes de trabalho concluídos.
- Pacotes em execução.
- Pacotes pendentes.
- Evidências e caminhos dos artefatos produzidos.
- Comandos relevantes executados e respectivos resultados.
- Decisões aprovadas.
- Hipóteses ainda não verificadas.
- Bloqueios.
- Revisões independentes concluídas.
- Próxima ação concreta.
- Critérios de aceite ainda pendentes.

Não reproduza logs extensos, código-fonte ou relatórios completos no STATE.md. Utilize referências aos artefatos correspondentes.

Atualize o estado ao concluir cada pacote de trabalho, receber uma decisão relevante, encontrar um bloqueio ou preparar uma transferência de sessão.

Não espere o esgotamento do contexto.

## 2.4. Registro de decisões

Mantenha DECISIONS.md como registro rastreável das decisões do projeto.

Diferencie explicitamente:

- APPROVED: decisão aprovada pelo mantenedor.
- PROPOSED: proposta ainda não aprovada.
- REJECTED: proposta rejeitada.
- SUPERSEDED: decisão substituída por outra.
- IMPLEMENTATION: escolha técnica delegada ao agente dentro do escopo autorizado.

Registre identificador, data, decisão, justificativa, origem da autorização e contratos afetados.

Nunca transforme uma recomendação ou hipótese em decisão aprovada.

Registre a alteração autorizada da cobertura de branches para 83%.

## 2.5. Skill de continuidade

Crie ou adapte a skill `solaris-continuity`.

A skill deve definir os procedimentos de:

- Inicialização de uma tarefa.
- Identificação da fase ativa.
- Carregamento das instruções.
- Registro de progresso.
- Preparação de checkpoints.
- Transferência de sessão.
- Retomada em sessão nova.
- Encerramento de fase.

Atualize AGENTS.md para tornar obrigatório o protocolo em tarefas de longa duração.

Mantenha AGENTS.md conciso. Não incorpore nele o conteúdo integral de todas as fases.

Valide a descoberta e o carregamento da skill na instalação efetiva do OpenCode 2.4.2.

Se houver um mecanismo nativo adequado para comandos de retomada ou checkpoint, utilize-o somente após verificar sua compatibilidade. Não introduza plugins ou mecanismos complexos desnecessários.

## 2.6. Procedimento de retomada

Ao iniciar uma nova sessão para continuar uma fase:

1. Leia AGENTS.md e os documentos normativos aplicáveis.
2. Leia o Master Plan e as decisões pertinentes.
3. Leia integralmente PHASE_SPEC.md.
4. Leia STATE.md.
5. Confira branch, HEAD, worktree e alterações locais.
6. Verifique a existência das evidências necessárias.
7. Identifique tarefas interrompidas ou parcialmente concluídas.
8. Continue pela próxima ação registrada.

Não repita tarefas concluídas com evidência válida.

Não considere resultados de testes provenientes de outra revisão como automaticamente válidos para o código atual.

Em caso de divergência entre o estado registrado e o workspace, reconcilie as evidências antes de continuar.

Não descarte alterações locais, não realize reset, stash ou checkout destrutivo para reproduzir o estado anterior.

## 2.7. Transferência de contexto

Quando a sessão precisar ser encerrada por limite de contexto:

- Finalize ou registre o estado exato da operação em andamento.
- Atualize STATE.md.
- Registre decisões novas em DECISIONS.md.
- Preserve os caminhos das evidências.
- Informe operações ou processos ainda em execução.
- Informe a próxima ação concreta.
- Indique o que não foi validado.

Produza somente uma instrução curta de retomada que referencie os arquivos persistidos.

Não gere outro prompt completo da fase.

Não permita que resumos de compactação ou handoff substituam os documentos originais.

Se o mecanismo de compactação não oferecer hooks confiáveis, utilize checkpoints regulares. Não afirme que a compactação garante a preservação integral das instruções.

## 2.8. Critério de aceite da continuidade

Valide o protocolo por meio de uma sessão independente, preferencialmente utilizando outro contexto ou agente quando isso for tecnicamente possível.

A sessão de validação deverá demonstrar que consegue identificar:

- Fase ativa.
- Escopo autorizado.
- Restrições de edição.
- Política de idioma.
- Thresholds de qualidade.
- Tarefas concluídas.
- Decisões pendentes.
- Próxima ação.

Não considere uma declaração textual de que os arquivos foram carregados como prova suficiente. Verifique referências e informações concretas extraídas deles.

Caso não seja possível executar uma sessão independente, registre NOT RUN e disponibilize um procedimento curto para validação pelo mantenedor.

# 3. Ponytail — Simplification & Code Quality

Incorpore a filosofia do Ponytail à infraestrutura de desenvolvimento do Solaris antes de iniciar os inventários.

Repositório oficial:

https://github.com/dietrichgebert/ponytail

Consulte diretamente:

- `skills/ponytail/SKILL.md`
- `skills/ponytail-review/SKILL.md`
- `INSTALL.md`
- `LICENSE`

## 3.1. Integração

Crie ou adapte as skills:

- `.opencode/skills/solaris-simplification/SKILL.md`
- `.opencode/skills/solaris-code-review/SKILL.md`

Preserve a atribuição original, a licença MIT e a referência à revisão upstream utilizada.

Não instale inicialmente o plugin completo.

Não introduza dependências de runtime.

Não crie subagentes adicionais exclusivamente para o Ponytail.

Integre as skills aos agentes existentes:

- Solaris Developer: simplificação de código.
- Code Quality Reviewer: revisão de complexidade.
- Compliance Reviewer: verificação da preservação dos contratos.

Não imponha as restrições de simplificação à profundidade do Adversarial QA ou do Test Engineer.

## 3.2. Princípios obrigatórios

Antes de propor ou escrever código:

1. Questione se a implementação precisa existir.
2. Procure soluções equivalentes no próprio Solaris.
3. Avalie recursos nativos da plataforma compatíveis com os contratos.
4. Avalie dependências já instaladas.
5. Escolha a menor implementação completa, legível e sustentável.
6. Preserve a validação necessária.

Aplique KISS, YAGNI e DRY com discernimento.

Evite:

- Abstrações especulativas.
- Wrappers redundantes.
- Estados duplicados.
- Signals e effects desnecessários.
- Propriedades sem utilidade comprovada.
- Generalizações prematuras.
- Dependências para resolver problemas triviais.
- Fragmentação artificial de funções.
- Comentários narrativos desnecessários.

Preserve:

- Arquitetura e folder contracts.
- APIs públicas.
- Segurança.
- Acessibilidade.
- SSR e hidratação.
- Internacionalização.
- Comportamento.
- Qualidade visual.
- Testes e invariantes.
- Extensibilidade arquitetural aprovada.

Não utilize quantidade de linhas como critério isolado de qualidade.

Não remova funcionalidades públicas sem aprovação.

Não introduza comentários `shortcut:` que violem a política de comentários do Solaris.

Não contorne regras do SonarQube para melhorar artificialmente métricas.

A documentação normativa do Solaris possui precedência sobre as instruções do Ponytail.

Utilize Full como referência de comportamento padrão das skills adaptadas. Reserve a abordagem Ultra para auditorias explicitamente solicitadas.

Não presuma que os comandos ou mecanismos de mudança de modo do plugin original estarão disponíveis nas skills locais.

## 3.3. Aplicação durante esta fase

Utilize o Ponytail para identificar e priorizar oportunidades de simplificação, sem alterar código de produção.

Para cada oportunidade relevante, registre:

- Arquivo e trecho.
- Problema.
- Evidência.
- Justificativa.
- Solução proposta.
- Impacto esperado.
- Risco de regressão.
- Fase recomendada para implementação.

Identifique também abstrações cuja complexidade é necessária e deve ser preservada.

Valide o carregamento efetivo das skills pelos agentes responsáveis.

# 4. Estado inicial e encerramento operacional da fase 00

Considere os resultados relatados ao final da fase 00:

- Statements: 90.14%.
- Branches: 83.06%.
- Functions: 92.82%.
- Lines: aproximadamente 92.50%.
- 336 arquivos de testes.
- 5873 testes aprovados.
- Provider V8 funcional.
- D-01 e D-03 corrigidos.
- D-02 reservado para a fase 07.

Os resultados acima são referências históricas até serem confirmados para a revisão analisada.

O threshold de branches foi expressamente reduzido pelo mantenedor para 83%. Os demais permanecem em 85%.

Verifique:

- Branch, HEAD e worktree.
- Integração da branch final da fase 00.
- Consistência documental dos thresholds.
- Disponibilidade dos agentes.
- Política de permissões efetiva.
- Estado dos canaries.
- Pendências de segurança não sensíveis.
- Vulnerabilidades residuais.
- Estado da skill Ponytail e da continuidade.

Execute `pnpm verify` sobre a revisão integrada, incluindo cobertura, SSR, build e validação de bundle, conforme os targets efetivamente configurados.

Caso algum gate obrigatório não faça parte do verify, execute-o separadamente quando necessário.

Reutilize evidências válidas da mesma revisão quando possível. Não duplique execuções caras sem justificativa.

Se a branch final ainda não estiver integrada, não realize merge automaticamente. Registre o estado e solicite apenas a autorização necessária para essa operação.

Não reabra a auditoria geral da fase 00.

Não inicie uma nova campanha para aumentar os percentuais de cobertura.

Pendências residuais devem ser classificadas por risco e registradas, sem investigação indefinida.

Não leia, imprima ou transmita credenciais reais. A revogação e substituição do PAT permanecem responsabilidade do mantenedor.

# 5. Autonomia e utilização dos agentes

Utilize a política de autonomia operacional estabelecida na fase 00.

Estão autorizados:

- Inspeção de arquivos.
- Comandos locais não destrutivos.
- Execução de checkers, testes e builds.
- Execução do showcase e Storybook.
- Playwright e exploração local.
- Geração de capturas e evidências.
- Consultas de documentação técnica.
- Delegação aos agentes pertinentes.
- Criação de artefatos de planejamento.
- Atualizações documentais estritamente necessárias ao protocolo de continuidade e às skills autorizadas.

Acione automaticamente os agentes conforme L1, L2 e L3.

Não acione toda a equipe indiscriminadamente.

Distribua os pacotes de trabalho evitando duplicação de contexto e investigação.

Responsabilidades:

- Solaris Lead: coordenação e consolidação.
- Developer: inventário técnico e arquitetural.
- Code Quality Reviewer: complexidade, duplicação e simplificação.
- Design Reviewer: análise visual baseada em evidências.
- Adversarial QA: exploração de estados e interações.
- Test Engineer: levantamento de lacunas comportamentais.
- Compliance Reviewer: contratos, documentação e consistência.

Preserve a independência dos revisores.

Nesta fase, o Test Engineer deverá identificar lacunas, não iniciar uma nova campanha de escrita de testes.

Não solicite aprovação intermediária para operações expressamente autorizadas.

Não realize commit, push, merge, publicação ou alterações remotas sem autorização explícita.

# 6. Component Inventory

Mapeie todos os componentes, diretivas, serviços e primitivas públicas.

Para cada item aplicável, registre:

- Nome, localização, categoria e responsabilidade.
- API pública e exports.
- Inputs, outputs e contratos relevantes.
- Variantes, tamanhos e estados.
- Dependências internas e externas.
- Integração com forms e ControlValueAccessor.
- Tokens utilizados.
- Comportamento responsivo.
- Internacionalização.
- Acessibilidade.
- SSR e hidratação.
- Estrutura de testes.
- Harnesses.
- Cobertura comportamental existente.
- Documentação e exemplos.
- Problemas conhecidos.

Utilize extração automatizada e ferramentas existentes quando viável.

Produza um inventário estruturado, evitando relatórios repetitivos por componente.

Diferencie fatos medidos, observações, estimativas e hipóteses.

Não altere componentes.

# 7. Design Foundations Audit

Inventarie as fundações visuais existentes:

- Tokens primitivos, semânticos e de componentes.
- Paletas e estados interativos.
- Contraste.
- Light, dark, system e modos de alto contraste efetivamente suportados.
- Tipografia e fontes.
- Escalas de espaçamento.
- Tamanhos.
- Radius, bordas e elevação.
- Densidades.
- Breakpoints.
- Configuração e customização pelo consumidor.
- Consistência entre componentes e showcase.

Identifique:

- Inconsistências.
- Duplicações.
- Valores legados.
- Fundações que merecem preservação.
- Lacunas de customização.
- Potenciais regressões de acessibilidade.

Não altere tokens, fontes, paletas ou geometrias.

Os valores experimentais definidos durante a concepção não são contratos definitivos.

# 8. Motion & Icon Inventory

## 8.1. Motion

Mapeie:

- Durações e easings.
- Tokens e primitivas.
- Animações existentes.
- Transições de entrada, saída e mudança de estado.
- Interrupções.
- Reversibilidade.
- Reduced motion.
- Potenciais problemas de fluidez.
- Animações que merecem preservação.

Analise especialmente Select e Segmented Control.

Não substitua animações de qualidade apenas para uniformizar a implementação.

Não implemente os futuros perfis de movimento.

## 8.2. Iconography

Inventarie:

- Quantidade efetiva de ícones.
- Variantes outline, solid e duotone.
- Overrides e fallbacks.
- Geometria e espessura.
- ViewBox.
- Registro e geração.
- Ícones animados.
- Consumo de bundle.
- Segurança.
- SSR.
- Consistência óptica em tamanhos representativos.

Produza contact sheets representativas para comparação entre variantes.

Identifique ícones que devem ser preservados, refinados, redesenhados ou investigados quanto ao suporte de variantes.

Diferencie complexidade essencial do registro de possíveis duplicações desnecessárias.

Não redesenhe ícones.

Não altere o pipeline de geração.

# 9. Data Visualization Audit

Mapeie a arquitetura atual do Chart Shell e dos renderizadores.

Registre:

- Tipos de gráficos efetivamente suportados.
- Contratos de dados.
- Filtros, períodos e métricas.
- Agregações.
- Legendas.
- Visibilidade de séries.
- Paletas.
- Eixos.
- Grids.
- Linhas de referência.
- Tooltips.
- Responsividade.
- Navegação por teclado.
- Descrições acessíveis.
- Animações.
- Representações alternativas em lista.
- Dependências.
- Oportunidades de extensibilidade.

Identifique comportamentos e funcionalidades existentes que devem ser preservados.

Diferencie melhorias visuais de mudanças estruturais.

Preserve D-02 como pendência semântica da fase 07.

Não implemente novos gráficos.

Não modifique renderizadores ou contratos de dados.

# 10. Complexity & Performance

Utilize a filosofia Ponytail adaptada ao Solaris e o Code Quality Reviewer.

Identifique:

- Estado duplicado.
- Signals e effects desnecessários.
- Funções com responsabilidades misturadas.
- Abstrações especulativas.
- Wrappers redundantes.
- Duplicação entre componentes.
- Dependências evitáveis.
- Regras SCSS redundantes.
- Código morto, mediante evidência.
- Caminhos de renderização potencialmente caros.
- Problemas de manutenção.
- Crescimento desnecessário da API.

Não proponha fragmentação artificial de funções apenas para reduzir métricas.

Registre indicadores quantitativos quando confiáveis:

- Linhas de produção e testes por componente.
- Dependências.
- Duplicação.
- Complexidade.
- Bundle.
- Benchmarks existentes.
- Distribuição da cobertura, quando relevante.

Linhas de código são indicadores auxiliares, não critérios de aprovação.

O SonarQube permanece IDE-only nesta etapa.

Caso não existam resultados acessíveis, declare a análise Sonar como NOT RUN ou BLOCKED. Não invente complexidade cognitiva oficial.

Meça o bundle atual e investigue sua composição utilizando as ferramentas existentes.

Diferencie:

- Tamanho bruto.
- Tamanho comprimido.
- Tamanho distribuído.
- Custo efetivo para aplicações consumidoras.
- Impacto potencial do tree-shaking.

Utilize benchmarks existentes de forma reproduzível.

Não invente budgets de desempenho.

Não instale novas ferramentas sem autorização.

Não implemente simplificações nesta fase.

# 11. Visual Baseline

Execute o showcase e/ou Storybook existentes.

Utilize Playwright para produzir capturas reais.

O Design Reviewer deverá analisar as imagens efetivamente produzidas.

Não inferir qualidade estética exclusivamente por código, markup ou descrições textuais.

## 11.1. Componentes representativos

Capture inicialmente:

- Button.
- Input e Form Field.
- Select.
- Segmented Control.
- Card.
- Dialog.
- Table.
- Calendar.
- Chart Shell.
- Rich Text Editor.
- Navegação.
- Composição do showcase.

Amplie o conjunto proporcionalmente aos riscos identificados.

## 11.2. Matriz visual

Considere:

- Light e dark.
- Alto contraste, quando aplicável.
- Desktop e mobile.
- Estados interativos.
- Densidades.
- Tamanhos.
- Idiomas relevantes.
- Reduced motion.
- Composição com outros componentes.

Não execute o produto cartesiano completo das configurações.

Priorize exemplos representativos e cenários críticos.

## 11.3. Evidências

Registre para cada evidência:

- Componente.
- Rota ou story.
- Viewport.
- Tema.
- Locale.
- Densidade.
- Estado.
- Dados utilizados.
- Revisão Git.
- Arquivo da captura.
- Observação visual associada.

Registre para movimento, interações e transições reais quando tecnicamente possível.

Identifique:

- Hierarquia visual.
- Geometria.
- Tipografia.
- Uso de cores.
- Densidade.
- Consistência.
- Fluidez.
- Identidade.
- Qualidade de composição.
- Problemas de acessibilidade.

Registre exemplos positivos que devem ser preservados, não apenas problemas.

Se o Design Reviewer não possuir acesso às imagens ou capacidade visual comprovada, registre a avaliação como BLOCKED e preserve as capturas para revisão humana.

Não fabrique avaliações estéticas.

Não substitua snapshots existentes.

Não aprove automaticamente baselines visuais.

# 12. Architecture & Package Map

Mapeie dependências lógicas entre componentes, serviços, fundações e ferramentas.

Considere as futuras fronteiras:

- Solaris Core.
- Solaris UI.
- Solaris Icons.
- Solaris Motion.
- Solaris Charts.

Identifique:

- Dependências circulares.
- Imports internos inadequados.
- Acoplamentos entre categorias.
- Serviços compartilhados.
- Barreiras à instalação independente.
- Oportunidades para secondary entry points.
- Riscos de compatibilidade pública.
- Impactos no tree-shaking.
- Dependências que dificultam extração de pacotes.

Preserve o monorepo atual.

Não realize extração física.

Não altere identificadores npm, imports públicos ou APIs.

Não introduza abstrações apenas para antecipar a modularização.

# 13. Classificação e priorização

Classifique os itens analisados conforme evidências:

- PRESERVE: implementação ou solução satisfatória.
- REFINE: boa fundação que necessita refinamento.
- SIMPLIFY: complexidade acidental ou duplicação.
- REDESIGN: problemas relevantes de experiência visual.
- REWORK: problemas estruturais ou comportamentais.
- INVESTIGATE: evidência insuficiente.

Um componente poderá receber múltiplas classificações.

Diferencie:

- Engenharia.
- Aparência.
- Movimento.
- Acessibilidade.
- Desempenho.

Não recomende reimplementações indiscriminadas.

Não classifique arquivos como problemáticos exclusivamente por quantidade de linhas.

Para cada recomendação relevante, indique a fase apropriada do Master Plan.

# 14. Entregáveis

Produza artefatos organizados e reutilizáveis:

1. Inventário do catálogo e APIs públicas.
2. Inventário de fundações visuais.
3. Inventário de motion.
4. Inventário e contact sheets de ícones.
5. Diagnóstico da arquitetura de gráficos.
6. Registro de complexidade e oportunidades de simplificação.
7. Mapa de dependências e fronteiras lógicas.
8. Baseline de qualidade e desempenho.
9. Acervo visual com índice de evidências.
10. Matriz de classificação por componente.
11. Backlog priorizado das próximas fases.
12. Estado persistente e registro de decisões.
13. Evidências da integração das skills Ponytail e continuidade.

Utilize Markdown e formatos estruturados adequados.

Evite duplicar informações entre relatórios.

Registre artefatos volumosos em diretórios organizados.

Não adicione automaticamente milhares de screenshots, logs ou arquivos gerados ao histórico Git.

Garanta que os artefatos relevantes sejam preservados localmente e possam ser encontrados por sessões posteriores.

Não utilize arquivos temporários como única fonte de evidências importantes.

# 15. Controle de consumo e execução

A fase 00 consumiu esforço significativo. Evite repetir esse padrão.

Os pacotes de trabalho desta fase não constituem novas fases que exijam aprovações individuais.

Execute-os dentro do escopo autorizado.

Priorize:

- Extração automatizada.
- Inventários estruturados.
- Reutilização de evidências.
- Revisões proporcionais ao risco.
- Amostragem representativa.
- Delegação seletiva.
- Relatórios concisos.
- Checkpoints regulares.

Não realize auditorias recursivas sem novas evidências.

Não acione revisores repetidamente para os mesmos fatos.

Não investigue indefinidamente uma hipótese de baixa prioridade.

Quando uma investigação não produzir evidências suficientes após tentativas proporcionais, classifique-a como INVESTIGATE ou BLOCKED e prossiga com os demais pacotes independentes.

Não transforme melhorias opcionais em bloqueadores artificiais.

# 16. Restrições

Não altere:

- Código de produção.
- Contratos públicos.
- Tokens.
- Componentes.
- Gráficos.
- Ícones.
- Animações.
- Testes existentes.
- Thresholds.
- Exclusões de cobertura.
- Critérios de qualidade.

As únicas exceções de edição autorizadas são:

- Infraestrutura das skills Ponytail e continuidade.
- Instruções dos agentes existentes relacionadas a essas skills.
- Documentação pertinente de governança e planejamento.
- Artefatos, relatórios e evidências da fase.
- Registro persistente de decisões e estado.

Não utilize essas exceções para ampliar o escopo da fase.

Não adicione dependências não autorizadas.

Não execute redesign.

Não extraia pacotes.

Não altere a arquitetura de produção.

Não leia ou exponha credenciais.

Não realize commit, push, merge ou publicação sem aprovação explícita.

# 17. Critérios de aceite

A fase estará pronta para avaliação quando:

- O contrato original estiver persistido.
- O protocolo de continuidade estiver operacional ou suas limitações estiverem comprovadamente registradas.
- As skills Ponytail adaptadas estiverem disponíveis e validadas.
- O inventário técnico estiver consolidado.
- As APIs públicas estiverem mapeadas.
- As fundações visuais estiverem inventariadas.
- Motion e iconografia estiverem documentados.
- A arquitetura de gráficos estiver registrada.
- As oportunidades de simplificação estiverem fundamentadas.
- O mapa de dependências estiver disponível.
- O baseline de qualidade e desempenho estiver registrado.
- O acervo visual estiver disponível e indexado.
- As recomendações estiverem classificadas e priorizadas.
- As decisões e pendências estiverem rastreáveis.
- Não houver alterações indevidas em produção.

Caso alguma evidência não possa ser produzida, indique claramente o impacto dessa limitação sobre o aceite.

Não declare sucesso apenas porque os documentos foram criados.

# 18. Relatório final

Apresente um relatório conciso em português contendo:

1. Resumo executivo.
2. Resultado da integração do Ponytail.
3. Resultado do protocolo de continuidade.
4. Baseline quantitativo.
5. Principais qualidades existentes.
6. Principais problemas técnicos e visuais.
7. Componentes prioritários.
8. Oportunidades de simplificação.
9. Evidências e localização dos artefatos.
10. Gates executados e resultados.
11. Limitações e riscos residuais.
12. Recomendações para a fase 02.

Utilize os estados PASS, FAIL, BLOCKED e NOT RUN de forma consistente.

Não reproduza integralmente artefatos extensos no relatório.

Atualize STATE.md e DECISIONS.md antes do encerramento.

Execute toda a fase dentro do escopo autorizado, sem aprovações intermediárias desnecessárias.

Encerre após a consolidação do baseline e aguarde aprovação humana para iniciar a fase 02.

---

_End of verbatim contract (phase-01/r1)._
