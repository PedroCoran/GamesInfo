/** GamesInfo - Controlador Principal
 * Navegacao entre views, autenticacao, nome do usuario, tema e inicializacao
 */

let weights = { achievements: 50, bosses: 50 };
let isAuthenticated = false;
let currentUser = null;

// ===== NAVEGACAO ENTRE VIEWS =====
function initNav() {
    const buttons = document.querySelectorAll('.nav-item');
    const searchContainer = document.getElementById('search-container');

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

            // Mostra/oculta barra de pesquisa somente na aba Adicionar Jogos
            if (searchContainer) {
                if (view === 'add-game') {
                    searchContainer.style.display = 'block';
                } else {
                    searchContainer.style.display = 'none';
                }
            }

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

// Alternar menu de autenticacao
function toggleAuthMenu() {
    const menu = document.getElementById('auth-menu');
    if (menu) {
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }
}

// Fechar menu ao clicar fora
document.addEventListener('click', (e) => {
    const menu = document.getElementById('auth-menu');
    const btn = document.getElementById('user-menu-btn');
    if (menu && btn && !menu.contains(e.target) && !btn.contains(e.target)) {
        menu.style.display = 'none';
    }
});

// Abrir modal de autenticacao
function showAuthModal(tab = 'login') {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.style.display = 'flex';
        switchAuthTabModal(tab);
    }
}

// Fechar modal de autenticacao
function hideAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Inicializacao da pagina principal
function initMain() {
    initNav();

    // Verifica se o usuario esta autenticado
    checkAuth();

    // Se nao autenticado, mostra a pagina Menu
    if (!isAuthenticated) {
        document.getElementById('view-menu').classList.add('active');
    } else {
        document.getElementById('view-library').classList.add('active');
        if (typeof loadLibrary === 'function') {
            loadLibrary();
        }
    }
}

// Verificar autenticacao
async function checkAuth() {
    try {
        const response = await UserAPI.me();
        if (response.authenticated) {
            isAuthenticated = true;
            currentUser = response;
            // Identificacao: "Olá, [Nome do usuario]" ou "Olá, Visitante"
            const displayName = response.user_name || response.username || 'Visitante';
            updateUserDisplay(displayName);
            // Aplica o tema salvo do usuario
            if (response.theme) {
                setTheme(response.theme, false);
            }
        } else {
            isAuthenticated = false;
            currentUser = null;
            document.getElementById('user-label').textContent = 'Olá, Visitante';
        }
    } catch (error) {
        console.error('Erro ao verificar autenticacao:', error);
        isAuthenticated = false;
        currentUser = null;
        document.getElementById('user-label').textContent = 'Olá, Visitante';
    }
}

// Atualizar exibicao do usuario (canto superior direito)
function updateUserDisplay(name) {
    const label = document.getElementById('user-label');
    if (label) label.textContent = name ? 'Olá, ' + name : 'Olá, Visitante';
    const input = document.getElementById('user-name');
    if (input) input.value = name || '';
}

// Funcoes de autenticacao - LOGIN via modal
async function doLoginFromModal() {
    const username = document.getElementById('modal-login-username').value.trim();
    const password = document.getElementById('modal-login-password').value;

    if (!username || !password) {
        showLoginErrorFromModal('Nome de usuario e senha sao obrigatorios');
        return;
    }

    try {
        const response = await UserAPI.login({ username, password });
        isAuthenticated = true;
        currentUser = response;
        updateUserDisplay(response.username);
        document.getElementById('auth-modal').style.display = 'none';
        document.getElementById('view-menu').classList.remove('active');
        document.getElementById('view-library').classList.add('active');
        await loadLibrary();
        showToast('Login realizado com sucesso', 'success');
    } catch (error) {
        showLoginErrorFromModal(error.message || 'Erro ao fazer login');
    }
}

// Funcoes de autenticacao - LOGIN (compatibilidade com possiveis IDs antigos na pagina)
async function doLogin() {
    const usernameEl = document.getElementById('login-username');
    const passwordEl = document.getElementById('login-password');
    const username = usernameEl ? usernameEl.value.trim() : '';
    const password = passwordEl ? passwordEl.value : '';

    if (!username || !password) {
        showLoginError('Nome de usuario e senha sao obrigatorios');
        return;
    }

    try {
        const response = await UserAPI.login({ username, password });
        isAuthenticated = true;
        currentUser = response;
        updateUserDisplay(response.username);
        document.getElementById('auth-modal').style.display = 'none';
        document.getElementById('view-menu').classList.remove('active');
        document.getElementById('view-library').classList.add('active');
        await loadLibrary();
        showToast('Login realizado com sucesso', 'success');
    } catch (error) {
        showLoginError(error.message || 'Erro ao fazer login');
    }
}

// Cadastro via modal
async function doRegisterFromModal() {
    const username = document.getElementById('modal-reg-username').value.trim();
    const password = document.getElementById('modal-reg-password').value;
    const confirm = document.getElementById('modal-reg-password-confirm').value;

    if (!username || username.length < 3) {
        showLoginErrorFromModal('Nome de usuario deve ter pelo menos 3 caracteres');
        return;
    }
    if (!password || password.length < 6) {
        showLoginErrorFromModal('Senha deve ter pelo menos 6 caracteres');
        return;
    }
    if (password !== confirm) {
        showLoginErrorFromModal('As senhas nao coincidem');
        return;
    }

    try {
        await UserAPI.register({ username, password });
        showToast('Conta criada com sucesso! Faça login.', 'success');
        switchAuthTabModal('login');
    } catch (error) {
        showLoginErrorFromModal(error.message || 'Erro ao criar conta');
    }
}

// Cadastro (compatibilidade com possiveis IDs antigos na pagina)
async function doRegister() {
    const usernameEl = document.getElementById('reg-username');
    const passwordEl = document.getElementById('reg-password');
    const confirmEl = document.getElementById('reg-password-confirm');
    const username = usernameEl ? usernameEl.value.trim() : '';
    const password = passwordEl ? passwordEl.value : '';
    const confirm = confirmEl ? confirmEl.value : '';

    if (!username || username.length < 3) {
        showLoginError('Nome de usuario deve ter pelo menos 3 caracteres');
        return;
    }
    if (!password || password.length < 6) {
        showLoginError('Senha deve ter pelo menos 6 caracteres');
        return;
    }
    if (password !== confirm) {
        showLoginError('As senhas nao coincidem');
        return;
    }

    try {
        await UserAPI.register({ username, password });
        showToast('Conta criada com sucesso! Faça login.', 'success');
        switchAuthTab('login');
    } catch (error) {
        showLoginError(error.message || 'Erro ao criar conta');
    }
}

async function logout() {
    try {
        await UserAPI.logout();
    } catch (error) {
        console.error('Erro no logout:', error);
    }
    isAuthenticated = false;
    currentUser = null;
    sessionStorage.removeItem('gamesinfo-theme');
    document.getElementById('view-library').classList.remove('active');
    document.getElementById('view-settings').classList.remove('active');
    document.getElementById('view-menu').classList.add('active');
    document.getElementById('auth-menu').style.display = 'none';
    document.getElementById('user-label').textContent = 'Olá, Visitante';
    showToast('Logout realizado', 'info');
}

// Alternar abas de autenticacao (modal)
function switchAuthTabModal(tab) {
    document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.style.display = 'none');

    document.querySelector('.auth-tab[data-tab="' + tab + '"]')?.classList.add('active');
    if (tab === 'login') {
        document.getElementById('auth-modal-login').style.display = 'block';
        document.getElementById('auth-modal-register').style.display = 'none';
    } else {
        document.getElementById('auth-modal-register').style.display = 'block';
        document.getElementById('auth-modal-login').style.display = 'none';
    }
    document.getElementById('auth-modal-error').style.display = 'none';
}

// Nome do Usuario
async function checkUserName() {
    try {
        const response = await UserAPI.me();
        if (response.user_name) {
            updateUserDisplay(response.user_name);
        }
    } catch (error) {
        // Ignorar - o checkAuth ja lida com isso
    }
}

async function saveUserNameFromSettings() {
    const input = document.getElementById('user-name-settings');
    if (!input) return;

    const name = input.value.trim();

    if (!name) {
        showToast('Nome é obrigatório', 'error');
        return;
    }

    if (name.length > 50) {
        showToast('Nome muito longo (maximo 50 caracteres)', 'error');
        return;
    }

    try {
        await UserAPI.saveSettings({ userName: name });
        updateUserDisplay(name);
        showToast('Nome salvo com sucesso', 'success');
    } catch (error) {
        console.error('Erro ao salvar nome:', error);
        showToast('Erro ao salvar nome: ' + (error.message || 'Erro desconhecido'), 'error');
    }
}

// Tema (cor principal)
function loadTheme() {
    try {
        const saved = sessionStorage.getItem('gamesinfo-theme');
        if (saved) {
            setTheme(saved, false);
        }
    } catch (error) {
        // sessionStorage pode não estar disponível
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
            sessionStorage.setItem('gamesinfo-theme', theme);
        } catch (error) {
            // Ignora se sessionStorage não estiver disponível
        }
        // Se o usuario estiver autenticado, salva no banco
        if (isAuthenticated && currentUser) {
            UserAPI.saveSettings({ theme: theme }).catch(() => {});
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
        const saved = sessionStorage.getItem('gamesinfo-theme');
        if (saved) {
            updateThemeVisual(saved);
            const hint = document.getElementById('theme-current');
            const themeNames = { black: 'Preto', white: 'Branco', brown: 'Marrom' };
            if (hint) hint.textContent = themeNames[saved] || saved;
        }
    } catch (e) {}

    // Carrega o nome do usuario se autenticado
    const input = document.getElementById('user-name-settings');
    if (input && currentUser) {
        input.value = currentUser.user_name || currentUser.username || '';
    }
}

// Trigger import file selector
function triggerImport() {
    document.getElementById('import-file').click();
}
async function exportData() {
    if (!isAuthenticated) {
        showToast('Faça login para exportar seus dados', 'error');
        return;
    }

    try {
        const response = await LibraryAPI.getLibrary();
        const games = response.games || [];

        const exportData = {
            exportedAt: new Date().toISOString(),
            user: currentUser ? { username: currentUser.username, userName: currentUser.user_name } : null,
            games: games,
            version: '1.0'
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'gamesinfo_backup.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('Dados exportados com sucesso (' + games.length + ' jogos)', 'success');
    } catch (error) {
        console.error('Erro ao exportar:', error);
        showToast('Erro ao exportar dados: ' + (error.message || 'Erro desconhecido'), 'error');
    }
}

// Importar dados de arquivo JSON
function importData(fileInput) {
    const file = fileInput.files[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
        showToast('Selecione um arquivo JSON valido', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const data = JSON.parse(e.target.result);

            // Validar estrutura basica
            if (!data || !data.games || !Array.isArray(data.games)) {
                showToast('Arquivo JSON invalido: nao contem lista de jogos', 'error');
                return;
            }

            const games = data.games;
            let imported = 0;
            let skipped = 0;
            const errors = [];

            for (const game of games) {
                try {
                    // Verifica se o jogo ja existe (pelo external_id)
                    // Tenta adicionar; se der 409, e duplicato
                    await LibraryAPI.addGame({
                        external_id: game.external_id || game.id || '',
                        name: game.name || 'Jogo sem nome',
                        slug: game.slug || game.name || '',
                        source: game.source || 'imported',
                        cover_url: game.cover_url || '/static/images/placeholder.svg',
                        release_date: game.release_date,
                        developer: game.developer,
                        publisher: game.publisher,
                        genre: game.genre,
                        platforms: game.platforms || [],
                        franchise: game.franchise,
                        official_site: game.official_site || '',
                        trailer_url: game.trailer_url || '',
                    });
                    imported++;
                } catch (err) {
                    if (err.message && err.message.includes('409')) {
                        skipped++;
                    } else {
                        errors.push(game.name || 'Jogo desconhecido');
                    }
                }
            }

            let msg = 'Importacao concluida: ' + imported + ' jogo(s) adicionado(s)';
            if (skipped > 0) msg += ', ' + skipped + ' duplicado(s) ignorado(s)';
            if (errors.length > 0) msg += '. Erros em: ' + errors.join(', ');
            showToast(msg, imported > 0 ? 'success' : 'info');

            // Recarrega biblioteca
            if (typeof loadLibrary === 'function') {
                await loadLibrary();
            }
        } catch (parseError) {
            showToast('Arquivo JSON invalido ou corrompido', 'error');
        }
    };
    reader.onerror = () => {
        showToast('Erro ao ler o arquivo', 'error');
    };
    reader.readAsText(file);

    // Limpa o input para permitir reimportar o mesmo arquivo
    fileInput.value = '';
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
window.saveUserName = saveUserName;
window.saveUserNameFromSettings = saveUserNameFromSettings;
window.checkUserName = checkUserName;
window.loadTheme = loadTheme;
window.exportData = exportData;
window.importData = importData;
window.loadSettingsUI = loadSettingsUI;
window.showAddAchievementForm = showAddAchievementForm;
window.hideAddAchievementForm = hideAddAchievementForm;
window.addAchievement = addAchievement;
window.showAddBossForm = showAddBossForm;
window.hideAddBossForm = hideAddBossForm;
window.addBoss = addBoss;
window.doLogin = doLogin;
window.doLoginFromModal = doLoginFromModal;
window.doRegister = doRegister;
window.doRegisterFromModal = doRegisterFromModal;
window.logout = logout;
window.switchAuthTabModal = switchAuthTabModal;
window.toggleAuthMenu = toggleAuthMenu;
window.showAuthModal = showAuthModal;
window.hideAuthModal = hideAuthModal;
window.isAuthenticated = isAuthenticated;
