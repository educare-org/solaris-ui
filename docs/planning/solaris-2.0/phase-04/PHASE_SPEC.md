# Solaris 2.0 — Phase 04 Contract (PHASE_SPEC)

> Source: maintainer task issued 2026-12-01, persisted verbatim as the phase contract.
> Language of this file: original task language (Brazilian Portuguese) preserved by explicit instruction.
> Do NOT replace this contract with a summary. Do NOT modify without explicit maintainer authorization.
> Approved changes must be logged in `../DECISIONS.md` with traceability to the affected contract.
> Contract revision: `phase-04/r1` (initial persistence, 2026-12-01).

---

# SOLARIS UI 2.0

## Phase 04 — Motion System

Inicie a fase 04 do Solaris UI 2.0.

Esta fase estabelece a linguagem institucional de movimento, a infraestrutura reutilizável de animações e as fundações do futuro Solaris Motion.

Não trate esta fase como uma simples atualização de transições CSS.

O objetivo é oferecer movimento sofisticado, acessível, configurável, performático e tecnicamente sustentável.

Princípios centrais:

**Quiet Precision & Fluid Intelligence.**

**Strict for maintainers. Simple for consumers.**

**Minimum necessary code. Maximum necessary reliability.**

Responda ao mantenedor em português do Brasil. Preserve o inglês na documentação permanente, código, identificadores, APIs e mensagens de commit propostas.

# 1. Context Persistence

Execute integralmente o protocolo de continuidade.

Consulte:

- AGENTS.md.
- Master Plan original.
- DECISIONS.md.
- Documentação normativa aplicável.
- Folder contracts.
- PHASE_SPEC.md e STATE.md das fases pertinentes.
- Baseline técnico e visual da fase 01.
- Brand Guidelines da fase 02.
- Fundações aprovadas na fase 03.
- Relatórios da consolidação das skills.

Master Plan:

`F:\Desenvolvimento\Framework\projects\.documents\solaris-new\SOLARIS_MASTER_PLAN.md`

Brand Kit:

`F:\Desenvolvimento\Framework\projects\.documents\solaris-new\brand`

Preserve os documentos originais externos.

Registre o contrato desta fase em PHASE_SPEC.md, conforme o protocolo vigente, sem substituir seu conteúdo por um resumo informal.

Atualize STATE.md em checkpoints relevantes.

Não reabra fases anteriores sem evidência objetiva de regressão ou impedimento material.

# 2. Session and Agent Configuration

A sessão deve estar iniciada na raiz:

`F:\Desenvolvimento\Framework\projects\solaris-ui`

Confirme:

- Diretório de trabalho.
- Raiz Git.
- Configuração local do OpenCode.
- AGENTS.md.
- Disponibilidade dos agentes especializados.
- Disponibilidade das cinco skills Solaris.

Carregue nativamente, conforme responsabilidade e atividade:

- solaris-continuity.
- solaris-simplification.
- solaris-code-review.
- solaris-interface-guidelines.
- solaris-motion.

Caso a ferramenta nativa não esteja disponível, leia integralmente o SKILL.md pertinente e suas referências aplicáveis.

Não carregue indiscriminadamente todas as referências em todas as tarefas.

Preserve a separação de responsabilidades dos agentes.

Utilize os níveis de revisão definidos na governança existente, proporcionalmente ao risco de cada alteração.

Não introduza novos agentes, plugins ou permissões.

# 3. Git Governance

D-GIT-001 permanece integralmente válida.

Branch esperada:

`feature/04-motion-system`

A última referência conhecida da develop integrada é 817340b9. Confirme o estado real.

Caso a branch ainda não exista, crie-a a partir da develop, preservando as alterações locais previamente aprovadas das skills.

Identifique separadamente:

- Alterações de preparação da fase.
- Alterações de governança.
- Implementação do Motion System.

Não misture trabalho não relacionado.

Não execute:

- git add.
- git commit.
- git commit --amend.
- git merge.
- git rebase.
- git reset.
- git stash.
- git clean.
- git tag.
- git push.
- Publicação de pacotes.

Preserve o stash preexistente.

A autorização desta implementação não autoriza operações Git de escrita além da criação da branch necessária.

Prepare propostas de commits nos checkpoints relevantes, sem executá-las.

# 4. Approved Motion Direction

A personalidade do Solaris Motion combina:

- Precisão funcional inspirada no Linear.
- Fluidez orgânica inspirada na Apple.
- Continuidade espacial.
- Resposta física extremamente sutil.
- Velocidade moderada.
- Desaceleração natural.
- Elasticidade seletiva.
- Contenção visual.

O mantenedor prefere animações perceptíveis e elegantes, não necessariamente rápidas.

Responsividade e duração são conceitos distintos.

A interface deve começar a responder imediatamente à intenção do usuário, mesmo quando uma transição possui duração relativamente longa.

Não bloqueie a interação aguardando o término de animações decorativas.

O ritmo aprovado é Balanced + Fluid.

São referências de estudo e experimentação:

- Vercel Web Interface Guidelines.
- Transitions.dev.
- Apple Human Interface Guidelines — Motion.
- Angular Native Animations.
- Web Animations API.
- Conceitos de timing e composição do Remotion.

Utilize a proveniência registrada na consolidação das skills.

Não copie coleções proprietárias de animações.

Não instale dependências externas sem aprovação humana.

# 5. Future Solaris Motion Architecture

Preserve D-MOTION-ARCH-001.

O Solaris Motion deverá evoluir para um módulo utilizável independentemente do catálogo visual do Solaris UI.

Direção de dependências:

- Motion pode consumir fundações compartilhadas do Core.
- UI pode consumir Motion.
- Componentes Angular de terceiros podem consumir Motion.
- Motion não pode depender dos componentes visuais do Solaris UI.
- Motion não pode depender obrigatoriamente de Icons ou Charts.

Implemente separação lógica nesta fase.

A extração física e distribuição independente permanecem reservadas à fase 09.

Não introduza uma arquitetura especulativa de múltiplos pacotes.

Não defina nomes npm definitivos nesta fase.

Não crie abstrações sem consumidores reais ou necessidades demonstradas.

# 6. Phase 04A — Audit and Motion Foundations

Antes de modificar a infraestrutura, audite o movimento existente.

Identifique:

- Tokens atuais de duração.
- Curvas existentes.
- Transições CSS.
- Keyframes.
- Animações programáticas.
- Dependências entre componentes.
- Tratamento de reduced motion.
- Duplicações.
- Transições de overlays.
- Máquinas de estado existentes.
- Animações de gráficos.
- Contratos públicos relacionados a movimento.

Reutilize o baseline da fase 01.

Não repita a auditoria completa do framework.

Preserve especialmente:

- Select.
- Segmented Control.
- Máquina de transição dos gráficos.

Não substitua comportamentos sofisticados existentes por alternativas inferiores.

## 6.1. Duration Scale

Escala fundamental candidata aprovada para experimentação:

| Token concept | Duration |
| ------------- | -------: |
| Instant       |     0 ms |
| Feedback      |   100 ms |
| Micro         |   160 ms |
| Short         |   240 ms |
| Medium        |   320 ms |
| Long          |   400 ms |
| Extended      |   520 ms |
| Expressive    |   680 ms |

Esses valores representam a direção inicial, não uma autorização para substituir indiscriminadamente todos os tokens existentes.

Durações especiais podem permanecer necessárias para operações contínuas, gráficos, skeletons e comportamentos específicos.

Revise compatibilidade com contratos públicos existentes.

Não remova ou redefina silenciosamente tokens públicos.

Diferencie tokens fundamentais e tokens semânticos.

A nomenclatura definitiva deve seguir as convenções existentes.

## 6.2. Easing

Explore as seguintes curvas candidatas:

- Linear: linear.
- Precision: cubic-bezier(0.2, 0.75, 0.25, 1).
- Fluid: cubic-bezier(0.16, 1, 0.3, 1).
- Elastic: cubic-bezier(0.22, 1.12, 0.36, 1).

Fluid é a principal referência estética aprovada.

Não utilize uma única curva em todos os contextos.

Diferencie:

- Entrada.
- Saída.
- Mudança de estado.
- Movimento direcional.
- Deslocamento espacial.
- Feedback físico.
- Processamento contínuo.

Curvas CSS com overshoot não devem ser apresentadas como simulação física real.

Não torne os parâmetros definitivos sem validação prática.

## 6.3. Motion Intensity

Estabeleça uma linguagem consistente para:

- Distância.
- Escala.
- Rotação.
- Opacidade.
- Intensidade física.
- Stagger.
- Elasticidade.

Utilize amplitudes contidas.

Evite movimentos exagerados em operações frequentes.

# 7. Motion Profiles

Implemente os quatro perfis aprovados:

## Off

- Mudanças imediatas.
- Nenhum movimento não essencial.
- Preservação de feedback funcional.

## Subtle

- Movimentos discretos.
- Menor amplitude espacial.
- Sem elasticidade decorativa.
- Adequado a ambientes de trabalho densos.

## Standard

- Perfil padrão.
- Ritmo equilibrado.
- Fluidez contextual.
- Continuidade espacial quando apropriada.
- Elasticidade seletiva.

## Expressive

- Maior liberdade de composição.
- Transformações espaciais mais elaboradas.
- Stagger quando pertinente.
- Movimentos físicos mais perceptíveis, ainda controlados.

Os perfis não devem ser simples multiplicadores de duração.

Defina diferenças semânticas de comportamento e intensidade.

Preserve a customização pelo consumidor.

Não introduza configurações globais que impeçam ajustes contextuais legítimos.

# 8. Phase 04B — Motion Infrastructure

Priorize:

1. CSS transitions e keyframes.
2. Mecanismos nativos do Angular para entrada e saída.
3. Web Animations API quando necessário.
4. Primitivas físicas ou espaciais justificadas.
5. Bibliotecas externas somente mediante autorização.

Confirme as APIs suportadas pela versão efetivamente instalada do Angular.

Não introduza dependência obrigatória de:

- GSAP.
- Motion.
- Remotion.
- Lottie.
- Rive.
- Outros motores de animação.

Não utilize o pacote legado de animações Angular em novas implementações sem justificativa aprovada.

## 8.1. Configuration

Projete a configuração utilizando os contratos existentes do Solaris sempre que possível.

Contemple:

- Perfil global.
- Configuração contextual.
- Tokens customizáveis.
- Reduced motion.
- SSR.
- Hidratação.
- Mudanças dinâmicas de preferência.
- Limpeza de recursos.

Defina e documente a ordem de precedência.

A preferência de acessibilidade possui prioridade sobre configurações estéticas.

Não duplique mecanismos de configuração existentes.

Não imponha um novo provider quando a infraestrutura atual for suficiente.

## 8.2. Reduced Motion

Consolide a política de movimento reduzido.

Respeite:

- prefers-reduced-motion.
- Configuração global.
- Configuração contextual aplicável.

Nenhum perfil deve sobrepor a preferência de acessibilidade do usuário.

Preserve o feedback funcional sem depender de animação.

Garanta que alterações dinâmicas de preferência não deixem elementos em estados intermediários.

Avalie a duplicação das guardas CSS identificada no baseline, sem remover proteções necessárias.

## 8.3. Public Primitives

As seguintes famílias representam o catálogo conceitual candidato:

- Visibility: Fade, Reveal, Crossfade.
- Spatial: Slide, Scale, Expand, Collapse.
- Interaction: Press, Selection, Toggle.
- Presence: Enter, Leave.
- Layout: Resize, Reorder, Shared Element.
- Composition: Sequence, Parallel, Stagger.
- Physics: Spring, Interpolation.
- Feedback: Pulse, Shake, Progress, State Transition.

Não crie necessariamente uma classe, diretiva ou serviço para cada nome.

Identifique um conjunto mínimo de primitivas efetivamente reutilizáveis.

Priorize Fade, Slide, Scale, Presence, Expand/Collapse, Stagger e os mecanismos necessários à continuidade dos casos representativos.

Recursos mais complexos devem ser implementados quando houver necessidade concreta, validação e arquitetura adequada.

Não exporte APIs especulativas ou instáveis como contratos definitivos.

Demonstre o consumo em um componente Angular que não utilize componentes visuais do Solaris.

# 9. Phase 04C — Interaction Motion

Selecione casos representativos do catálogo atual para validar a infraestrutura.

Considere:

- Button.
- Checkbox.
- Radio.
- Switch.
- Segmented Control.
- Select.
- Tabs.
- Dialog.
- Dropdown.
- Popover.
- Tooltip.
- Drawer.
- Accordion.

Não reformule integralmente todos esses componentes nesta fase.

Escolha os casos necessários para comprovar as primitivas e padrões principais.

Preserve APIs, geometria, aparência e comportamentos aprovados.

## 9.1. Button Press

A resposta física deve ser extremamente sutil.

Parâmetros iniciais de experimentação:

- Compressão próxima de 1%.
- Deslocamento vertical entre 0 e 1px.
- Feedback durante o pressionamento.
- Recuperação suave ao soltar.
- Compatibilidade com aparência Engraved.
- Resposta mais discreta em botões flat.

Não altere as dimensões do layout.

Não aplique compressão indiscriminadamente a todos os elementos interativos.

Considere teclado, toque, mouse, pointer cancellation e estados disabled/loading.

Não utilize efeito elástico exagerado.

## 9.2. Selection and Toggle

Preserve a continuidade visual de indicadores de seleção.

Movimentos devem aceitar mudanças rápidas de destino.

Não reinicie animações indiscriminadamente a partir da posição inicial.

Não substitua o movimento existente de Select ou Segmented Control por uma solução inferior.

A reformulação geométrica do Switch e dos demais controles permanece nas fases apropriadas.

## 9.3. Overlays

Adote movimentos contextuais:

- Dialog: fade com escala discreta.
- Dropdown: origem relacionada ao elemento acionador.
- Popover: movimento orientado pela âncora.
- Drawer: deslocamento direcional.
- Tooltip: movimento mínimo.
- Accordion: expansão natural.

Considere as direções de posicionamento efetivamente renderizadas.

Não imponha uma origem fixa quando houver reposicionamento.

Preserve:

- Focus trapping.
- Restauração de foco.
- Escape.
- Interação externa.
- Semântica acessível.
- Cancelamento.
- Reabertura durante fechamento.
- Estado funcional correto.

Não condicione a atualização funcional ao término de uma animação.

# 10. Phase 04D — Spatial and Physical Motion

O mantenedor aprovou:

- Elasticidade seletiva.
- Continuidade espacial.
- Stagger opcional.

## 10.1. Interruption and Reversibility

Estabeleça contratos para:

- Cancelamento.
- Reversão.
- Redirecionamento.
- Interrupção por nova interação.
- Destruição.
- Alteração dinâmica de perfil.
- Alteração dinâmica de reduced motion.

Preserve a posição visual atual quando aplicável.

Preserve continuidade de velocidade quando tecnicamente pertinente ao movimento físico.

Garanta que a última interação prevaleça.

Nenhum callback obsoleto poderá restaurar estados ultrapassados.

Não mantenha timers, listeners ou animações órfãs.

## 10.2. Spatial Continuity

Explore:

- Alteração de posição.
- Alteração de dimensões.
- Reordenação.
- Relações visuais entre elementos.
- Transformações entre estados relacionados.

Considere técnicas nativas e estratégias de medição adequadas.

Não introduza um motor universal de layout animation sem necessidade comprovada.

Primitivas complexas devem possuir alternativas funcionais quando indisponíveis.

Não ative automaticamente shared element transitions em aplicações consumidoras.

## 10.3. Physical Motion

Avalie mecanismos simples e reutilizáveis de movimento físico quando necessários.

Diferencie:

- Spring real.
- Curva temporal com overshoot.
- Interpolação.
- Desaceleração.
- Settling.

Quando houver simulação física, considere:

- Mass.
- Stiffness.
- Damping.
- Velocity.
- Rest threshold.
- Overshoot.

Não implemente um motor físico generalista apenas por completude teórica.

Priorize movimentos sem bounce na maioria dos controles.

Reserve elasticidade discreta para movimentos espaciais apropriados.

## 10.4. Stagger

Disponibilize entrada escalonada como capacidade opcional.

Evite:

- Atrasos acumulados excessivos.
- Animações indiscriminadas em tabelas grandes.
- Bloqueio de controles.
- Reinício de listas inteiras por alterações irrelevantes.

A disponibilidade de um elemento para interação não deve depender de sua posição na sequência decorativa.

# 11. Phase 04E — Institutional Motion

Implemente a animação institucional aprovada.

Nome:

**Solaris Orbital Rotation**

Identidade:

Orbital System — Balanced R1.

Utilize exclusivamente a geometria vetorial canônica da fase 02.

Especificação:

- Rotation: 180 degrees.
- Direction: clockwise.
- Duration: 680 ms.
- Easing: cubic-bezier(0.16, 1, 0.3, 1).
- Transform origin: centro geométrico do símbolo.
- Outer arcs: rotação conjunta.
- Core: imóvel.
- Wordmark: imóvel quando presente.
- Opacity: constante.
- Scale: constante.
- Overshoot: nenhum.
- Automatic loop: desabilitado.
- Reduced motion: símbolo estático.

O movimento deve começar rapidamente e desacelerar progressivamente até o destino.

Os dois arcos externos trocam de posição após a rotação.

A composição final deve permanecer visualmente equivalente à identidade estática, devido à simetria rotacional.

Não utilize fade-in.

Não utilize expansão.

Não utilize movimento independente dos arcos.

Não utilize glow, blur, partículas ou efeitos adicionais.

Não altere paths, strokes ou proporções.

Permita reprodução manual repetida, sem salto visual para a posição inicial.

Defina comportamento previsível para acionamentos durante a rotação.

A rotação institucional:

- Deve estar disponível no Motion Lab.
- Pode ser utilizada em apresentações institucionais.
- Não deve executar automaticamente em todas as páginas.
- Não deve ser imposta a aplicações consumidoras.
- Não deve ser utilizada como spinner padrão.

Preserve integralmente o favicon estático opção C.

Não redesenhe o header aprovado.

# 12. Phase 04F — Solaris Motion Lab

Construa um laboratório interativo no showcase.

Utilize a infraestrutura real do Solaris sempre que disponível.

Não construa exclusivamente mockups desconectados da implementação de produção.

O laboratório deverá permitir:

- Comparação dos quatro perfis.
- Experimentação de durações.
- Comparação de easing.
- Visualização de curvas.
- Ajuste de intensidade.
- Comparação de movimento temporal e físico.
- Interrupção durante animações.
- Reversão.
- Alteração de destino.
- Reduced motion.
- Stagger.
- Continuidade espacial.
- Reprodução da Orbital Rotation.
- Visualização de tokens e configurações correspondentes.

Inclua demonstrações representativas de:

- Press.
- Selection.
- Toggle.
- Enter/Leave.
- Overlays.
- Expand/Collapse.
- Spatial transition.
- Spring, quando implementado.
- Stagger.

Disponibilize exemplos de consumo que possam ser reproduzidos por desenvolvedores.

Identifique claramente recursos experimentais.

Não apresente como implementada uma primitiva que exista somente como conceito visual.

Permita alterar parâmetros sem modificar código-fonte.

Preserve acessibilidade e internacionalização do showcase.

A reformulação visual completa do showcase permanece na fase 10.

# 13. Performance

Priorize transform e opacity quando apropriado.

Nunca utilize transition: all.

Evite:

- Layout thrashing.
- Leituras e escritas intercaladas desnecessárias.
- Atualizações globais por frame.
- Listeners permanentes desnecessários.
- Timers órfãos.
- will-change indiscriminado.
- Camadas de composição excessivas.
- Medições redundantes.
- Animações de elementos fora de uso.

Animação de propriedades de layout é permitida quando necessária, acompanhada de justificativa e medição.

Não sacrifique correção funcional para obter resultados artificiais de benchmark.

Preserve o orçamento de bundle existente.

Meça o impacto incremental da infraestrutura Motion.

Diferencie tamanho de distribuição, custo efetivo de importação e custo de execução.

Não invente métricas de FPS.

# 14. Phase 04G — Quality and Validation

Execute testes proporcionais aos riscos, respeitando os gates integrais exigidos para encerramento da fase.

Valide:

- Entrada e saída.
- Estados intermediários.
- Cliques rápidos.
- Cancelamento.
- Reversão.
- Redirecionamento.
- Destruição.
- Troca de perfil.
- Reduced motion inicial e dinâmico.
- SSR.
- Hidratação.
- Teclado.
- Gerenciamento de foco.
- Estados disabled/loading.
- Interações por toque.
- Ausência de recursos órfãos.
- Consistência do estado final.

Utilize testes determinísticos quando possível.

Não dependa exclusivamente de delays arbitrários nos testes.

Não enfraqueça cobertura para acomodar novas implementações.

Preserve os thresholds:

- Statements: 85%.
- Branches: 83%.
- Functions: 85%.
- Lines: 85%.

Preserve o limite de 420 kB Brotli aplicável ao bundle monitorado.

Mantenha Sonar como IDE-only.

Execute benchmarks representativos conforme a infraestrutura existente.

Compare comportamentos importantes com o baseline da fase 01.

## 14.1. Visual Evidence

Uma captura estática do estado final não comprova a qualidade de movimento.

Produza evidências temporais reais:

- Gravações.
- Sequências de frames.
- Demonstrações executáveis.
- Comparações antes/depois.
- Medições pertinentes.

Inclua light, dark e demais temas aplicáveis.

Demonstre interrupção e reversão.

Valide a Orbital Rotation em diferentes tamanhos.

Preserve a decisão estética final para o mantenedor.

## 14.2. Review

Utilize os revisores especializados conforme a governança existente.

A revisão deverá distinguir:

- Qualidade arquitetural.
- Correção funcional.
- Qualidade visual.
- Performance.
- Acessibilidade.
- Conformidade normativa.

Preserve a independência dos revisores.

Não utilize notas subjetivas artificiais como substituto de evidências.

Não permita ciclos indefinidos de revisão.

Se um problema persistir após o limite estabelecido pela governança, registre e encaminhe ao mantenedor.

# 15. Implementation Boundaries

Esta fase não autoriza:

- Redesign completo do catálogo.
- Breaking changes não aprovadas.
- Reformulação dos gráficos.
- Reformulação completa da iconografia.
- Modularização física antecipada.
- Alteração de identidade institucional.
- Redução de critérios de acessibilidade.
- Novas dependências externas.
- Alteração de licenciamento.
- Mudanças em projetos externos.

A fase 05 utilizará os contratos Motion para iconografia animada.

As fases 06 e 08 expandirão sua aplicação nos componentes.

A fase 07 aprofundará movimento contextual dos gráficos.

A fase 09 tratará da distribuição física independente.

# 16. Execution Strategy

Execute em checkpoints coerentes:

A. Auditoria localizada e foundations.
B. Infraestrutura e perfis.
C. Interações representativas.
D. Movimento espacial e físico.
E. Movimento institucional.
F. Motion Lab.
G. Validação e encerramento.

Antes de introduzir novas APIs públicas ou abstrações materiais, apresente sua finalidade, consumidores e justificativa no planejamento registrado.

Não transforme decisões técnicas reversíveis em solicitações constantes de aprovação.

A autonomia de implementação permanece conforme a governança.

Caso uma arquitetura irreversível, breaking change ou dependência externa seja necessária, encaminhe ao mantenedor.

Não permita que um bloqueio localizado interrompa atividades independentes.

Não execute operações Git não autorizadas.

# 17. Deliverables

Entregue:

- Auditoria localizada do movimento existente.
- Motion Foundations.
- Escala temporal e curvas documentadas.
- Perfis de movimento.
- Infraestrutura reutilizável.
- Primitivas representativas.
- Configuração e precedência.
- Reduced motion consolidado.
- Casos reais de integração.
- Demonstração de consumo independente do catálogo visual.
- Continuidade espacial.
- Movimento físico quando justificado.
- Stagger.
- Solaris Orbital Rotation.
- Solaris Motion Lab.
- Testes.
- Evidências temporais.
- Resultados de desempenho.
- Documentação técnica.
- Registro de decisões.
- Proposta de commits.

Não declare uma entrega concluída apenas porque sua documentação existe.

# 18. Final Report

Apresente um relatório em português contendo:

1. Resumo executivo.
2. Arquitetura implementada.
3. Tokens e curvas finais propostas.
4. Perfis.
5. Primitivas disponíveis.
6. APIs públicas e experimentais.
7. Casos reais de integração.
8. Comportamentos preservados.
9. Reduced motion.
10. Interrupção e reversibilidade.
11. Orbital Rotation.
12. Motion Lab.
13. Evidências temporais e caminhos exatos.
14. Resultados de testes.
15. Impacto de bundle e performance.
16. Achados dos revisores.
17. Limitações.
18. Pendências destinadas às próximas fases.
19. Estado Git.
20. Proposta de commits.

Utilize PASS, FAIL, BLOCKED e NOT RUN de forma consistente.

Atualize STATE.md, DECISIONS.md, INDEX.md e os artefatos pertinentes.

Não registre aceite estético antes da avaliação humana.

Não marque a fase como integrada.

Não faça staging, commit, merge ou push.

Não inicie a fase 05.

Encerre aguardando aprovação humana.

---

_End of verbatim contract (phase-04/r1)._
