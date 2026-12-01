# GamesInfo - Funcionalidades

## 1. Selecao de Jogos

- Os jogos são adicionados manualmente pelo usuário (não há adição automática)
- O usuário pesquisa um jogo na barra superior
- Seleciona o jogo desejado nas sugestões
- Clica para adicioná-lo à biblioteca
- Pode remover jogos da biblioteca a qualquer momento
- Pode abrir a página individual de cada jogo
- Cada jogo possui uma página individual com todas as informações

## 2. Conquistas

- Cada jogo possui uma seção "Conquistas"
- O usuário marca manualmente as conquistas que já conseguiu
- Cada conquista possui: nome, descrição, ícone (opcional), estado (concluída/pendente), data de conclusão (opcional)
- Filtro para mostrar: todas, concluídas ou pendentes
- Contador de conquistas (total, concluídas, pendentes)
- Cada conquista possui checkbox para marcar/desmarcar
- Ao marcar, o estado é salvo no banco de dados
- A porcentagem de conquistas concluídas é atualizada
- O progresso geral é recalculado
- O usuário pode desmarcar uma conquista caso marcado incorretamente
- Permite cadastro manual de conquistas quando não há dados oficiais
- Permite editar e excluir conquistas

## 3. Chefes

- Cada jogo possui uma seção "Chefes"
- O usuário acompanha quais chefes já derrotou e quais ainda precisa derrotar
- Cada chefe possui: nome, imagem (opcional), descrição (opcional), estado (derrotado/não derrotado), data da derrota (opcional), observações pessoais (opcional)
- Botão/checkbox para marcar como derrotado
- Salva alteração no banco de dados
- Atualiza contadores e progresso
- Permite desfazer a marcação
- Permite cadastro manual de chefes
- Permite editar e excluir chefes
- Não marca chefes como derrotados automaticamente

## 4. Progresso

- Indicador visual de progresso para cada jogo
- Porcentagem de conquistas concluídas
- Porcentagem de chefes derrotados
- Progresso geral (barra visual)
- Quantidade de conquistas concluídas/pendentes
- Quantidade de chefes derrotados/restantes
- Barra de progresso com porcentagem geral
- Cálculo: 50% peso conquistas + 50% peso chefes (configurável)
- Considera apenas categorias que tenham itens cadastrados
- Se nenhuma categoria tiver itens, exibe "Sem progresso registrado"
- Não confunde com porcentagem oficial do jogo

## 5. Informações Automáticas

- Quando o usuário pesquisa e seleciona um jogo, o sistema busca informações automaticamente
- Nome oficial, capa, descrição, data de lançamento, desenvolvedora, distribuidora, gênero, plataformas, franquia, site oficial, trailer
- Fontes: site oficial do jogo, desenvolvedora, distribuidora, APIs oficiais (RAWG)
- Salva informações no banco de dados para evitar pesquisas repetidas
- Exibe dados na página individual do jogo
- Tratamento para informações ausentes, divergentes ou desatualizadas
- Apresenta fonte e data da última atualização
- Não extrai informações ignorando políticas de sites

## 6. Página Individual de Cada Jogo

- Cabeçalho: capa, nome oficial, data de lançamento, desenvolvedora, distribuidora, descrição
- Painel de progresso: porcentagem geral, barra de progresso, conquistas/chefes
- Abas: Visão geral, Conquistas, Chefes, Anotações pessoais
- Botões para atualizar informações e remover da biblioteca
- Informações da fonte identificáveis
