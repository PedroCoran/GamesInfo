/** GamesInfo - UI de Conquistas
 */

const achievementsUI = {
    container: null,
    currentFilter: 'all',

    init(gameId) {
        this.container = document.getElementById('achievements-list');
        this.gameId = gameId;

        const filters = document.querySelectorAll('#tab-achievements .filter-btn');
        filters.forEach(btn => {
            btn.addEventListener('click', () => {
                filters.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.loadAchievements(gameId);
            });
        });
    },

    async loadAchievements(gameId) {
        if (!window.isAuthenticated) return;
        if (!this.container) return;
        this.container.innerHTML = '<div style="color:var(--text-muted); padding:20px; text-align:center;">Carregando...</div>';

        try {
            const response = await AchievementsAPI.getAchievements(gameId, this.currentFilter);
            this.render(response);
        } catch (error) {
            console.error('Erro ao carregar conquistas:', error);
            if (error.message && error.message.includes('401')) {
                this.container.innerHTML = '<p style="color:var(--danger);">Sessao expirada. Faça login novamente.</p>';
            } else {
                this.container.innerHTML = '<p style="color:var(--danger);">Erro ao carregar conquistas</p>';
            }
        }
    },

    render(response) {
        this.container.innerHTML = '';

        const achievements = response.achievements || [];
        if (achievements.length === 0) {
            this.container.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:20px;">Nenhuma conquista encontrada.</p>';
            return;
        }

        achievements.forEach(ach => {
            const item = document.createElement('div');
            item.className = 'achievement-item ' + (ach.is_completed ? 'completed' : 'pending');

            const icon = ach.icon_url || '/static/images/placeholder.svg';
            const completedAt = ach.completed_at ? 'Concluido em: ' + ach.completed_at.substring(0, 10) : '';

            item.innerHTML = `
                <input type="checkbox" class="item-checkbox" ${ach.is_completed ? 'checked' : ''} onchange="achievementsUI.toggle(${ach.id}, this.checked)">
                <div class="item-info">
                    <div class="item-name">${escapeHtml(ach.name)}</div>
                    ${ach.description ? '<div class="item-desc">' + escapeHtml(ach.description) + '</div>' : ''}
                    ${completedAt ? '<div class="item-notes">' + completedAt + '</div>' : ''}
                </div>
                <div class="item-actions">
                    <button class="icon-btn" title="Editar" onclick="editAchievement(${ach.id})">&#9998;</button>
                    <button class="icon-btn" title="Excluir" onclick="deleteAchievement(${ach.id})">&#10007;</button>
                </div>
            `;

            this.container.appendChild(item);
        });
    },

    async toggle(achievementId, isCompleted) {
        try {
            await AchievementsAPI.toggleAchievement(achievementId, isCompleted);
            await this.loadAchievements(this.gameId);
            await window.progressUI.loadProgress(this.gameId);
        } catch (error) {
            showToast('Erro ao atualizar conquista', 'error');
        }
    },
};

window.achievementsUI = achievementsUI;

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function editAchievement(id) {
    const name = prompt('Novo nome da conquista:');
    if (!name) return;
    try {
        await AchievementsAPI.toggleAchievement(id, true); // placeholder
        showToast('Edicao nao implementada nesta versao', 'info');
    } catch (e) {
        showToast('Erro', 'error');
    }
}

async function deleteAchievement(id) {
    if (!confirm('Excluir esta conquista?')) return;
    try {
        await AchievementsAPI.deleteAchievement(id);
        await achievementsUI.loadAchievements(achievementsUI.gameId);
        await window.progressUI.loadProgress(achievementsUI.gameId);
        showToast('Conquista excluida', 'success');
    } catch (e) {
        showToast('Erro ao excluir conquista', 'error');
    }
}
