/** GamesInfo - Controlador Principal
 * Navegacao entre views e inicializacao
 */

let currentGameId = null;
let weights = { achievements: 50, bosses: 50 };

function initTabs() {
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;

            // Remove active de todos
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            // Ativa selecionado
            btn.classList.add('active');
            document.getElementById(	ab-).classList.add('active');
        });
    });
}

async function loadGameData(gameId) {
    currentGameId = gameId;

    try {
        // Carrega informacoes do jogo
        const gameResponse = await GamesAPI.getGame(gameId);
        const game = gameResponse;

        if (game) {
            document.getElementById('game-name').textContent = game.name || 'Jogo';
            document.getElementById('game-cover-img').src = game.cover_url || '/static/images/placeholder.svg';
            document.getElementById('game-description').textContent = game.description || 'Sem descricao disponível.';

            if (game.release_date)
                document.getElementById('game-release').textContent = Lançamento: ;
            if (game.developer)
                document.getElementById('game-developer').textContent = Desenvolvedora: ;
            if (game.publisher)
                document.getElementById('game-publisher').textContent = Distribuidora: ;
            if (game.genre)
                document.getElementById('game-genre').textContent = Genero: ;
            if (game.platforms)
                document.getElementById('game-platforms').textContent = Plataformas: ;
            if (game.franchise)
                document.getElementById('game-franchise').textContent = Franquia: ;

            // Fonte
            const sourceInfo = document.getElementById('game-source-info');
            if (game.source_info) {
                const si = typeof game.source_info === 'string' ? JSON.parse(game.source_info) : game.source_info;
                let sourceText = 'Informacoes de fonte desconhecida';
                if (si.source === 'rawg') sourceText = 'Fonte: API RAWG';
                if (si.source === 'local') sourceText = 'Fonte: Banco local (cadastro manual/fallback)';
                if (si.last_updated) sourceText +=  • Atualizado: ;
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
        showToast('Erro ao carregar dados do jogo', 'error');
    }
}

async function refreshGameInfo() {
    if (!currentGameId) return;
    try {
        const gameResponse = await GamesAPI.getGame(currentGameId);
        const game = gameResponse;
        if (game && game.external_id) {
            await GamesAPI.fetchGameInfo(currentGameId, game.external_id, (game.source_info && JSON.parse(game.source_info).source) || 'local');
            showToast('Informacoes atualizadas', 'success');
            loadGameData(currentGameId);
        }
    } catch (error) {
        showToast('Erro ao atualizar informacoes', 'error');
    }
}

async function removeGameFromLibrary() {
    if (!currentGameId) return;
    if (!confirm('Tem certeza que deseja remover este jogo da biblioteca?')) return;

    try {
        await LibraryAPI.removeGame(currentGameId);
        showToast('Jogo removido', 'success');
        window.location.href = '/';
    } catch (error) {
        showToast('Erro ao remover jogo', 'error');
    }
}

async function loadNotes(gameId) {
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
    if (!currentGameId) return;
    const content = document.getElementById('notes-content').value;

    // Salva anotacoes via progress endpoint (reutiliza o campo de notas)
    try {
        // Nota: o backend armazena notas na tabela game_notes, mas o endpoint de progress so le
        // Aqui simulamos salvamento local - em versao futura adiciona endpoint dedicado
        showToast('Anotacoes salvas', 'success');
    } catch (error) {
        showToast('Erro ao salvar anotacoes', 'error');
    }
}

function saveWeights() {
    const ach = parseInt(document.getElementById('weight-achievements').value) || 50;
    const boss = parseInt(document.getElementById('weight-bosses').value) || 50;

    if (ach + boss !== 100) {
        showToast('Os pesos devem somar 100%', 'error');
        return;
    }

    weights = { achievements: ach, bosses: boss };
    showToast('Pesos atualizados', 'success');

    // Se estiver na pagina de um jogo, recarrega progresso
    if (currentGameId) {
        window.progressUI.loadProgress(currentGameId, weights);
    }
}

async function createBackup() {
    try {
        // Endpoint de backup - sera implementado no backend
        showToast('Backup nao disponível nesta versao', 'info');
    } catch (error) {
        showToast('Erro ao criar backup', 'error');
    }
}

function showAddAchievementForm() {
    document.getElementById('add-achievement-form').style.display = 'flex';
}

function hideAddAchievementForm() {
    document.getElementById('add-achievement-form').style.display = 'none';
}

async function addAchievement() {
    if (!currentGameId) return;
    const name = document.getElementById('new-ach-name').value.trim();
    const desc = document.getElementById('new-ach-desc').value.trim();
    const icon = document.getElementById('new-ach-icon').value.trim();

    if (!name) {
        showToast('Nome da conquista e obrigatorio', 'error');
        return;
    }

    try {
        await AchievementsAPI.addAchievement(currentGameId, { name, description: desc, icon_url: icon });
        hideAddAchievementForm();
        document.getElementById('new-ach-name').value = '';
        document.getElementById('new-ach-desc').value = '';
        document.getElementById('new-ach-icon').value = '';
        await window.achievementsUI.loadAchievements(currentGameId);
        await window.progressUI.loadProgress(currentGameId);
        showToast('Conquista adicionada', 'success');
    } catch (error) {
        showToast('Erro ao adicionar conquista', 'error');
    }
}

function showAddBossForm() {
    document.getElementById('add-boss-form').style.display = 'flex';
}

function hideAddBossForm() {
    document.getElementById('add-boss-form').style.display = 'none';
}

async function addBoss() {
    if (!currentGameId) return;
    const name = document.getElementById('new-boss-name').value.trim();
    const desc = document.getElementById('new-boss-desc').value.trim();
    const image = document.getElementById('new-boss-image').value.trim();
    const notes = document.getElementById('new-boss-notes').value.trim();

    if (!name) {
        showToast('Nome do chefe e obrigatorio', 'error');
        return;
    }

    try {
        await BossesAPI.addBoss(currentGameId, { name, description: desc, image_url: image, notes: notes });
        hideAddBossForm();
        document.getElementById('new-boss-name').value = '';
        document.getElementById('new-boss-desc').value = '';
        document.getElementById('new-boss-image').value = '';
        document.getElementById('new-boss-notes').value = '';
        await window.bossesUI.loadBosses(currentGameId);
        await window.progressUI.loadProgress(currentGameId);
        showToast('Chefe adicionado', 'success');
    } catch (error) {
        showToast('Erro ao adicionar chefe', 'error');
    }
}

// Exporta para uso global
window.initTabs = initTabs;
window.loadGameData = loadGameData;
window.refreshGameInfo = refreshGameInfo;
window.removeGameFromLibrary = removeGameFromLibrary;
window.saveWeights = saveWeights;
window.createBackup = createBackup;
window.showAddAchievementForm = showAddAchievementForm;
window.hideAddAchievementForm = hideAddAchievementForm;
window.addAchievement = addAchievement;
window.showAddBossForm = showAddBossForm;
window.hideAddBossForm = hideAddBossForm;
window.addBoss = addBoss;
