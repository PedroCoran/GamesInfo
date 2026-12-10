/** GamesInfo - Gerenciamento da Biblioteca
 * Listagem, adicao e remocao de jogos
 */

async function loadLibrary() {
    const grid = document.getElementById('library-grid');
    const empty = document.getElementById('library-empty');
    const count = document.getElementById('libraryCount');

    if (!grid) return;

    try {
        grid.innerHTML = '';
        empty.hidden = true;

        const response = await LibraryAPI.getLibrary();
        const games = response.games || [];

        if (count) count.textContent = games.length + ' ' + (games.length !== 1 ? 'jogos' : 'jogo');

        if (games.length === 0) {
            empty.hidden = false;
            return;
        }

        games.forEach(game => {
            const card = createGameCard(game);
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Erro ao carregar biblioteca:', error);
    }
}

function createGameCard(game) {
    const card = document.createElement('article');
    card.className = 'game-card';

    const cover = game.cover_url || '/static/images/placeholder.svg';
    const progress = game.overall_percentage !== null ? Math.round(game.overall_percentage) : 0;

    card.innerHTML = `
        <div class="game-cover">
            <img src="${cover}" alt="Capa de ${escapeHtml(game.name)}" onerror="this.src='/static/images/placeholder.svg'">
        </div>
        <div class="game-top">
            <h3>${escapeHtml(game.name)}</h3>
            <span class="pill">${progress >= 100 ? 'Concluído' : 'Em andamento'}</span>
        </div>
        ${game.release_date ? '<div class="game-meta">' + escapeHtml(game.release_date) + '</div>' : ''}
        <div class="progress-track"><div class="progress-fill" style="width: ${progress}%"></div></div>
        <div class="progress-caption"><span>Progresso</span><strong>${progress}%</strong></div>
        <div class="toolbar" style="margin-top:14px">
            <button class="btn btn-secondary" data-game-id="${game.id}" style="flex:1;font-size:11px;padding:8px">Atualizar progresso</button>
            <button class="btn btn-quiet" data-remove-game="${game.id}" title="Remover jogo" style="padding:7px 10px">×</button>
        </div>
    `;

    return card;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function refreshLibrary() {
    showToast('Atualizando biblioteca...', 'info');
    await loadLibrary();
    showToast('Biblioteca atualizada', 'success');
}

// Exporta funcoes globais
window.loadLibrary = loadLibrary;
window.refreshLibrary = refreshLibrary;