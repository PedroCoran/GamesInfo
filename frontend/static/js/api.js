/** GamesInfo - Camada de API
 * Comunicacao entre front-end e back-end
 */

const API_BASE = '';

async function apiRequest(endpoint, options = {}) {
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    };

    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }

    try {
        const response = await fetch(API_BASE + endpoint, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Erro na requisicao');
        }

        return data;
    } catch (error) {
        console.error('Erro na API:', error);
        throw error;
    }
}

// Jogos
const GamesAPI = {
    search: (query, limit = 10) =>
        apiRequest('/api/search?q=' + encodeURIComponent(query) + '&limit=' + limit),

    getGame: (gameId) =>
        apiRequest('/api/games/' + gameId),

    fetchGameInfo: (gameId, externalId, source = 'local') =>
        apiRequest('/api/games/' + gameId + '/info', {
            method: 'POST',
            body: { external_id: externalId, source },
        }),
};

// Biblioteca
const LibraryAPI = {
    getLibrary: () =>
        apiRequest('/api/library'),

    addGame: (gameData) =>
        apiRequest('/api/library', {
            method: 'POST',
            body: gameData,
        }),

    removeGame: (gameId) =>
        apiRequest('/api/library/' + gameId, {
            method: 'DELETE',
        }),
};

// Conquistas
const AchievementsAPI = {
    getAchievements: (gameId, filter = 'all') =>
        apiRequest('/api/games/' + gameId + '/achievements?filter=' + filter),

    addAchievement: (gameId, data) =>
        apiRequest('/api/games/' + gameId + '/achievements', {
            method: 'POST',
            body: data,
        }),

    toggleAchievement: (achievementId, isCompleted) =>
        apiRequest('/api/achievements/' + achievementId, {
            method: 'PUT',
            body: { is_completed: isCompleted ? 1 : 0 },
        }),

    deleteAchievement: (achievementId) =>
        apiRequest('/api/achievements/' + achievementId, {
            method: 'DELETE',
        }),
};

// Chefes
const BossesAPI = {
    getBosses: (gameId, filter = 'all') =>
        apiRequest('/api/games/' + gameId + '/bosses?filter=' + filter),

    addBoss: (gameId, data) =>
        apiRequest('/api/games/' + gameId + '/bosses', {
            method: 'POST',
            body: data,
        }),

    toggleBoss: (bossId, isDefeated) =>
        apiRequest('/api/bosses/' + bossId, {
            method: 'PUT',
            body: { is_defeated: isDefeated ? 1 : 0 },
        }),

    deleteBoss: (bossId) =>
        apiRequest('/api/bosses/' + bossId, {
            method: 'DELETE',
        }),
};

// Progresso
const ProgressAPI = {
    getProgress: (gameId, weights = {}) => {
        const params = new URLSearchParams();
        if (weights.achievements !== undefined)
            params.append('achievement_weight', weights.achievements);
        if (weights.bosses !== undefined)
            params.append('boss_weight', weights.bosses);
        return apiRequest('/api/games/' + gameId + '/progress?' + params.toString());
    },

    saveNotes: (gameId, content) =>
        apiRequest('/api/games/' + gameId + '/notes', {
            method: 'POST',
            body: { content },
        }),
};

// Backup
const BackupAPI = {
    create: () =>
        apiRequest('/api/backup', {
            method: 'POST',
        }),
};

// Notificacoes
let toastTimer = null;
function showToast(message, type = 'info') {
    const container = document.getElementById('toast') || createToastContainer();
    container.textContent = message;
    container.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => container.classList.remove('show'), 2400);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast';
    container.className = 'toast';
    document.body.appendChild(container);
    return container;
}