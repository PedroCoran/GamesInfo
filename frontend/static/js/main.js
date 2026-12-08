/** GamesInfo - Controlador Principal
 * Navegacao entre views, tema e inicializacao (sem sistema de contas)
 */

let weights = { achievements: 50, bosses: 50 };

// ===== NAVEGACAO ENTRE VIEWS =====
function initNav() {
    const buttons = document.querySelectorAll('.nav-item');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;

            // Remove active de todos
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

            // Ativa selecionado
            btn.classList.add('active');
            const target = document.getElementById('view-' + view);
            if (target) target.classList.add('active');

            // Carrega dados se for a biblioteca
            if (view === 'library' && typeof loadLibrary === 'function') {
                loadLibrary();
            }

            // Carrega configuracoes se for a aba de configuracoes
            if (view === 'settings') {
                if (typeof loadSettingsUI === 'function') {
                    loadSettingsUI();
                }
            }
        });
    });
}

// Inicializacao da pagina principal (sem autenticacao)
function initMain() {
    initNav();

    // Sem sistema de contas - mostra a pagina Menu por padrao
    document.getElementById('view-menu').classList.add('active');
}

// Atualizar exibicao do usuario (removido - sem sistema de contas)
function updateUserDisplay(name) {
    // Nao ha mais identificacao de usuario
}

// Tema (cor principal) - funciona sem autenticacao via localStorage
function loadTheme() {
    try {
        const saved = localStorage.getItem('gamesinfo-theme');
        if (saved) {
            setTheme(saved, false);
        }
    } catch (error) {
        // localStorage pode nao estar disponível
    }
}

function setTheme(theme, save = true) {
    const html = document.documentElement;
    const radios = document.querySelectorAll('input[name="theme"]');

    html.setAttribute('data-theme', theme);

    // Marca o radio selecionado
    radios.forEach(radio => {
        radio.checked = radio.value === theme;
    });

    // Atualiza o indicador visual dos temas selecionados
    updateThemeVisual(theme);

    // Atualiza o texto do hint
    const hint = document.getElementById('theme-current');
    const themeNames = { black: 'Preto', white: 'Branco', brown: 'Marrom' };
    if (hint) hint.textContent = themeNames[theme] || theme;

    if (save) {
        try {
            localStorage.setItem('gamesinfo-theme', theme);
        } catch (error) {
            // Ignora se localStorage nao estiver disponível
        }
    }
}

function updateThemeVisual(theme) {
    // Remove selected de todas as opcoes
    document.querySelectorAll('.theme-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    // Adiciona selected na opcao correta
    const selected = document.getElementById('theme-option-' + theme);
    if (selected) {
        selected.classList.add('selected');
    }
    // Atualiza os checks
    ['black', 'white', 'brown'].forEach(t => {
        const check = document.getElementById('theme-check-' + t);
        if (check) {
            check.style.opacity = (t === theme) ? '1' : '0';
        }
    });
}

function selectTheme(theme) {
    setTheme(theme, true);
    showToast('Tema alterado para ' + { black: 'Preto', white: 'Branco', brown: 'Marrom' }[theme], 'success');
}

// Carrega a UI de configuracoes
function loadSettingsUI() {
    // Carrega o tema atual
    try {
        const saved = localStorage.getItem('gamesinfo-theme');
        if (saved) {
            updateThemeVisual(saved);
            const hint = document.getElementById('theme-current');
            const themeNames = { black: 'Preto', white: 'Branco', brown: 'Marrom' };
            if (hint) hint.textContent = themeNames[saved] || saved;
        }
    } catch (e) {}
}

// Pesos de Progresso
function saveWeights() {
    const ach = parseInt(document.getElementById('weight-achievements').value) || 50;
    const boss = parseInt(document.getElementById('weight-bosses').value) || 50;

    if (ach + boss !== 100) {
        showToast('Os pesos devem somar 100%', 'error');
        return;
    }

    weights = { achievements: ach, bosses: boss };
    showToast('Pesos atualizados', 'success');

    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (match && typeof window.progressUI !== 'undefined') {
        window.progressUI.loadProgress(parseInt(match[1]), weights);
    }
}

async function createBackup() {
    try {
        const response = await BackupAPI.create();
        if (response.message) {
            showToast('Backup criado: ' + response.filename, 'success');
        } else {
            showToast('Erro ao criar backup: ' + (response.error || 'desconhecido'), 'error');
        }
    } catch (error) {
        showToast('Backup não disponível nesta versao', 'info');
    }
}

// Funcoes globais para conquistas e chefes (chamadas pelo HTML)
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

    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (!match) {
        showToast('Nenhum jogo selecionado', 'error');
        return;
    }
    const gameId = parseInt(match[1]);

    if (!name) {
        showToast('Nome da conquista é obrigatorio', 'error');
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
        showToast('Nome do chefe é obrigatorio', 'error');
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
window.initMain = initMain;
window.setTheme = setTheme;
window.selectTheme = selectTheme;
window.saveWeights = saveWeights;
window.createBackup = createBackup;
window.loadTheme = loadTheme;
window.loadSettingsUI = loadSettingsUI;
window.showAddAchievementForm = showAddAchievementForm;
window.hideAddAchievementForm = hideAddAchievementForm;
window.addAchievement = addAchievement;
window.showAddBossForm = showAddBossForm;
window.hideAddBossForm = hideAddBossForm;
window.addBoss = addBoss;
window.updateUserDisplay = updateUserDisplay;
