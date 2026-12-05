/** GamesInfo - UI de Chefes
 */

const bossesUI = {
    container: null,
    currentFilter: 'all',

    init(gameId) {
        this.container = document.getElementById('bosses-list');
        this.gameId = gameId;

        const filters = document.querySelectorAll('#tab-bosses .filter-btn');
        filters.forEach(btn => {
            btn.addEventListener('click', () => {
                filters.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.loadBosses(gameId);
            });
        });
    },

    async loadBosses(gameId) {
        if (!window.isAuthenticated) return;
        if (!this.container) return;
        this.container.innerHTML = '<div style="color:var(--text-muted); padding:20px; text-align:center;">Carregando...</div>';

        try {
            const response = await BossesAPI.getBosses(gameId, this.currentFilter);
            this.render(response);
        } catch (error) {
            console.error('Erro ao carregar chefes:', error);
            if (error.message && error.message.includes('401')) {
                this.container.innerHTML = '<p style="color:var(--danger);">Sessao expirada. Faça login novamente.</p>';
            } else {
                this.container.innerHTML = '<p style="color:var(--danger);">Erro ao carregar chefes</p>';
            }
        }
    },

    render(response) {
        this.container.innerHTML = '';

        const bosses = response.bosses || [];
        if (bosses.length === 0) {
            this.container.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:20px;">Nenhum chefe encontrado.</p>';
            return;
        }

        bosses.forEach(boss => {
            const item = document.createElement('div');
            item.className = 'boss-item ' + (boss.is_defeated ? 'defeated' : 'undefeated');

            const image = boss.image_url || '/static/images/placeholder.svg';
            const defeatedAt = boss.defeated_at ? 'Derrotado em: ' + boss.defeated_at.substring(0, 10) : '';

            item.innerHTML = `
                <input type="checkbox" class="item-checkbox" ${boss.is_defeated ? 'checked' : ''} onchange="bossesUI.toggle(${boss.id}, this.checked)">
                <div class="item-info">
                    <div class="item-name">${escapeHtml(boss.name)}</div>
                    ${boss.description ? '<div class="item-desc">' + escapeHtml(boss.description) + '</div>' : ''}
                    ${defeatedAt ? '<div class="item-notes">' + defeatedAt + '</div>' : ''}
                    ${boss.notes ? '<div class="item-notes">' + escapeHtml(boss.notes) + '</div>' : ''}
                </div>
                <div class="item-actions">
                    <button class="icon-btn" title="Editar" onclick="editBoss(${boss.id})">&#9998;</button>
                    <button class="icon-btn" title="Excluir" onclick="deleteBoss(${boss.id})">&#10007;</button>
                </div>
            `;

            this.container.appendChild(item);
        });
    },

    async toggle(bossId, isDefeated) {
        try {
            await BossesAPI.toggleBoss(bossId, isDefeated);
            await this.loadBosses(this.gameId);
            await window.progressUI.loadProgress(this.gameId);
        } catch (error) {
            showToast('Erro ao atualizar chefe', 'error');
        }
    },
};

window.bossesUI = bossesUI;

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function editBoss(id) {
    const name = prompt('Novo nome do chefe:');
    if (!name) return;
    showToast('Edicao nao implementada nesta versao', 'info');
}

async function deleteBoss(id) {
    if (!confirm('Excluir este chefe?')) return;
    try {
        await BossesAPI.deleteBoss(id);
        await bossesUI.loadBosses(bossesUI.gameId);
        await window.progressUI.loadProgress(bossesUI.gameId);
        showToast('Chefe excluido', 'success');
    } catch (e) {
        showToast('Erro ao excluir chefe', 'error');
    }
}
