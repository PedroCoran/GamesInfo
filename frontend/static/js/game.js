/** GamesInfo - Pagina individual do Jogo
 * Logica especifica da pagina /game/:id
 */

let currentGameId = null;

async function loadGameData(gameId) {
    currentGameId = gameId;

    if (!window.isAuthenticated) {
        showToast('Faça login para acessar esta pagina', 'error');
        return;
    }

    try {
        // Carrega informacoes do jogo
        const gameResponse = await GamesAPI.getGame(gameId);
        const game = gameResponse;

        if (game) {
            document.getElementById('game-name').textContent = game.name || 'Jogo';
            document.getElementById('game-cover-img').src = game.cover_url || '/static/images/placeholder.svg';
            document.getElementById('game-description').textContent = game.description || 'Descricao não disponível.';

            if (game.release_date)
                document.getElementById('game-release').textContent = 'Lancamento: ' + game.release_date;
            if (game.developer)
                document.getElementById('game-developer').textContent = 'Desenvolvedora: ' + game.developer;
            if (game.publisher)
                document.getElementById('game-publisher').textContent = 'Distribuidora: ' + game.publisher;
            if (game.genre)
                document.getElementById('game-genre').textContent = 'Genero: ' + game.genre;
            if (game.platforms) {
                const platforms = typeof game.platforms === 'string'
                    ? game.platforms
                    : game.platforms.join(', ');
                document.getElementById('game-platforms').textContent = 'Plataformas: ' + platforms;
            }
            if (game.franchise)
                document.getElementById('game-franchise').textContent = 'Franquia: ' + game.franchise;

            // Fonte
            const sourceInfo = document.getElementById('game-source-info');
            if (game.source_info) {
                const si = typeof game.source_info === 'string' ? JSON.parse(game.source_info) : game.source_info;
                let sourceText = 'Informacoes de fonte desconhecida';
                if (si.source === 'rawg') sourceText = 'Fonte: API RAWG';
                if (si.source === 'local') sourceText = 'Fonte: Banco local (cadastro manual/fallback)';
                if (si.last_updated) sourceText += ' - Atualizado: ' + si.last_updated;
                sourceInfo.textContent = sourceText;
                sourceInfo.style.display = 'block';
            }
        }

        // Carrega conquistas
        await window.achievementsUI.loadAchievements(gameId);
        // Carrega chefes
        await window.bossesUI.loadBosses(gameId);
        // Carrega progresso
        await window.progressUI.loadProgress(gameId);
        // Carrega anotacoes
        await loadNotes(gameId);

    } catch (error) {
        console.error('Erro ao carregar jogo:', error);
        if (error.message && error.message.includes('401')) {
            showToast('Sessao expirada. Faça login novamente.', 'error');
        } else {
            showToast('Erro ao carregar dados do jogo', 'error');
        }
    }
}

async function refreshGameInfo() {
    if (!window.isAuthenticated) {
        showToast('Faça login para acessar esta pagina', 'error');
        return;
    }
    if (!currentGameId) return;
    try {
        const gameResponse = await GamesAPI.getGame(currentGameId);
        const game = gameResponse;
        if (game && game.external_id) {
            const source = game.source_info
                ? (typeof game.source_info === 'string' ? JSON.parse(game.source_info) : game.source_info).source
                : 'local';
            await GamesAPI.fetchGameInfo(currentGameId, game.external_id, source || 'local');
            showToast('Informacoes atualizadas', 'success');
            loadGameData(currentGameId);
        }
    } catch (error) {
        if (error.message && error.message.includes('401')) {
            showToast('Sessao expirada. Faça login novamente.', 'error');
        } else {
            showToast('Erro ao atualizar informacoes', 'error');
        }
    }
}

async function removeGameFromLibrary() {
    if (!window.isAuthenticated) {
        showToast('Faça login para acessar esta pagina', 'error');
        return;
    }
    if (!currentGameId) return;
    if (!confirm('Tem certeza que deseja remover este jogo da biblioteca?')) return;

    try {
        await LibraryAPI.removeGame(currentGameId);
        showToast('Jogo removido', 'success');
        window.location.href = '/';
    } catch (error) {
        if (error.message && error.message.includes('401')) {
            showToast('Sessao expirada. Faça login novamente.', 'error');
        } else {
            showToast('Erro ao remover jogo', 'error');
        }
    }
}

async function loadNotes(gameId) {
    if (!window.isAuthenticated) return;
    try {
        const prog = await ProgressAPI.getProgress(gameId);
        const textarea = document.getElementById('notes-content');
        if (textarea && prog.notes !== undefined) {
            textarea.value = prog.notes;
        }
    } catch (error) {
        console.error('Erro ao carregar anotacoes:', error);
    }
}

async function saveNotes() {
    if (!window.isAuthenticated) {
        showToast('Faça login para acessar esta pagina', 'error');
        return;
    }
    if (!currentGameId) return;
    const content = document.getElementById('notes-content').value;

    try {
        await ProgressAPI.saveNotes(currentGameId, content);
        showToast('Anotacoes salvas', 'success');
    } catch (error) {
        if (error.message && error.message.includes('401')) {
            showToast('Sessao expirada. Faça login novamente.', 'error');
        } else {
            showToast('Erro ao salvar anotacoes', 'error');
        }
    }
}

window.loadGameData = loadGameData;
window.refreshGameInfo = refreshGameInfo;
window.removeGameFromLibrary = removeGameFromLibrary;
window.saveNotes = saveNotes;
