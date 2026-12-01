# Solaris 2.0 — Phase 02 Contract (PHASE_SPEC)

> Source: maintainer task issued 2026-12-01, persisted verbatim as the phase contract.
> Language of this file: original task language (Brazilian Portuguese) preserved by explicit instruction (§2).
> Do NOT replace this contract with a summary. Do NOT modify without explicit maintainer authorization.
> Approved changes must be logged in `../DECISIONS.md` with traceability to the affected contract.
> Contract revision: `phase-02/r1` (initial persistence, 2026-12-01).

---

# SOLARIS UI — PHASE 02

## Brand & Art Direction

A fase 01 — Technical & Visual Baseline foi aceita pelo mantenedor para progressão do projeto, com ressalvas documentadas.

Inicie a fase 02 conforme o Solaris Master Plan 2.0, considerando as decisões posteriores aprovadas pelo mantenedor.

A identidade orbital e a direção do wordmark já foram aprovadas. Não reinicie o processo de concepção da marca.

Execute integralmente o escopo autorizado, evitando solicitações repetitivas de aprovação para operações rotineiras.

Responda ao mantenedor em português do Brasil. Preserve o inglês na documentação técnica permanente, código, identificadores, branches, commits e instruções internas dos agentes.

# 1. External Project Resources

Os seguintes recursos foram disponibilizados pelo mantenedor fora do workspace principal.

## 1.1. Master Plan

Caminho oficial:

`F:\Desenvolvimento\Framework\projects\.documents\solaris-new\SOLARIS_MASTER_PLAN.md`

Leia integralmente o documento.

Este é o Master Plan original do Solaris 2.0. Não utilize apenas o ponteiro criado durante a fase 01.

Considere também as decisões posteriores registradas no DECISIONS.md e as novas decisões expressamente aprovadas nesta tarefa.

## 1.2. Brand Asset Kit

Diretório:

`F:\Desenvolvimento\Framework\projects\.documents\solaris-new\brand`

O diretório contém os recursos de identidade visual produzidos e disponibilizados pelo mantenedor.

Inspecione sua estrutura real, incluindo eventual arquivo ZIP ou diretório interno `solaris-brand-r1`.

Identifique:

- `brand.json`
- `README.md`
- `INTEGRATION.md`
- `guidelines/BRAND_GUIDELINES.md`
- `guidelines/BRAND_GUIDELINES.pdf`
- `assets/`
- `previews/`
- `tools/`

Não presuma que todos os arquivos estejam diretamente na raiz informada.

Leia os documentos textuais de especificação e integração.

Inspecione os SVGs aprovados e os metadados estruturados.

## 1.3. Autorização de acesso

Está expressamente autorizado o acesso de leitura aos dois recursos externos especificados nesta seção.

Esta autorização não abrange outros diretórios externos, arquivos pessoais, credenciais ou projetos.

Não modifique os arquivos originais disponibilizados pelo mantenedor.

Caso seja necessário incorporar recursos ao workspace, preserve os originais e registre a origem dos arquivos copiados.

Não execute automaticamente scripts provenientes do pacote antes de inspecionar seu conteúdo e confirmar sua finalidade.

Caso algum recurso não esteja disponível, registre BLOCKED para a atividade dependente e prossiga com os demais pacotes independentes.

# 2. Context Persistence Protocol

Execute obrigatoriamente o protocolo de continuidade estabelecido na fase 01.

Leia:

- AGENTS.md.
- Documentação normativa aplicável.
- Master Plan completo.
- DECISIONS.md.
- PHASE_SPEC.md e STATE.md da fase 01.
- Artefatos pertinentes do baseline técnico e visual.
- Skills de continuidade, simplificação e revisão.
- Instruções dos agentes responsáveis.

Persista integralmente esta tarefa como contrato da fase 02.

Crie ou atualize:

- `docs/planning/solaris-2.0/phase-02/PHASE_SPEC.md`
- `docs/planning/solaris-2.0/phase-02/STATE.md`
- `docs/planning/solaris-2.0/phase-02/artifacts/`

Reutilize a estrutura documental existente.

Identifique a fase ativa conforme o protocolo implementado.

Atualize STATE.md durante a execução, ao concluir pacotes de trabalho, registrar decisões, produzir evidências ou identificar bloqueios.

Não espere o esgotamento do contexto.

Não substitua o contrato original por um resumo produzido pelo agente.

Em sessões posteriores, releia o contrato original, as decisões aprovadas e o estado de execução antes de continuar.

Não reconstrua decisões estratégicas por suposição.

Registre os caminhos externos fornecidos pelo mantenedor para que futuras sessões possam localizar os recursos.

Preserve no workspace as especificações e os recursos necessários à continuidade quando apropriado, evitando dependência exclusiva de caminhos externos.

# 3. Encerramento operacional da fase 01

Registre o aceite da fase 01 para progressão.

Considere o baseline relatado:

- Statements: 90.13%.
- Branches: 83.05%.
- Functions: 92.82%.
- Lines: 92.50%.
- 336 arquivos de testes.
- 5873 testes aprovados.
- Bundle Brotli: 399.79 kB.
- Orçamento de bundle: 420 kB.
- 116 componentes Angular.
- 46 diretivas.
- 1284 definições de tokens.
- 226 ícones outline.
- 181 ícones solid.
- 182 ícones duotone.
- Protocolo de continuidade validado: 8/8.
- Skills Ponytail adaptadas e disponíveis.

Os valores acima são referências históricas do baseline, não resultados automaticamente válidos para outras revisões.

Confirme pontualmente:

- Integração da branch final da fase 00 mediante evidência do histórico Git.
- Disponibilidade do Master Plan completo.
- Preservação dos artefatos da fase 01.
- Revisão upstream exata das skills Ponytail, quando recuperável.
- Estado não sensível das pendências de segurança.
- Distribuição dos 22 itens do backlog pelas fases correspondentes.

Não confunda credenciais GitHub com credenciais Sonar.

Não acesse, imprima ou transmita valores de credenciais.

Encerre processos remanescentes da fase anterior somente quando forem comprovadamente pertencentes à execução do Solaris e não estiverem mais em uso.

Não reexecute toda a auditoria, cobertura ou verify sem necessidade técnica.

Preserve alterações locais existentes.

Siga o GitFlow adaptado.

Não realize commit, push, merge ou publicação sem autorização explícita.

Não reabra as fases 00 ou 01.

# 4. Approved Decisions

As decisões abaixo foram expressamente aprovadas pelo mantenedor e devem ser registradas no DECISIONS.md.

## 4.1. Identidade

- Nome: Solaris.
- Conceito de marca: Orbital System.
- Símbolo aprovado: Balanced R1.
- Wordmark aprovado: direção B.
- Família tipográfica pretendida para o wordmark: Geist Sans.
- Peso do wordmark: 500 — Medium.
- Capitalização: lowercase.
- Identidade predominantemente monocromática.
- Terminações retas.
- Ausência de gradientes, sombras ou efeitos luminosos no símbolo.

Não produza novas propostas Balanced, Compact ou Open.

Não reinicie a concepção da identidade orbital.

Não altere o símbolo aprovado para acomodar preferências estéticas do agente.

Os SVGs disponibilizados pelo mantenedor são a fonte de verdade geométrica.

## 4.2. Geometria do Balanced R1

A especificação aprovada utiliza como referência:

- Grid: 120 × 120.
- Centro geométrico: 60, 60.
- Raio orbital: 39.
- Espessura orbital: 10.
- Raio do núcleo: 13.5.
- Inclinação: −35°.
- Abertura angular nominal: 36°.
- Simetria rotacional: 180°.
- Terminações: retas.

Os valores acima descrevem a geometria nominal.

Em caso de divergência numérica decorrente de arredondamentos, recortes de viewBox ou transformações, preserve a geometria dos SVGs fornecidos.

Não reconstrua ou substitua os paths aprovados a partir de aproximações matemáticas.

## 4.3. Direção tipográfica

A opção B representa uma composição institucional, equilibrada e de peso intermediário.

A especificação pretendida utiliza:

- Geist Sans Medium.
- Peso 500.
- Nome `solaris` em letras minúsculas.
- Espaçamento discretamente negativo.

O tracking de −0.034em apresentado no Brand Asset Kit é candidato inicial, sujeito a refinamento óptico.

A aprovação da direção B não significa que todos os espaçamentos, proporções ou lockups estejam definitivamente aprovados.

## 4.4. Decisões ainda pendentes

Não trate como aprovados:

- Curvas vetoriais definitivas do wordmark em Geist.
- Tracking final.
- Kerning e ajustes ópticos finais.
- Proporção definitiva dos lockups.
- Tamanho mínimo oficial.
- Espaço de proteção definitivo.
- Paleta institucional exata.
- Escalas tipográficas.
- Família serifada.
- Geometrias e radius definitivos dos componentes.
- Sistema de elevação.
- Animação definitiva da marca.
- Disponibilidade jurídica ou marcária.

Esses elementos permanecem em estado PROPOSED até aprovação pertinente.

# 5. Objetivo

Materializar a identidade visual do Solaris a partir das decisões estratégicas aprovadas, do Brand Asset Kit e das evidências coletadas na fase 01.

Construir uma linguagem institucional, sofisticada, precisa, contemporânea e reconhecível.

Esta fase deve produzir especificações e explorações visuais suficientes para orientar a implementação das fundações na fase 03.

Não implemente a reformulação dos componentes de produção.

# 6. Design Principles

Design philosophy:

**Quiet Precision & Fluid Intelligence.**

Engineering philosophy:

**Strict for maintainers. Simple for consumers.**

Simplification philosophy:

**Minimum necessary code. Maximum necessary reliability.**

A identidade deve transmitir:

- Precisão.
- Confiança.
- Sofisticação institucional.
- Clareza.
- Inteligência.
- Fluidez.
- Consistência.
- Personalidade própria.

A sofisticação deve resultar da qualidade das decisões visuais, não do volume de efeitos decorativos.

Priorize:

- Composição.
- Proporção.
- Tipografia.
- Contraste.
- Hierarquia.
- Espaço negativo.
- Qualidade geométrica.
- Consistência de superfícies.
- Movimento intencional.

Evite:

- Estética genérica produzida por IA.
- Gradientes excessivos.
- Glassmorphism indiscriminado.
- Brilhos decorativos sem finalidade.
- Arredondamento excessivo.
- Excesso de cores de destaque.
- Hierarquias frágeis.
- Interfaces semelhantes a templates genéricos de SaaS.
- Cópia direta de referências externas.
- Ornamentação sem função.

O Solaris deve possuir uma identidade própria e independente do Cohort.

# 7. Baseline Application

Analise as capturas, contact sheets, classificações e recomendações da fase 01.

Identifique:

- Características visuais que merecem preservação.
- Inconsistências existentes.
- Problemas de hierarquia.
- Problemas de densidade.
- Uso excessivo ou inadequado de cores.
- Geometrias inconsistentes.
- Componentes visualmente genéricos.
- Elementos que já possuem identidade própria.

Não reabra o inventário técnico completo.

Preserve especialmente:

- Animações de Select e Segmented Control.
- Máquina de transição do line-chart.
- Técnica de comparação de densidades do Card.
- Contratos semânticos de cores.
- Qualidades da composição atual do showcase.
- Comportamentos e funcionalidades existentes dos gráficos.
- Linguagem visual dos estados inválidos.

As decisões de identidade não devem provocar regressões funcionais.

# 8. Brand Strategy

Defina uma especificação concisa da personalidade visual do Solaris.

Considere sua aplicação em:

- Bibliotecas de componentes.
- Aplicações institucionais.
- Sistemas educacionais.
- Dashboards analíticos.
- Ferramentas internas.
- Produtos SaaS.
- Documentação técnica.
- Ecossistemas de desenvolvimento assistido por IA.

Defina:

- Atributos visuais desejados.
- Antipadrões.
- Relação entre identidade e experiência de utilização.
- Limites entre expressão institucional e neutralidade de uma biblioteca de componentes.
- Características que tornam o Solaris reconhecível.

Não crie uma nova estratégia comercial.

Não proponha mudança de nome.

Não confunda a identidade do Solaris com a identidade dos produtos consumidores.

# 9. Orbital Identity — Technical Finalization

A identidade Balanced R1 está aprovada.

O objetivo desta seção é finalizar tecnicamente os ativos, não realizar nova exploração conceitual.

## 9.1. Incorporação do Brand Asset Kit

Inspecione o pacote externo disponibilizado pelo mantenedor.

Utilize preferencialmente uma estrutura organizada sob:

`docs/planning/solaris-2.0/phase-02/artifacts/brand/`

Adapte o destino à organização existente quando necessário.

Preserve:

- SVGs originais.
- Metadados.
- Especificações.
- Referência de origem.
- Estado de aprovação.
- Atribuições e licenças aplicáveis.

Não altere os arquivos originais externos.

Não substitua ainda os ativos de produção do showcase ou da biblioteca.

Não duplique indiscriminadamente todo o conteúdo do ZIP se arquivos equivalentes já estiverem disponíveis.

## 9.2. Wordmark definitivo

O Brand Asset Kit possui prévias provisórias que utilizam Inter Medium como aproximação visual.

Essas prévias não são os ativos tipográficos finais.

Obtenha a Geist Sans real a partir de uma fonte oficial e verificável, utilizando preferencialmente recursos já disponíveis no ambiente.

Consulte seu licenciamento.

Está autorizado obter os arquivos tipográficos oficiais necessários à prototipagem e conversão vetorial, desde que sua origem e licença sejam registradas.

Não introduza dependências npm de produção.

Não substitua silenciosamente Geist por Inter, Arial ou outra família.

Caso a fonte oficial não esteja disponível, registre BLOCKED para a finalização tipográfica.

Utilize o gerador `outline_wordmark.py` disponibilizado no pacote quando tecnicamente apropriado, após inspecioná-lo.

Também é permitido utilizar ferramentas já instaladas que produzam curvas vetoriais equivalentes.

Produza o wordmark definitivo:

- Geist Sans Medium 500.
- Texto `solaris`.
- Curvas vetoriais reais.
- Sem dependência de fonte instalada no consumidor.
- Sem elemento SVG `text` nos ativos finais vetorizados.
- Com kerning e tracking avaliados.
- Com viewBox adequado.

Não utilize conversão de PNG para SVG.

Não utilize imagens rasterizadas incorporadas como substituto de curvas.

Se for indispensável instalar uma nova ferramenta para realizar a conversão, registre a necessidade e solicite apenas a autorização específica correspondente.

## 9.3. Lockups

Produza propostas de composição utilizando exclusivamente o símbolo Balanced R1 aprovado e o wordmark finalizado.

Entregue:

- Símbolo isolado.
- Wordmark isolado.
- Lockup horizontal.
- Lockup vertical.
- Composição compacta, caso necessária.
- Versões monocromáticas para fundos claros e escuros.

Avalie:

- Proporção entre símbolo e wordmark.
- Alinhamento óptico.
- Distância entre os elementos.
- Equilíbrio de peso visual.
- Espaço de proteção.
- Legibilidade.

Evite criar múltiplas versões praticamente idênticas.

Apresente uma composição recomendada e, somente quando houver diferença visual relevante, uma alternativa.

Não altere a geometria do símbolo para resolver problemas de composição.

## 9.4. Validação vetorial

Inspecione os ativos para confirmar:

- SVG válido.
- ViewBox coerente.
- Geometria preservada.
- Ausência de scripts nos ativos estáticos.
- Ausência de referências externas desnecessárias.
- Ausência de imagens rasterizadas incorporadas.
- Independência de fontes nos ativos finais.
- Compatibilidade com aplicações claras e escuras.
- Comportamento adequado de `currentColor`, quando aplicável.

Preserve os assets originais do símbolo.

Não substitua automaticamente versões responsivas ou favicons por novos arquivos sem evidência de melhoria.

## 9.5. Optical Validation

Produza evidências reais da marca em:

- 16 px.
- 24 px.
- 32 px.
- 48 px.
- 64 px.
- 128 px.

Avalie:

- Renderização rasterizada.
- Legibilidade.
- Preservação do núcleo.
- Separação dos elementos orbitais.
- Equilíbrio visual.
- Terminações.
- Contraste.

Teste fundos claros, escuros e institucionais candidatos.

Valide aplicações representativas:

- Favicon.
- Cabeçalho de documentação.
- Sidebar.
- Página institucional.
- Marca isolada.
- Lockup horizontal.
- Lockup vertical.

Não imponha o mesmo tamanho mínimo ao símbolo e ao lockup.

Registre tamanhos mínimos recomendados para aprovação humana.

Caso exista algum problema de legibilidade, priorize ajustes de aplicação e dimensão antes de propor mudanças no símbolo.

## 9.6. Similarity Check

Realize uma pesquisa preliminar e proporcional de similaridade visual com marcas existentes, quando os recursos disponíveis permitirem.

O objetivo é identificar semelhanças evidentes que mereçam investigação posterior.

Não declare disponibilidade jurídica do nome ou símbolo.

Não afirme que a marca é registrável ou livre de conflitos sem pesquisa jurídica apropriada.

Não redesenhe automaticamente a identidade devido a uma semelhança superficial.

Registre achados relevantes para avaliação humana.

Caso a pesquisa visual não possa ser realizada adequadamente, registre NOT RUN ou BLOCKED.

## 9.7. Animated Brand

O pacote inclui um estudo exploratório de movimento orbital.

Preserve-o como referência.

Não finalize nesta fase os tempos, easings, perfis ou APIs da animação.

A animação definitiva pertence à fase 04 — Motion System.

A direção futura deve considerar:

- Movimento pontual.
- Preservação da geometria.
- Respeito a reduced motion.
- Ausência de repetição permanente em cabeçalhos e navegação.
- Utilização contextual em experiências institucionais ou carregamentos.

Não transforme a animação em requisito obrigatório do componente de marca.

# 10. Color Direction

Preserve a direção Carbon aprovada.

Características:

- Neutros predominantemente acromáticos.
- Superfícies discretas.
- Contraste controlado.
- Azul institucional como destaque principal.
- Cores semânticas expressivas e distinguíveis.
- Paletas de gráficos próprias.

Consulte os valores candidatos existentes no Master Plan.

Não trate os valores experimentais como tokens definitivos.

Não presuma que as cores utilizadas no Brand Asset Kit constituam a paleta final do design system.

## 10.1. Semantic separation

Diferencie:

- Identidade institucional.
- Interação.
- Feedback semântico.
- Visualização de dados.
- Superfícies.
- Tipografia.
- Foco e seleção.

O azul institucional não deve ser empregado indiscriminadamente em todos os estados interativos.

Explore:

- Background.
- Surface.
- Elevated surface.
- Border.
- Foreground.
- Muted foreground.
- Primary.
- Primary foreground.
- Semantic accents.
- Focus.
- Selection.

Preserve os contratos semânticos existentes do Solaris quando compatíveis.

Não introduza novos tokens de produção nesta fase.

## 10.2. Palette explorations

Produza uma paleta recomendada e variações controladas somente quando houver diferenças relevantes de percepção ou funcionalidade.

Apresente as cores em contexto de aplicação.

Não avalie a paleta exclusivamente por swatches isolados.

Considere:

- Interfaces densas.
- Formulários.
- Tabelas.
- Dashboards.
- Navegação.
- Documentação.
- Estados interativos.
- Superfícies sobrepostas.

Evite criar múltiplas direções artísticas concorrentes.

A direção Carbon permanece como base.

## 10.3. Contrast

Meça o contraste das combinações representativas.

Utilize critérios WCAG aplicáveis, diferenciando:

- Texto normal.
- Texto grande.
- Elementos não textuais relevantes.
- Indicadores de foco.
- Estados interativos.
- Controles ativos e inativos.

Não trate indiscriminadamente elementos disabled como sujeitos aos mesmos requisitos aplicáveis a controles ativos.

Registre problemas de legibilidade mesmo quando não constituírem uma violação normativa.

Considere os modos:

- Light.
- Dark.
- System, como estratégia de seleção de tema.
- High Contrast.
- High Contrast Dark.

Não afirme conformidade integral com WCAG a partir de uma amostra limitada de contrastes.

A implementação completa dos temas pertence à fase 03.

# 11. Typography Direction

Explore a direção tipográfica aprovada:

- Geist Sans.
- Geist Mono.
- Família serifada sujeita à validação.

A escolha de Geist Sans para o wordmark não determina automaticamente todos os tokens tipográficos de produção.

Avalie as famílias reais e suas aplicações.

Consulte as alternativas serifadas discutidas no Master Plan, incluindo IBM Plex Serif e eventual família Geist Serif, somente se sua existência e disponibilidade forem confirmadas.

Não invente famílias tipográficas.

Não presuma disponibilidade ou compatibilidade de licença.

## 11.1. Typography Studies

Avalie:

- Hierarquia.
- Legibilidade.
- Densidade.
- Altura de linha.
- Peso.
- Espaçamento.
- Textos longos.
- Labels.
- Títulos institucionais.
- Números tabulares.
- Código.
- Tabelas.
- Dashboards.
- Documentação.
- Internacionalização.
- Wordmark.

Preserve as necessidades funcionais das quatro famílias de tokens tipográficos identificadas no baseline.

Não mantenha quatro famílias arbitrariamente caso exista uma justificativa para reorganização futura. Nesse caso, registre a proposta e seus impactos, sem modificar os contratos atuais.

## 11.2. Language support

Considere:

- English.
- Português do Brasil.
- Español latinoamericano.

Verifique caracteres acentuados, textos extensos, números e pontuação relevantes.

Não avalie tipografia apenas com conteúdo em inglês.

## 11.3. Font Licensing

Registre:

- Família.
- Versão ou revisão.
- Origem oficial.
- Licença.
- Pesos avaliados.
- Restrições relevantes de redistribuição.

Não introduza dependências de fontes em produção nesta etapa.

# 12. Visual Language

Defina diretrizes exploratórias de:

- Geometria.
- Radius.
- Bordas.
- Elevação.
- Separação entre superfícies.
- Espaçamento.
- Densidade.
- Hierarquia.
- Contraste.
- Estados interativos.
- Iconografia.
- Composição.
- Ornamentação.
- Movimento.

A linguagem deve funcionar tanto em interfaces densas quanto em experiências institucionais expressivas.

Glass, blur, gradientes e efeitos decorativos devem possuir finalidade clara.

Não aplique um único tratamento visual a todos os componentes independentemente de suas responsabilidades.

## 12.1. Geometry

Explore proporções e tratamentos para:

- Button.
- Input.
- Form Field.
- Select.
- Segmented Control.
- Card.
- Dialog.
- Table.
- Badge.
- Navegação.

As explorações são referências visuais, não implementações definitivas.

## 12.2. Surface Hierarchy

Avalie a diferenciação entre:

- Background principal.
- Superfície de conteúdo.
- Superfície interativa.
- Superfície elevada.
- Overlay.
- Seleção.
- Estados de feedback.

Prefira hierarquia obtida por contraste, bordas e composição antes de recorrer a sombras intensas.

## 12.3. Density

Considere:

- Interfaces confortáveis.
- Interfaces institucionais.
- Interfaces compactas.
- Tabelas e dashboards densos.
- Utilização mobile.
- Áreas de interação acessíveis.

Não sacrifique acessibilidade para obter maior densidade.

Não altere os contratos existentes de tamanho ou espaçamento.

# 13. Reference Analysis

Utilize as referências discutidas durante a concepção:

- Luxe UI.
- Linear.
- Vercel Geist.
- shadcn/ui.
- Radix Colors.
- Fumadocs.
- Carbon Design System.

Consulte referências originais quando necessário.

Registre:

- Referência.
- Fonte.
- Característica relevante.
- Aprendizado aplicável ao Solaris.
- Elementos que não devem ser reproduzidos.

Avalie especialmente:

- Sofisticação de superfícies.
- Hierarquia.
- Densidade.
- Tipografia.
- Geometria.
- Estados interativos.
- Composição.
- Apresentação de documentação.

Não copie ativos de marca, layouts completos ou código de terceiros indiscriminadamente.

O objetivo é estabelecer critérios de qualidade, não reproduzir a identidade dessas referências.

# 14. Visual Explorations

Produza explorações visuais reais e comparáveis.

Utilize o símbolo Balanced R1 aprovado e os recursos tipográficos disponíveis.

Crie cinco estudos principais.

## 14.1. Brand Presentation

Apresente:

- Símbolo.
- Wordmark.
- Lockups.
- Aplicações claras e escuras.
- Uso monocromático.
- Escalabilidade.
- Espaço de proteção.
- Relação com a direção Carbon.

## 14.2. Institutional Documentation

Explore:

- Header.
- Sidebar.
- Navegação.
- Área de conteúdo.
- Títulos.
- Texto.
- Blocos de código.
- Component previews.
- Identidade institucional.

Não implemente o showcase definitivo.

A implementação da documentação e showcase pertence à fase 10.

## 14.3. Workspace & Dashboard

Explore:

- Navegação lateral.
- Header.
- Métricas.
- Tabela.
- Filtros.
- Cards.
- Visualização de dados.
- Estados selecionados.
- Estados de feedback.

Utilize dados demonstrativos coerentes e reproduzíveis.

Não introduza novos tipos de gráficos de produção.

## 14.4. Forms & Settings

Explore:

- Input.
- Form Field.
- Select.
- Segmented Control.
- Switch.
- Button.
- Mensagens de validação.
- Agrupamento de campos.
- Hierarquia de ações.
- Estados disabled.
- Estados de foco.

Preserve os comportamentos funcionais existentes como referência.

## 14.5. Design Foundations Board

Apresente uma composição visual consolidada contendo:

- Paleta candidata.
- Tipografia.
- Radius.
- Bordas.
- Superfícies.
- Elevação.
- Espaçamento.
- Densidades.
- Estados interativos.
- Iconografia representativa.
- Feedback semântico.

O objetivo é facilitar a aprovação humana das fundações propostas.

## 14.6. Implementation of Explorations

Utilize HTML/CSS isolado, SVG ou formatos adequados de prototipagem.

Está autorizado criar:

- Documentos HTML exploratórios.
- CSS exploratório.
- SVGs de composição.
- Scripts locais mínimos necessários à geração de evidências.
- Contact sheets.
- Capturas.
- Índices e páginas de apresentação dos estudos.

Organize esses recursos fora do código de produção.

Não introduza frameworks ou bibliotecas desnecessárias.

Não crie uma segunda biblioteca de componentes para os protótipos.

Utilize a skill de simplificação para evitar infraestrutura exploratória excessiva.

Não utilize valores experimentais dos protótipos como novos tokens oficiais.

## 14.7. Evidence Quality

Produza capturas reais dos protótipos.

Registre:

- Arquivo.
- Estudo.
- Viewport.
- Tema.
- Configuração tipográfica.
- Paleta utilizada.
- Dados.
- Revisão.
- Observações relevantes.

Compare visualmente os estudos com as evidências da fase 01.

Demonstre melhorias pretendidas e características preservadas.

Não execute todas as combinações possíveis de temas, idiomas e densidades.

Utilize uma matriz proporcional ao risco e às diferenças visuais relevantes.

# 15. Design Reviewer

O Design Reviewer é o principal especialista desta fase.

Deverá analisar imagens efetivamente produzidas.

Avalie:

- Sofisticação.
- Personalidade.
- Composição.
- Consistência.
- Hierarquia.
- Legibilidade.
- Proporção.
- Equilíbrio óptico.
- Uso de cores.
- Densidade.
- Superfícies.
- Distinção entre estados.
- Coerência com Quiet Precision & Fluid Intelligence.

O Design Reviewer não deverá modificar diretamente os ativos que está avaliando.

Registre achados concretos associados às evidências.

Não aceite declarações genéricas de qualidade.

Não simule inspeção visual a partir de markup, nomes de arquivos ou descrição textual.

Caso não exista capacidade visual comprovada, preserve as capturas para revisão humana e marque a avaliação correspondente como BLOCKED.

A avaliação automatizada não substitui a aprovação estética do mantenedor.

Utilize no máximo duas rodadas ordinárias de refinamento e revisão por estudo.

Caso persistam divergências subjetivas relevantes, apresente-as para decisão humana em vez de iniciar ciclos indefinidos.

# 16. Agents & Simplification

Utilize os agentes existentes.

Responsabilidades:

- Solaris Lead: coordenação, consolidação e continuidade.
- Developer: produção de ativos e protótipos isolados.
- Design Reviewer: avaliação visual independente.
- Code Quality Reviewer: simplicidade e manutenção da infraestrutura exploratória.
- Compliance Reviewer: contratos, licenças, escopo e decisões.
- Adversarial QA: exploração de interações representativas quando aplicável.
- Test Engineer: apoio pontual quando necessário, sem iniciar campanhas de testes.

Utilize as skills:

- solaris-continuity.
- solaris-simplification.
- solaris-code-review.

Preserve as regras L1, L2 e L3 existentes.

Não acione todos os agentes indiscriminadamente.

Não crie novos agentes exclusivamente para esta fase.

Não transforme protótipos em sistemas complexos.

Não inicie as refatorações C-01…C-10 da fase 01.

# 17. Brand Guidelines Consolidation

Utilize o manual disponibilizado no Brand Asset Kit como fonte inicial da especificação de marca.

Preserve sua origem e versão.

Produza uma especificação consolidada de identidade, claramente diferenciando:

- Decisões aprovadas.
- Valores candidatos.
- Recomendações.
- Limitações.
- Decisões pendentes.

Inclua:

- Conceito orbital.
- Geometria aprovada.
- Wordmark.
- Lockups.
- Espaço de proteção.
- Tamanhos mínimos.
- Aplicações monocromáticas.
- Aplicações sobre fundos.
- Usos incorretos.
- Relação com cores institucionais.
- Diretrizes preliminares de movimento.
- Acessibilidade.
- Orientações de integração futura.

Não sobrescreva silenciosamente o manual original.

Não duplique especificações normativas conflitantes.

Preserve uma fonte de verdade claramente identificada para cada decisão.

A especificação consolidada permanecerá parcialmente PROPOSED até a aprovação humana dos elementos ainda pendentes.

# 18. Phase 03 Preparation

Produza um registro estruturado das decisões que deverão orientar a fase 03 — Design Foundations.

Inclua recomendações para:

- Tokens primitivos.
- Tokens semânticos.
- Temas.
- Paletas.
- Tipografia.
- Escalas de espaçamento.
- Geometria.
- Radius.
- Bordas.
- Elevação.
- Densidades.
- Contraste.
- Customização.
- Migração dos contratos existentes.

Considere:

- As 1284 definições de tokens inventariadas.
- Oportunidades de simplificação.
- Compatibilidade pública.
- Reutilização de contratos existentes.
- Impacto potencial no bundle.
- Dependências com motion, iconografia e componentes.

Não implemente os tokens.

Não crie abstrações antecipadamente.

Não altere os arquivos de produção.

Não eleve valores candidatos ao status de contrato definitivo sem aprovação.

# 19. Deliverables

Produza um conjunto organizado e reutilizável de artefatos contendo:

1. Estratégia visual do Solaris.
2. Registro das decisões Balanced R1 e wordmark B.
3. Brand Asset Kit incorporado ou referenciado com origem verificável.
4. Wordmark vetorial em Geist Sans real, quando tecnicamente possível.
5. Lockups propostos.
6. Matriz de escalabilidade e legibilidade.
7. Estudos de cores.
8. Matriz representativa de contraste.
9. Estudos tipográficos.
10. Diretrizes de composição e linguagem visual.
11. Análise contextualizada das referências.
12. Cinco estudos visuais principais.
13. Capturas reais e contact sheets.
14. Comparação com o baseline da fase 01.
15. Relatório independente do Design Reviewer.
16. Brand Guidelines consolidadas em estado apropriado de aprovação.
17. Registro de decisões humanas pendentes.
18. Backlog de implementação da fase 03.

Produza também um índice central, preferencialmente:

`docs/planning/solaris-2.0/phase-02/artifacts/INDEX.md`

O índice deve facilitar a localização de todos os recursos necessários à avaliação humana.

Sempre que viável, produza uma página HTML estática de apresentação contendo as evidências visuais e comparações principais.

Essa página deve poder ser aberta ou servida localmente sem introduzir um novo framework.

Não duplique informações entre múltiplos relatórios.

Não adicione automaticamente grandes volumes de imagens ao histórico Git.

# 20. Human Acceptance

Organize as decisões pendentes em um conjunto reduzido de aprovações relevantes.

As decisões deverão incluir, quando aplicável:

- Wordmark vetorial final.
- Tracking e ajustes ópticos.
- Lockup horizontal e vertical.
- Espaço de proteção.
- Tamanhos mínimos.
- Paleta institucional.
- Paletas semânticas candidatas.
- Tipografia.
- Família serifada.
- Direção de superfícies.
- Geometria.
- Densidade.
- Linguagem visual consolidada.

Para cada decisão:

- Apresente evidência.
- Explique o objetivo.
- Indique a recomendação.
- Informe alternativas somente quando materialmente diferentes.
- Identifique impactos nas próximas fases.

Não solicite aprovação para elementos já aprovados, especialmente o Balanced R1 e a direção B.

Não exija aprovação individual para cada cor, cada arquivo ou cada propriedade exploratória.

Agrupe decisões relacionadas.

Não registre decisões pendentes como aprovadas.

# 21. Autonomy

Estão expressamente autorizados:

- Leitura dos recursos externos especificados.
- Inspeção do repositório.
- Consultas técnicas.
- Obtenção de fontes oficiais para estudos, conforme §9.
- Criação de documentação.
- Criação de ativos exploratórios.
- Conversão vetorial.
- Prototipagem isolada.
- Execução local de servidores de desenvolvimento.
- Playwright.
- Capturas.
- Contact sheets.
- Análise de contraste.
- Scripts locais mínimos de geração.
- Delegação aos agentes pertinentes.
- Atualizações de STATE.md e DECISIONS.md.
- Organização dos artefatos da fase.

Execute os pacotes de trabalho sem aprovações intermediárias desnecessárias.

Não solicite novamente autorizações já concedidas nesta tarefa.

Não amplie permissões globais de diretórios externos para viabilizar os acessos específicos.

Decisões de implementação locais, reversíveis e internas ao escopo poderão ser tomadas autonomamente e registradas quando relevantes.

# 22. Execution Efficiency

A fase 02 não deve repetir os ciclos extensos da fase 00.

Priorize:

- Reutilização dos artefatos existentes.
- Explorações controladas.
- Comparações visualmente relevantes.
- Delegação seletiva.
- Evidências reais.
- Simplicidade dos protótipos.
- Checkpoints regulares.
- Relatórios concisos.

Não produza novas alternativas de símbolo.

Não realize auditorias recursivas.

Não crie documentos redundantes.

Não reexecute gates caros quando não houver alteração relevante.

Não investigue indefinidamente hipóteses de baixa prioridade.

Não transforme decisões subjetivas de design em métricas artificiais de aprovação.

Quando uma atividade estiver bloqueada, registre a limitação e prossiga com os demais trabalhos independentes.

# 23. Restrictions

Não altere:

- Código de produção.
- APIs públicas.
- Tokens existentes.
- Componentes.
- Testes existentes.
- Thresholds.
- Exclusões de cobertura.
- Sistema de ícones.
- Sistema de movimento.
- Renderizadores de gráficos.
- Arquitetura de distribuição.
- Identificadores npm.
- Ativos atuais de marca em produção.

Não introduza dependências de runtime.

Não altere a geometria aprovada do Balanced R1.

Não utilize fontes provisórias como ativos finais.

Não instale ferramentas adicionais sem autorização quando forem necessárias novas dependências não contempladas no escopo.

Não modifique os recursos externos originais.

Não realize commit, push, merge ou publicação.

Não inicie a fase 03 automaticamente.

As alterações autorizadas estão limitadas à documentação, planejamento, ativos exploratórios, protótipos, ferramentas locais mínimas e evidências pertinentes à fase 02.

# 24. Acceptance Criteria

A fase estará pronta para avaliação humana quando:

- O contrato estiver persistido.
- Os caminhos externos estiverem registrados.
- O Master Plan completo tiver sido consultado.
- As decisões Balanced R1 e wordmark B estiverem registradas.
- A geometria original do símbolo estiver preservada.
- O wordmark final estiver produzido ou sua limitação estiver comprovadamente documentada.
- Os lockups estiverem visualmente disponíveis.
- As propostas de cores estiverem contextualizadas.
- Os estudos tipográficos estiverem disponíveis.
- A matriz de contraste estiver registrada.
- As explorações visuais estiverem reproduzíveis.
- As evidências reais estiverem indexadas.
- As comparações com o baseline estiverem disponíveis.
- A revisão visual independente estiver disponível ou sua limitação estiver registrada.
- As Brand Guidelines estiverem consolidadas.
- As decisões humanas pendentes estiverem agrupadas.
- As recomendações da fase 03 estiverem fundamentadas.
- Nenhuma alteração indevida tiver ocorrido em produção.

Não declare a identidade integralmente aprovada antes da avaliação humana.

Não considere a fase aceita apenas porque os arquivos foram produzidos.

# 25. Final Report

Apresente um relatório conciso em português contendo:

1. Resumo executivo.
2. Estado da incorporação do Brand Asset Kit.
3. Preservação da geometria Balanced R1.
4. Resultado da vetorização da Geist Sans.
5. Lockups recomendados.
6. Direção artística consolidada.
7. Resultados dos estudos de cores e contraste.
8. Resultados tipográficos.
9. Avaliação dos protótipos.
10. Parecer do Design Reviewer.
11. Arquivos e localização das evidências.
12. Decisões que o mantenedor precisa tomar.
13. Limitações e riscos.
14. Recomendações para a fase 03.

Utilize os estados:

- PASS.
- FAIL.
- BLOCKED.
- NOT RUN.

Indique claramente a diferença entre uma atividade concluída e uma decisão visual aprovada.

Não reproduza integralmente relatórios ou artefatos extensos.

Atualize STATE.md e DECISIONS.md.

Forneça os caminhos exatos das capturas, contact sheets, páginas HTML e ativos SVG mais importantes para avaliação humana.

Confirme o estado final do worktree e a ausência de alterações indevidas em produção.

Encerre aguardando aprovação humana.

Não inicie a fase 03 automaticamente.

---

_End of verbatim contract (phase-02/r1)._
