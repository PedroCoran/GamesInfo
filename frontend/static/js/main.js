/** GamesInfo - Controlador Principal
 * Navegacao entre views e inicializacao
 */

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
            const target = document.getElementById('tab-' + tab);
            if (target) target.classList.add('active');
        });
    });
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
    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (match && typeof window.progressUI !== 'undefined') {
        window.progressUI.loadProgress(parseInt(match[1]), weights);
    }
}

async function createBackup() {
    try {
        const response = await fetch('/api/backup', { method: 'POST' });
        const data = await response.json();
        if (response.ok) {
            showToast('Backup criado: ' + data.filename, 'success');
        } else {
            showToast('Erro ao criar backup: ' + (data.error || 'desconhecido'), 'error');
        }
    } catch (error) {
        showToast('Backup nao disponivel nesta versao', 'info');
    }
}

function showAddAchievementForm() {
    const form = document.getElementById('add-achievement-form');
    if (form) form.style.display = 'flex';
}

function hideAddAchievementForm() {
    const form = document.getElementById('add-achievement-form');
    if (form) form.style.display = 'none';
}

async function addAchievement() {
    const nameInput = document.getElementById('new-ach-name');
    const descInput = document.getElementById('new-ach-desc');
    const iconInput = document.getElementById('new-ach-icon');
    if (!nameInput) return;

    const name = nameInput.value.trim();
    const desc = descInput ? descInput.value.trim() : '';
    const icon = iconInput ? iconInput.value.trim() : '';

    // Descobre o gameId da URL ou do contexto global
    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (!match) {
        showToast('Nenhum jogo selecionado', 'error');
        return;
    }
    const gameId = parseInt(match[1]);

    if (!name) {
        showToast('Nome da conquista e obrigatorio', 'error');
        return;
    }

    try {
        await AchievementsAPI.addAchievement(gameId, { name, description: desc, icon_url: icon });
        hideAddAchievementForm();
        if (nameInput) nameInput.value = '';
        if (descInput) descInput.value = '';
        if (iconInput) iconInput.value = '';
        await window.achievementsUI.loadAchievements(gameId);
        await window.progressUI.loadProgress(gameId, weights);
        showToast('Conquista adicionada', 'success');
    } catch (error) {
        showToast('Erro ao adicionar conquista', 'error');
    }
}

function showAddBossForm() {
    const form = document.getElementById('add-boss-form');
    if (form) form.style.display = 'flex';
}

function hideAddBossForm() {
    const form = document.getElementById('add-boss-form');
    if (form) form.style.display = 'none';
}

async function addBoss() {
    const nameInput = document.getElementById('new-boss-name');
    const descInput = document.getElementById('new-boss-desc');
    const imageInput = document.getElementById('new-boss-image');
    const notesInput = document.getElementById('new-boss-notes');
    if (!nameInput) return;

    const name = nameInput.value.trim();
    const desc = descInput ? descInput.value.trim() : '';
    const image = imageInput ? imageInput.value.trim() : '';
    const notes = notesInput ? notesInput.value.trim() : '';

    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (!match) {
        showToast('Nenhum jogo selecionado', 'error');
        return;
    }
    const gameId = parseInt(match[1]);

    if (!name) {
        showToast('Nome do chefe e obrigatorio', 'error');
        return;
    }

    try {
        await BossesAPI.addBoss(gameId, { name, description: desc, image_url: image, notes: notes });
        hideAddBossForm();
        if (nameInput) nameInput.value = '';
        if (descInput) descInput.value = '';
        if (imageInput) imageInput.value = '';
        if (notesInput) notesInput.value = '';
        await window.bossesUI.loadBosses(gameId);
        await window.progressUI.loadProgress(gameId, weights);
        showToast('Chefe adicionado', 'success');
    } catch (error) {
        showToast('Erro ao adicionar chefe', 'error');
    }
}

// Exporta para uso global
window.initTabs = initTabs;
window.saveWeights = saveWeights;
window.createBackup = createBackup;
window.showAddAchievementForm = showAddAchievementForm;
window.hideAddAchievementForm = hideAddAchievementForm;
window.addAchievement = addAchievement;
window.showAddBossForm = showAddBossForm;
window.hideAddBossForm = hideAddBossForm;
window.addBoss = addBoss;