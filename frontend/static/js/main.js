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
        });
    });
}

// Alternar menu de autenticacao (dropdown)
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

    // Se nao autenticado, mostra menu inicial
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
            updateUserDisplay(response.username || response.userName);
        } else {
            isAuthenticated = false;
            currentUser = null;
            document.getElementById('user-label').textContent = 'Visitante';
        }
    } catch (error) {
        console.error('Erro ao verificar autenticacao:', error);
        isAuthenticated = false;
        currentUser = null;
        document.getElementById('user-label').textContent = 'Visitante';
    }
}

// Atualizar exibicao do usuario
function updateUserDisplay(name) {
    const label = document.getElementById('user-label');
    if (label) label.textContent = name ? 'Olá, ' + name : 'Visitante';
    const input = document.getElementById('user-name');
    if (input) input.value = name || '';
}

// Funcoes de autenticacao
async function doLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
        showLoginError('Nome de usuário e senha são obrigatórios');
        return;
    }

    try {
        const response = await UserAPI.login({ username, password });
        isAuthenticated = true;
        currentUser = response;
        updateUserDisplay(response.username);
        document.getElementById('view-auth').style.display = 'none';
        document.getElementById('view-library').classList.add('active');
        document.getElementById('auth-menu').style.display = 'none';
        await loadLibrary();
        showToast('Login realizado com sucesso', 'success');
    } catch (error) {
        showLoginError(error.message || 'Erro ao fazer login');
    }
}

async function doLoginFromModal() {
    const username = document.getElementById('modal-login-username').value.trim();
    const password = document.getElementById('modal-login-password').value;

    if (!username || !password) {
        showLoginErrorFromModal('Nome de usuário e senha são obrigatórios');
        return;
    }

    try {
        const response = await UserAPI.login({ username, password });
        isAuthenticated = true;
        currentUser = response;
        updateUserDisplay(response.username);
        document.getElementById('view-auth').style.display = 'none';
        document.getElementById('view-library').classList.add('active');
        document.getElementById('auth-modal').style.display = 'none';
        await loadLibrary();
        showToast('Login realizado com sucesso', 'success');
    } catch (error) {
        showLoginErrorFromModal(error.message || 'Erro ao fazer login');
    }
}

async function doRegister() {
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-password-confirm').value;

    if (!username || username.length < 3) {
        showLoginError('Nome de usuário deve ter pelo menos 3 caracteres');
        return;
    }
    if (!password || password.length < 6) {
        showLoginError('Senha deve ter pelo menos 6 caracteres');
        return;
    }
    if (password !== confirm) {
        showLoginError('As senhas não coincidem');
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

async function doRegisterFromModal() {
    const username = document.getElementById('modal-reg-username').value.trim();
    const password = document.getElementById('modal-reg-password').value;
    const confirm = document.getElementById('modal-reg-password-confirm').value;

    if (!username || username.length < 3) {
        showLoginErrorFromModal('Nome de usuário deve ter pelo menos 3 caracteres');
        return;
    }
    if (!password || password.length < 6) {
        showLoginErrorFromModal('Senha deve ter pelo menos 6 caracteres');
        return;
    }
    if (password !== confirm) {
        showLoginErrorFromModal('As senhas não coincidem');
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
    document.getElementById('view-auth').style.display = 'block';
    document.getElementById('auth-menu').style.display = 'none';
    document.getElementById('user-label').textContent = 'Visitante';
    showToast('Logout realizado', 'info');
}

// Alternar abas de autenticacao (pagina principal)
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.style.display = 'none');

    document.querySelector('.auth-tab[data-tab="' + tab + '"]')?.classList.add('active');
    if (tab === 'login') {
        document.getElementById('auth-login').style.display = 'block';
        document.getElementById('auth-register').style.display = 'none';
    } else {
        document.getElementById('auth-register').style.display = 'block';
        document.getElementById('auth-login').style.display = 'none';
    }
    document.getElementById('auth-error').style.display = 'none';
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

function showLoginError(msg) {
    const el = document.getElementById('auth-error');
    if (el) {
        el.textContent = msg;
        el.style.display = 'block';
    }
}

function showLoginErrorFromModal(msg) {
    const el = document.getElementById('auth-modal-error');
    if (el) {
        el.textContent = msg;
        el.style.display = 'block';
    }
}

// Nome do Usuario
async function checkUserName() {
    try {
        const response = await UserAPI.me();
        if (response.userName) {
            updateUserDisplay(response.userName);
        }
    } catch (error) {
        // Ignorar - o checkAuth ja lida com isso
    }
}

async function saveUserName() {
    const input = document.getElementById('user-name');
    if (!input) return;

    const name = input.value.trim();

    if (!name) {
        showToast('Nome é obrigatório', 'error');
        return;
    }

    if (name.length > 50) {
        showToast('Nome muito longo (máximo 50 caracteres)', 'error');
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

    if (save) {
        try {
            sessionStorage.setItem('gamesinfo-theme', theme);
        } catch (error) {
            // Ignora se sessionStorage não estiver disponível
        }
    }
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

    // Se estiver na pagina de um jogo, recarrega progresso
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
        showToast('Backup não disponível nesta versão', 'info');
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
        showToast('Nome da conquista é obrigatório', 'error');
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
        showToast('Nome do chefe é obrigatório', 'error');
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
window.saveWeights = saveWeights;
window.createBackup = createBackup;
window.saveUserName = saveUserName;
window.checkUserName = checkUserName;
window.loadTheme = loadTheme;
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
window.switchAuthTab = switchAuthTab;
window.switchAuthTabModal = switchAuthTabModal;
window.toggleAuthMenu = toggleAuthMenu;
window.showAuthModal = showAuthModal;
window.hideAuthModal = hideAuthModal;
window.isAuthenticated = isAuthenticated;
