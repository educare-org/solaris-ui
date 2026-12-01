# Solaris 2.0 — Phase 03 Contract (PHASE_SPEC)

> Source: maintainer task issued 2026-12-01, persisted verbatim as the phase contract.
> Language of this file: original task language (Brazilian Portuguese) preserved by explicit instruction.
> Do NOT replace this contract with a summary. Do NOT modify without explicit maintainer authorization.
> Approved changes must be logged in `../DECISIONS.md` with traceability to the affected contract.
> Contract revision: `phase-03/r1` (initial persistence, 2026-12-01).

---

# SOLARIS UI — PHASE 03

## Design Foundations & Phase 02 Repository Closure

A fase 02 — Brand & Art Direction foi aceita pelo mantenedor para progressão, considerando os refinamentos visuais expressamente definidos nesta tarefa.

Antes de iniciar a implementação das fundações, regularize o estado do repositório e encerre corretamente a fase 02 conforme o GitFlow aprovado.

Esta tarefa autoriza alterações de produção relacionadas às fundações do Solaris, dentro dos limites deste contrato.

Execute autonomamente as operações expressamente autorizadas.

Responda ao mantenedor em português do Brasil. Preserve o inglês na documentação técnica permanente, código, identificadores, branches, commits e instruções internas dos agentes.

# 1. Context Persistence Protocol

Esta tarefa poderá começar em uma sessão completamente nova.

Execute obrigatoriamente o protocolo de continuidade.

Leia:

- AGENTS.md.
- Documentação normativa aplicável.
- Master Plan completo.
- DECISIONS.md.
- PHASE_SPEC.md e STATE.md das fases anteriores.
- Artefatos pertinentes das fases 01 e 02.
- Skills solaris-continuity, solaris-simplification e solaris-code-review.
- Instruções dos agentes responsáveis.

Master Plan original:

`F:\Desenvolvimento\Framework\projects\.documents\solaris-new\SOLARIS_MASTER_PLAN.md`

Brand Asset Kit original:

`F:\Desenvolvimento\Framework\projects\.documents\solaris-new\brand`

A leitura desses recursos está autorizada. Não modifique os originais.

Priorize os arquivos já incorporados ao workspace quando sua integridade e origem estiverem comprovadas.

Não reconstrua decisões aprovadas por suposição.

Não substitua contratos por resumos.

Atualize os checkpoints ao concluir pacotes de trabalho, registrar decisões, encontrar bloqueios ou produzir evidências.

Após o encerramento da fase 02 e a criação da branch de trabalho da fase 03, persista integralmente esta tarefa em:

`docs/planning/solaris-2.0/phase-03/PHASE_SPEC.md`

Crie STATE.md e artifacts/ correspondentes.

Registre branch, HEAD, worktree, progresso, evidências, decisões, validações, bloqueios e próxima ação concreta.

Não repita tarefas concluídas com evidências válidas.

# 2. Phase 02 — Repository Closure

## 2.1. Estado inicial

A fase 02 foi desenvolvida diretamente na branch develop.

O mantenedor identificou aproximadamente 62 arquivos pendentes de versionamento, incluindo documentos, protótipos, ativos vetoriais e alterações no .gitignore.

Não considere essa quantidade ou o estado anterior do HEAD automaticamente atuais.

Verifique:

- Branch atual.
- HEAD.
- Histórico Git relevante.
- Worktree.
- Index.
- Arquivos tracked e untracked.
- Arquivos ignorados relacionados à fase 02.
- Alterações preexistentes não relacionadas.
- Branches locais existentes.
- Integração efetiva das fases anteriores.

Não modifique stashes preexistentes.

Não descarte alterações do mantenedor.

Não utilize reset destrutivo, git clean, checkout destrutivo, force push ou stash automático.

## 2.2. Regularização do GitFlow

Se o estado real corresponder ao relatado, crie uma branch local apropriada a partir da develop atual, preservando as alterações existentes:

`feature/02-brand-art-direction`

Caso exista uma branch equivalente, inspecione-a antes de decidir reutilizá-la.

Não sobrescreva branches existentes.

Transfira o trabalho pendente da fase 02 para essa branch por meio de uma operação não destrutiva.

Não realize operações desnecessárias de cherry-pick ou rebase.

Se existirem alterações de origem incerta ou de outras atividades, não as incorpore automaticamente à fase 02.

## 2.3. Artifact Classification

Inspecione os arquivos da fase 02 antes de versioná-los.

Classifique-os como:

- Normative specification.
- Approved asset.
- Proposed asset.
- Reproducible prototype.
- Supporting evidence.
- Generated artifact.
- Historical reference.
- Temporary artifact.

Devem ser preservados e versionados quando pertinentes:

- PHASE_SPEC.md.
- STATE.md.
- DECISIONS.md.
- INDEX.md.
- Especificações e relatórios necessários à continuidade.
- Brand Guidelines.
- brand.json.
- Ativos vetoriais oficiais.
- Wordmarks Geist vetorizados.
- Lockups.
- Favicons.
- Protótipos HTML/CSS reproduzíveis.
- Scripts necessários à geração dos ativos e evidências.
- Licenças.
- Metadados de origem e reprodução.

Não versionar indiscriminadamente:

- Logs extensos.
- Arquivos temporários.
- Ambientes virtuais.
- Caches.
- ZIPs redundantes.
- Grandes conjuntos de capturas reproduzíveis.
- Binários intermediários.
- Dependências baixadas exclusivamente para geração local.

Preserve evidências importantes que não possam ser regeneradas.

Arquivos excluídos do Git não devem se tornar inacessíveis às sessões futuras.

Garanta que os recursos necessários à reprodução dos protótipos estejam versionados ou possuam instruções suficientes para obtenção, incluindo origem, versão, licença e integridade quando aplicável.

Não utilize caminhos absolutos exclusivos do ambiente do mantenedor como único mecanismo de reprodução.

## 2.4. Brand Asset Authority

Existem arquivos de nomes semelhantes em artifacts/brand/previews e artifacts/wordmark.

Não classifique arquivos como duplicados apenas pelo nome.

Compare:

- Conteúdo.
- Hash.
- Origem.
- Família tipográfica.
- Finalidade.
- Estado de aprovação.

Diferencie:

- Símbolo Balanced R1 original.
- Prévias tipográficas em Inter.
- Wordmarks definitivos em Geist Sans.
- Lockups exploratórios.
- Lockups recomendados.
- Estudos de movimento.

Estabeleça uma fonte de verdade claramente identificada para cada ativo definitivo.

Os proxies Inter não podem ser utilizados como ativos finais.

Preserve referências históricas somente quando possuírem valor documental.

Não redesenhe o símbolo.

Não substitua ainda os ativos de produção do showcase.

Não exclua arquivos de origem incerta ou evidências únicas para reduzir artificialmente a quantidade de arquivos.

## 2.5. Gitignore Review

Revise as alterações existentes no .gitignore.

Utilize padrões restritos aos artefatos realmente gerados, temporários ou reproduzíveis.

Não ignore indiscriminadamente:

- docs/planning/.
- Arquivos SVG.
- Documentos Markdown.
- Protótipos.
- Scripts.
- Especificações.
- Ativos de marca.

Confirme que as regras não ocultam arquivos de produção, testes, configurações ou evidências necessárias.

Não modifique configurações globais do Git.

## 2.6. Commit and Local Integration

Está expressamente autorizada, nesta tarefa, a realização dos commits locais necessários para encerrar a fase 02 e sua integração local na develop.

Antes do commit:

- Registre as decisões finais desta tarefa.
- Atualize STATE.md da fase 02.
- Consolide o índice de artefatos.
- Revise os arquivos staged.
- Verifique ausência de credenciais, caches e alterações não relacionadas.
- Execute os gates documentais, formatação e checkers pertinentes.
- Respeite a política de Changesets existente quando aplicável.

Não utilize git add . indiscriminadamente.

Não utilize git commit --no-verify para contornar hooks.

Utilize commits coerentes e a convenção de commits existente.

Exemplo de mensagem, sujeito à convenção efetiva:

`docs(brand): finalize phase 02 brand and art direction`

Não execute novamente toda a cobertura e build da biblioteca apenas por alterações documentais, salvo exigência de algum gate obrigatório.

Após concluir os commits e confirmar que a branch contém somente alterações pertinentes, integre-a localmente à develop conforme o GitFlow documentado.

Não faça merge automático se houver divergências, conflitos relevantes, alterações de terceiros ou risco de perda de trabalho.

Não resolva conflitos descartando conteúdo indiscriminadamente.

Não faça push.

Não publique releases.

Não exclua a branch de encerramento automaticamente.

Após a integração, confirme o estado da develop.

Crie a branch local:

`feature/03-design-foundations`

A fase 03 não deverá ser desenvolvida diretamente na develop.

# 3. Final Approved Visual Decisions

As decisões abaixo complementam e, quando necessário, substituem as propostas anteriores.

Registre-as em DECISIONS.md com rastreabilidade.

Não reabra decisões já aprovadas.

## 3.1. Brand

Permanecem aprovados:

- Solaris.
- Orbital System — Balanced R1.
- Wordmark B.
- Geist Sans Medium 500.
- Nome em letras minúsculas.
- Identidade predominantemente monocromática.
- Quiet Precision & Fluid Intelligence.

Preserve a geometria dos SVGs aprovados.

Detalhes de lockups, tamanhos mínimos e aplicações devem respeitar os estudos existentes e seu estado real de aprovação.

Não execute o rebranding completo do showcase nesta fase.

## 3.2. Carbon and Neutral Default

A escala neutra é o padrão cromático da experiência do Solaris.

Utilize neutros por padrão em:

- Buttons.
- Checkbox.
- Radio.
- Switch.
- Navigation.
- Sidebar.
- Tabs.
- Segmented Control.
- Dropdowns.
- Opções selecionadas.
- Listas de seleção.
- Linhas selecionadas em tabelas.
- Demais estados de seleção aplicáveis.

O azul institucional permanece como cor de marca e opção primária configurável.

Não utilize azul automaticamente apenas porque um controle está ativo, selecionado ou marcado.

A aparência sólida de um botão não implica utilização da cor primária.

Ações principais podem utilizar acabamento sólido neutro.

Preserve a possibilidade de utilizar cores primárias, secundárias e semânticas mediante configuração explícita.

Feedback de sucesso, erro, atenção e informação mantém significado cromático.

A política neutra não deve comprometer contraste, foco, identificação de estados ou acessibilidade.

Não confunda seleção neutra com ausência de hierarquia visual.

## 3.3. Independent Color and Appearance

Cor e aparência são responsabilidades distintas.

Preserve e aproveite os contratos existentes para permitir, conforme aplicável:

- Aparência sólida neutra.
- Aparência sólida primária.
- Aparência sólida semântica.
- Outline neutro ou colorido.
- Aparência flat.
- Superfícies tonais.
- Outras aparências existentes.

Não introduza novas variantes públicas para cada combinação de cor e aparência.

Não altere APIs públicas para antecipar requisitos de componentes específicos.

Consolide os fundamentos semânticos necessários.

## 3.4. Geometry

Referências padrão:

- Checkbox: 2px.
- Controles pequenos: 4px.
- Controles padrão: 6px.
- Cards: 8px.
- Dialogs e superfícies maiores: 10px.
- Radio: circular.
- Switch tracks e knobs: full.

Mapeie esses valores à arquitetura de tokens existente.

Preserve a customização global.

Não utilize valores visuais brutos diretamente nos componentes.

Não imponha o radius padrão dos Inputs ao Checkbox.

Os valores são referências de implementação e validação, não limites impostos aos consumidores.

## 3.5. Checkbox

O Checkbox deverá possuir geometria predominantemente quadrada.

Direção:

- Radius pequeno, candidato de 2px.
- Escala neutra quando marcado.
- Estado indeterminate preservado.
- Checkmark claramente identificável.
- Área interativa adequada.
- Customização cromática preservada.

Não realize redesign completo nesta fase.

Prepare as fundações necessárias para o refinamento posterior.

## 3.6. Switch

A direção anterior de knob circular foi substituída pelo conceito de knob horizontalmente alongado.

Tanto o track quanto o elemento móvel devem possuir formato de cápsula.

Referências dimensionais candidatas:

- Track: 52 × 24px.
- Knob: 28 × 18px.
- Espaçamento interno: 3px.
- Radius do track: full.
- Radius do knob: full.

Esses valores deverão ser adaptados proporcionalmente à escala de tamanhos existente.

O elemento móvel não deve ser tratado como círculo por padrão.

O estado ativo utiliza a escala neutra.

O indicador visual de ligado/desligado deve ser configurável, conforme os contratos existentes ou futura aprovação de API.

O estado deve ser identificável independentemente da percepção de cor.

Preserve acessibilidade e área interativa.

Não implemente a nova animação do Switch nesta fase.

O comportamento animado pertence à fase 04.

O refinamento visual definitivo pertence à fase de componentes correspondente.

## 3.7. Button Finish

O acabamento visual padrão dos botões sólidos deve seguir a direção Engraved.

Características:

- Contorno de aproximadamente 1px, visualmente discreto.
- Leve diferenciação entre face e borda.
- Sensação de acabamento preciso.
- Ausência de profundidade exagerada.
- Ausência de gradientes decorativos.
- Ausência de aparência plástica.

O botão sólido neutro será a referência padrão.

Preserve:

- Aparência totalmente flat, sem borda decorativa.
- Aparência outline.
- Variantes cromáticas configuráveis.
- Indicadores acessíveis de foco.

Engraved é uma direção de acabamento, não autorização automática para criar uma nova variante pública.

O acabamento não deve provocar alterações dimensionais entre estados equivalentes.

Implemente as fundações necessárias nesta fase.

O refinamento definitivo do Button pertence à fase 06.

## 3.8. Callouts

Abandone a borda colorida vertical à esquerda como tratamento padrão.

Direção:

- Superfície neutra.
- Borda completa discreta.
- Radius contido.
- Ícone opcional.
- Título opcional.
- Hierarquia editorial clara.

Alertas semânticos continuam podendo utilizar cores de feedback.

Esta decisão não proíbe indicadores verticais funcionais em outros contextos.

Prepare as fundações agora.

Refine componentes e documentação nas fases correspondentes.

## 3.9. Typography

Famílias aprovadas:

- Geist Sans: interface.
- Geist Mono: conteúdo técnico.
- Geist Serif: extensão editorial opcional.

Não incorpore IBM Plex Serif inicialmente.

Não force o carregamento da família serifada.

Preserve a possibilidade de o consumidor utilizar sua própria tipografia.

## 3.10. Charts

A reformulação da linguagem visual dos gráficos pertence à fase 07.

Registre:

- Evitar combinações de barras e linhas sem justificativa semântica.
- Evitar linhas visualmente desconectadas das séries.
- Priorizar clareza, identificação das séries e hierarquia.
- Utilizar grids discretos.
- Preservar funcionalidades e customização.

Não modifique renderizadores nesta fase.

## 3.11. Motion

A discussão e implementação das animações pertencem à fase 04.

Não introduza:

- Novas durações.
- Novos easings.
- Novas animações.
- Novas transições.
- Perfis de movimento.
- Nova animação da marca.
- Nova animação do Switch.

Preserve as animações existentes, especialmente Select e Segmented Control.

Não altere seus comportamentos como consequência indevida da migração de tokens.

# 4. Phase 03 Objectives

Implemente fundações consistentes, acessíveis, extensíveis e configuráveis.

Objetivos:

- Consolidar a arquitetura de tokens.
- Implementar Carbon.
- Estabelecer neutros como padrão de interação.
- Preservar a configuração cromática.
- Consolidar temas.
- Integrar Geist.
- Refinar geometria, bordas e superfícies.
- Organizar espaçamento e densidade.
- Simplificar complexidade comprovadamente acidental.
- Preservar compatibilidade pública.
- Preparar as fases posteriores sem implementá-las antecipadamente.

Engineering philosophy:

**Strict for maintainers. Simple for consumers.**

Simplification philosophy:

**Minimum necessary code. Maximum necessary reliability.**

# 5. Token Architecture — 03A

Utilize o inventário de 1284 definições produzido na fase 01.

Inspecione:

- Tokens primitivos.
- Tokens semânticos.
- Tokens de componentes.
- Aliases.
- Dependências entre níveis.
- Fallbacks.
- Geração.
- Validação.
- Exportação.
- Customização.
- Integração entre CSS, SCSS e TypeScript.

Utilize a skill solaris-simplification para identificar redundâncias, abstrações especulativas e inconsistências comprovadas.

Dois tokens com valores iguais podem possuir responsabilidades semânticas distintas.

Não elimine separações semânticas justificadas.

Não remova tokens públicos simplesmente porque não encontrou referências internas.

Preserve a arquitetura normativa existente quando adequada.

Não introduza fontes de verdade paralelas.

Não utilize valores visuais brutos nos componentes.

Não introduza fallbacks proibidos.

Não enfraqueça os checkers para viabilizar alterações.

Não execute breaking changes sem autorização.

Produza um mapa das alterações e impactos.

# 6. Color System — 03B

Implemente Carbon considerando os estudos da fase 02.

Diferencie:

- Neutros.
- Marca.
- Ações.
- Interações.
- Seleção.
- Feedback.
- Texto.
- Superfícies.
- Foco.
- Visualização de dados.

Preserve os contratos semânticos existentes, incluindo solid, soft, border e foreground.

## 6.1. Neutral Scale

Consolide os papéis necessários para:

- Background.
- Surface.
- Elevated surface.
- Hover.
- Active.
- Selected.
- Checked.
- Border.
- Foreground.
- Muted foreground.
- Disabled.

Garanta que controles sólidos neutros possuam contraste e hierarquia adequados.

Valide cores efetivamente renderizadas após composição com os backgrounds.

## 6.2. Primary Scale

Preserve o azul institucional como opção configurável.

Consolide os estados de interação necessários.

Registre a relação entre a escala atual e os candidatos da fase 02.

Está autorizada a escolha técnica de valores dentro da direção cromática estudada.

Mudanças materialmente diferentes da direção aprovada exigem aprovação.

## 6.3. Semantic Colors

Corrija os problemas identificados:

- Success light on-solid: 3.20:1.
- Danger dark on-solid: 3.47:1.
- Tertiary light: 4.12:1.

Identifique a finalidade semântica e os requisitos aplicáveis antes de modificar valores.

Preserve a coerência e distinção das escalas.

Não corrija um único par provocando regressões em outros contextos.

## 6.4. Interaction Colors

Consolide os contratos necessários aos estados:

- Default.
- Hover.
- Focus.
- Active.
- Selected.
- Checked.
- Disabled.
- Invalid.

Neutro será o padrão.

Cores explícitas configuradas pelo consumidor devem continuar funcionando.

Evite criar famílias de tokens redundantes para cada componente.

# 7. Theme System — 03C

Consolide:

- Light.
- Dark.
- System.
- High Contrast.
- High Contrast Dark.

System representa uma estratégia de resolução de tema, não necessariamente uma paleta independente.

Avalie:

- Inicialização.
- Preferências do sistema.
- Seleção manual.
- Persistência.
- SSR.
- Hidratação.
- Herança.
- Isolamento.
- Customização.
- Flashes indevidos.

Reutilize a infraestrutura existente quando suficiente.

Preserve alto contraste como referência funcional.

Considere forced-colors quando aplicável.

Não dependa exclusivamente de box-shadow para indicadores críticos.

Não introduza animações de troca de tema nesta fase.

# 8. Typography System — 03D

Integre Geist Sans e Geist Mono utilizando fontes oficiais e verificáveis.

Disponibilize Geist Serif como extensão editorial opcional.

Está autorizada a incorporação dos arquivos tipográficos oficiais necessários, respeitando origem e licença.

Priorize:

- WOFF2.
- Carregamento seletivo.
- Recursos locais.
- Pesos necessários.
- Fallbacks apropriados.
- Configuração pelo consumidor.

Não dependa de CDN pública em runtime como comportamento padrão.

Não force carregamento de famílias não utilizadas.

Não adicione dependências npm não autorizadas.

Registre versões, licenças e impacto na distribuição.

Consolide:

- Font families.
- Font sizes.
- Font weights.
- Line heights.
- Letter spacing.
- Headings.
- Body.
- Labels.
- Captions.
- Technical text.
- Editorial text.

Preserve customização e contratos públicos.

Valide números tabulares.

Considere English, pt-BR e es-419, incluindo expansão de texto, caracteres acentuados e labels longas.

# 9. Geometry & Surfaces — 03E

Consolide:

- Radius.
- Border widths.
- Bordas estruturais.
- Bordas interativas.
- Bordas decorativas.
- Bordas semânticas.
- Foco.
- Elevação.
- Hierarquia de superfícies.

Prepare os fundamentos necessários a:

- Checkbox com geometria mais quadrada.
- Controles padrão com radius reduzido.
- Button Engraved.
- Aparência flat sem borda decorativa.
- Switch com track e knob alongados.
- Callouts sem listra lateral.

Diferencie bordas decorativas de bordas necessárias à identificação ou operação de controles.

Não sacrifique contraste funcional em favor de sutileza estética.

Evite alterações dimensionais entre estados.

Priorize hierarquia obtida por composição, contraste e bordas.

Utilize sombras moderadamente.

Não introduza gradientes, blur ou glassmorphism indiscriminadamente.

Não redesenhe overlays e dialogs nesta fase.

# 10. Spacing & Density — 03F

Revise:

- Espaçamento interno e externo.
- Altura dos controles.
- Dimensões dos ícones.
- Tamanhos de containers.
- Densidades confortável, padrão e compacta.
- Layout responsivo.
- Áreas interativas.

Reutilize a matriz existente quando adequada.

Não introduza uma segunda arquitetura de densidade.

Considere a convenção de unidades registrada no Master Plan.

Não substitua mecanicamente unidades relativas ou percentuais necessárias à responsividade e acessibilidade.

Valide zoom de 200%, reflow e crescimento tipográfico.

Preserve a meta de área interativa de 44px onde aplicável, distinguindo-a das dimensões visuais e requisitos normativos mínimos.

Não redesenhe individualmente todos os componentes.

# 11. Consumer Customization — 03G

Consolide mecanismos para configurar:

- Tema.
- Paletas.
- Cor primária.
- Cores semânticas.
- Cor padrão de interação.
- Aparências existentes.
- Radius.
- Tipografia.
- Densidade.
- Espaçamento.
- Elevação.
- Bordas e acabamentos.

A experiência padrão deve funcionar sem configuração obrigatória.

Consumidores devem conseguir personalizar o sistema sem editar arquivos internos.

Preserve a API existente quando suficiente.

Não crie novos providers, propriedades públicas ou mecanismos de override especulativos.

Demonstre:

1. Solaris padrão completamente neutro em suas interações.
2. Aplicação que configura explicitamente cores primárias.
3. Aplicação com radius personalizado.
4. Aplicação com tipografia própria.
5. Aplicação com densidade compacta.
6. Botões com cor e aparência configuradas independentemente, conforme os contratos existentes.

# 12. Accessibility & Contrast

Produza matriz representativa de contraste.

Considere:

- Texto normal.
- Texto grande.
- Componentes não textuais.
- Bordas funcionais.
- Indicadores de foco.
- Estados selecionados.
- Estados marcados.
- Feedback semântico.
- Alto contraste.

Valide especialmente:

- Button sólido neutro.
- Button flat.
- Button outline.
- Checkbox neutro marcado.
- Radio neutro selecionado.
- Switch neutro ativo.
- Tabs selecionadas.
- Opções selecionadas.
- Estados invalid.
- Estados disabled.

Diferencie problemas de fundação de problemas específicos dos componentes.

Considere cores finais renderizadas, incluindo opacidade.

Não trate indiscriminadamente controles inativos como sujeitos aos mesmos requisitos normativos de controles ativos.

Valide:

- Zoom de 200%.
- Reflow.
- Navegação por teclado.
- Foco visível.
- Forced-colors quando aplicável.
- Distinção de estado além da cor.

Não declare conformidade integral com WCAG a partir de amostras limitadas.

# 13. Scope of Production Changes

Estão autorizadas alterações de produção relacionadas a:

- Tokens.
- Temas.
- Tipografia.
- Geometria.
- Bordas.
- Elevação.
- Espaçamento.
- Densidade.
- Configuração.
- Geração de tokens.
- Integrações diretamente necessárias às fundações.

Alterações localizadas em componentes estão autorizadas quando necessárias para:

- Preservar compatibilidade.
- Corrigir regressões causadas pelas fundações.
- Adaptar referências aos tokens.
- Validar contratos compartilhados.

Não utilize essa autorização para redesenhar integralmente o catálogo.

Não implemente antecipadamente novas APIs de Switch, Checkbox, Radio ou Button.

Não realize breaking changes.

Não modifique identificadores npm.

Não realize extração física de pacotes.

# 14. Foundation Validation — 03H

Utilize ambientes e componentes existentes como instrumentos de validação.

Priorize:

- Button.
- Input.
- Form Field.
- Select.
- Segmented Control.
- Checkbox.
- Radio.
- Switch.
- Card.
- Dialog.
- Table.

Produza evidências reais de:

- Paleta.
- Hierarquia neutra.
- Aparências sólidas e flat.
- Radius.
- Bordas.
- Tipografia.
- Densidade.
- Customização.
- Contraste.
- Responsividade.
- Estados interativos.

Quando a implementação específica de um componente estiver reservada a outra fase, utilize estudo isolado claramente identificado.

Não apresente um protótipo como funcionalidade já implementada.

Compare com os baselines das fases 01 e 02.

Não aprove automaticamente snapshots.

# 15. Agents & Simplification

Utilize os agentes existentes:

- Solaris Lead.
- Developer.
- Code Quality Reviewer.
- Design Reviewer.
- Compliance Reviewer.
- Test Engineer.
- Adversarial QA.

Respeite as responsabilidades e permissões de cada agente.

Utilize as skills:

- solaris-continuity.
- solaris-simplification.
- solaris-code-review.

Aplique os níveis L1, L2 e L3 proporcionalmente ao risco.

Mudanças transversais em tokens, temas e configuração exigem revisão apropriada.

Não acione toda a equipe indiscriminadamente.

Preserve a independência dos revisores.

Não reduza código sacrificando legibilidade, comportamento ou extensibilidade aprovada.

Não fragmente funções artificialmente para satisfazer métricas.

Não introduza comentários shortcut incompatíveis com a governança.

O Sonar permanece IDE-only.

Não invente resultados de análise Sonar.

# 16. Quality Gates

Thresholds aprovados:

- Statements: 85%.
- Branches: 83%.
- Functions: 85%.
- Lines: 85%.

Baseline histórico:

- Statements: 90.13%.
- Branches: 83.05%.
- Functions: 92.82%.
- Lines: 92.50%.
- 5873 testes aprovados.
- Bundle Brotli: 399.79 kB.
- Limite de bundle: 420 kB.

Não considere resultados históricos automaticamente válidos para a revisão atual.

Execute validações direcionadas durante a implementação.

Ao concluir, execute pnpm verify e os gates obrigatórios pertinentes, incluindo:

- Checkers.
- Formatação.
- Lint.
- Typecheck.
- Testes.
- Cobertura.
- SSR.
- Build.
- Schematics.
- Validação de pacote.
- Validação de bundle.

Não altere thresholds, exclusões ou critérios de qualidade.

Não aumente o orçamento de bundle.

Não escreva testes superficiais para satisfazer métricas.

Priorize comportamentos, regressões e invariantes.

Diferencie impacto de fontes, tamanho distribuído, tamanho comprimido e custo efetivo ao consumidor.

Não repita o pipeline integral após cada alteração pequena.

# 17. Git Workflow — Phase 03

Desenvolva exclusivamente na branch de trabalho apropriada, criada após o encerramento local da fase 02.

Está autorizada a realização de commits locais coerentes da fase 03.

Os commits devem representar unidades de trabalho compreensíveis e possuir validações proporcionais ao seu escopo.

Não faça um commit por arquivo ou alteração trivial.

Não incorpore alterações não relacionadas.

Respeite a convenção de commits e a política de Changesets existente.

Não contorne hooks.

Ao concluir a fase:

- Execute os gates pertinentes.
- Registre o estado final.
- Organize os commits locais.
- Preserve evidências.
- Apresente o estado da branch.

Não realize merge da fase 03 na develop antes da aprovação humana.

Não faça push.

Não publique releases.

Não realize operações destrutivas.

Esta autorização de commits locais é específica para as fases 02 e 03 e não substitui a política geral de governança.

# 18. Visual Review

O Design Reviewer deve inspecionar imagens reais.

Avalie:

- Coerência com Quiet Precision & Fluid Intelligence.
- Precisão geométrica.
- Contenção cromática.
- Botões neutros.
- Distinção de estados.
- Proporções.
- Tipografia.
- Superfícies.
- Bordas.
- Contraste.
- Densidade.
- Consistência entre temas.

Verifique se os fundamentos permitem reproduzir as direções aprovadas de Checkbox mais quadrado, Switch com knob alongado e Button Engraved.

Não exija implementação definitiva de componentes reservados a fases posteriores.

Não considere conformidade técnica como aprovação estética automática.

Caso não haja acesso visual comprovado, registre BLOCKED.

Limite as rodadas ordinárias de correção a duas por conjunto de achados.

Apresente divergências subjetivas relevantes para decisão humana.

# 19. Deliverables

Produza:

1. Relatório conciso de encerramento e versionamento da fase 02.
2. Registro das decisões visuais finais.
3. Inventário dos artefatos preservados e regras de exclusão.
4. Mapa de alterações dos tokens.
5. Especificação da paleta implementada.
6. Matriz de contraste.
7. Especificação dos temas.
8. Especificação tipográfica.
9. Escalas de geometria e radius.
10. Bordas e elevação.
11. Espaçamento e densidade.
12. Estratégia de customização.
13. Registro de compatibilidade.
14. Simplificações realizadas.
15. Evidências antes/depois.
16. Design Foundations Board atualizado.
17. Parecer independente do Design Reviewer.
18. Resultados dos gates.
19. Delta de cobertura e bundle.
20. Preparação para a fase 04.

Organize os artefatos sem duplicação normativa.

Utilize INDEX.md, STATE.md e DECISIONS.md.

Preserve protótipos e evidências necessários à reprodução.

Produza uma apresentação visual consolidada, preferencialmente HTML estático ou contact sheet.

# 20. Autonomy & Efficiency

Estão autorizados:

- Encerramento local da fase 02.
- Organização e classificação dos artefatos.
- Criação de branches locais.
- Commits locais conforme este contrato.
- Merge local exclusivamente da fase 02 na develop.
- Implementação das fundações.
- Testes e correções.
- Checkers.
- Builds.
- Execução local.
- Playwright.
- Capturas.
- Delegação.
- Incorporação das fontes oficiais autorizadas.
- Refatorações locais e reversíveis dentro do escopo.

Não solicite aprovação para cada operação rotineira.

Solicite intervenção humana quando necessária para:

- Breaking changes.
- Novas dependências não autorizadas.
- Mudanças arquiteturais fora do escopo.
- Mudanças materiais de identidade.
- Alterações dos critérios de qualidade.
- Operações Git não autorizadas.
- Resolução de conflitos com risco de perda de trabalho.

Um bloqueio localizado não deve interromper trabalhos independentes.

Não realize auditorias recursivas.

Não repita inventários.

Não produza relatórios excessivos.

Não inicie campanhas artificiais de cobertura.

# 21. Restrictions

Não implemente:

- Novo Motion System.
- Novas animações ou transições.
- Animação definitiva da marca.
- Redesign integral dos componentes.
- Nova biblioteca de ícones.
- Registry seletivo de ícones.
- Novos gráficos.
- Reformulação do Chart Shell.
- Extração física de pacotes.
- Novo showcase.
- Solaris for AI.

Não altere APIs públicas sem autorização.

Não altere critérios de qualidade.

Não modifique os SVGs geométricos aprovados.

Não modifique recursos externos originais.

Não leia ou exponha credenciais.

Não altere permissões globais sem autorização.

Não faça push ou publicação.

Não realize merge da fase 03 na develop.

Não inicie automaticamente a fase 04.

# 22. Acceptance Criteria

A fase estará pronta para avaliação quando:

- A fase 02 estiver corretamente preservada e integrada localmente.
- Os artefatos oficiais estiverem identificados.
- Arquivos temporários estiverem adequadamente separados.
- O trabalho da fase 03 estiver em branch apropriada.
- As decisões estiverem persistidas.
- As fundações Carbon estiverem implementadas.
- Neutros forem o padrão semântico de interação.
- A configuração cromática estiver preservada.
- Os três problemas de contraste estiverem corrigidos ou tecnicamente justificados.
- Os temas estiverem consistentes.
- Geist Sans e Mono estiverem integradas.
- A estratégia opcional da Geist Serif estiver disponível ou fundamentada.
- As escalas geométricas estiverem consolidadas.
- Os fundamentos do acabamento Engraved estiverem disponíveis.
- As direções de Checkbox e Switch estiverem contempladas nas fundações ou registradas para implementação específica.
- A customização estiver demonstrada.
- A compatibilidade pública estiver preservada.
- Os gates obrigatórios estiverem executados.
- As evidências visuais estiverem disponíveis.
- As regressões relevantes estiverem resolvidas.
- Os commits locais estiverem coerentes.
- As pendências das próximas fases estiverem registradas.

A aprovação visual e funcional final permanece responsabilidade do mantenedor.

# 23. Final Report

Apresente em português:

1. Resumo executivo.
2. Regularização do GitFlow.
3. Arquivos da fase 02 versionados, ignorados ou preservados separadamente.
4. Commits e integração local da fase 02.
5. Alterações implementadas na fase 03.
6. Arquitetura de tokens.
7. Paleta e temas.
8. Tipografia.
9. Geometria e superfícies.
10. Espaçamento e densidade.
11. Customização.
12. Simplificações.
13. Compatibilidade pública.
14. Acessibilidade e contraste.
15. Parecer do Design Reviewer.
16. Evidências antes/depois.
17. Gates executados.
18. Delta de cobertura e bundle.
19. Commits locais da fase 03.
20. Limitações e riscos.
21. Recomendações para a fase 04.

Utilize PASS, FAIL, BLOCKED e NOT RUN.

Forneça caminhos exatos dos artefatos relevantes.

Confirme branch, HEAD, index e worktree finais.

Atualize os arquivos de continuidade.

Encerre aguardando avaliação humana e autorização para integração da fase 03.

Não inicie a fase 04 automaticamente.

---

_End of verbatim contract (phase-03/r1)._
