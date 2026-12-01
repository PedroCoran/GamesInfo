# GamesInfo - Design

## 1. Identidade Visual

Tema principal: preto.
Visual moderno, elegante, tecnológico e organizado, inspirado em plataformas profissionais de jogos.

## 2. Paleta de Cores

| Elemento | Cor | Uso |
|----------|-----|-----|
| Fundo principal | #0a0a0a (preto quase absoluto) | Fundo do body |
| Painéis e cartões | #141414 / #1a1a1a | Sidebar, cards, modais |
| Texto principal | #ffffff (branco) | Títulos, textos importantes |
| Texto secundário | #a0a0a0 (cinza claro) | Metadados, informações secundárias |
| Texto muted | #707070 | Placeholders, notas |
| Cor de destaque | #00d9ff (ciano) | Botões principais, progresso, links |
| Destaque hover | #00b8e6 | Estado ativo de botões |
| Sucesso | #00ff88 | Conquistas concluídas, chefes derrotados |
| Perigo | #ff4444 | Botões de exclusão, erros |
| Borda | #2a2a2a | Divisórias sutis |
| Fundo progresso | #2a2a2a | Barra de progresso vazia |

## 3. Características Visuais

- Interface escura (dark theme)
- Cartões com cantos levemente arredondados (6px)
- Ícones modernos (emoji/SVG)
- Animações discretas (fade-in, transições suaves de 0.2s)
- Boa organização das informações
- Tipografia legível (Segoe UI, sans-serif)
- Espaçamento adequado
- Efeitos visuais moderados

## 4. Layout Principal

- Barra superior fixa com logo, pesquisa e usuário
- Logo GamesInfo (GI + texto)
- Barra de pesquisa no canto superior direito
- Navegação lateral (Biblioteca, Adicionar Jogo, Configurações)
- Área principal com jogos selecionados (grade responsiva)
- Página individual com cabeçalho, painel de progresso e abas

## 5. Estratégias de Otimização Gráfica

- Sem frameworks pesados de front-end
- CSS puro, organizado e enxuto
- Poucas animações (apenas fade-in e transições suaves)
- Sem partículas, sem sombras excessivas, sem transparências pesadas
- Imagens otimizadas (placeholder SVG leve)
- Carregamento sob demanda
- JavaScript leve (módulos separados, sem dependências externas)
- Suporte a `prefers-reduced-motion` (desabilita animações se solicitado pelo usuário)
- Scrollbar estilizada e discreta
- Baixo consumo de GPU (sem aceleração avançada)
