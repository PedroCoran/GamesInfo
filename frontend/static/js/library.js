/** GamesInfo - Gerenciamento da Biblioteca
 * Listagem, adicao e remocao de jogos
 */

async function loadLibrary() {
    const grid = document.getElementById('library-grid');
    const empty = document.getElementById('library-empty');
    const count = document.getElementById('library-total');

    if (!grid) return;

    try {
        grid.innerHTML = '';
        empty.style.display = 'none';

        const response = await LibraryAPI.getLibrary();
        const games = response.games || [];

        count.textContent = games.length + ' jogo' + (games.length !== 1 ? 's' : '');

        if (games.length === 0) {
            empty.style.display = 'block';
            return;
        }

        games.forEach(game => {
            const card = createGameCard(game);
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Erro ao carregar biblioteca:', error);
        if (error.message && error.message.includes('401')) {
            grid.innerHTML = '<p style="color:var(--danger);">Sessao expirada. Faça login novamente.</p>';
        } else {
            grid.innerHTML = '<p style="color:var(--text-muted);">Nenhum jogo registrado pelo usuario!!!</p>';
        }
    }
}

function createGameCard(game) {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.onclick = function() {
        window.location.href = '/game/' + game.id;
    };

    const cover = game.cover_url || '/static/images/placeholder.svg';
    const progress = game.overall_percentage !== null ? Math.round(game.overall_percentage) : 0;

    card.innerHTML = `
        <div class="game-card-thumb">
            <img src="${cover}" alt="Capa de ${game.name}" onerror="this.src='/static/images/placeholder.svg'">
        </div>
        <div class="game-card-info">
            <div class="game-card-name">${escapeHtml(game.name)}</div>
            ${game.release_date ? '<div class="game-card-meta">' + game.release_date + '</div>' : ''}
            ${game.developer ? '<div class="game-card-meta">' + game.developer + '</div>' : ''}
            <div class="game-card-progress">
                <div class="progress-mini">
                    <div class="progress-mini-fill" style="width: ' + progress + '%"></div>
                </div>
            </div>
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

window.loadLibrary = loadLibrary;
window.refreshLibrary = refreshLibrary;
