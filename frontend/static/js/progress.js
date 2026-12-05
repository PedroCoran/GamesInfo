/** GamesInfo - UI de Progresso
 */

const progressUI = {
    async loadProgress(gameId, weights = null) {
        if (!window.isAuthenticated) return;
        try {
            const response = await ProgressAPI.getProgress(gameId, weights || {});

            // Atualiza porcentagem geral
            const pctEl = document.getElementById('progress-percent');
            const barEl = document.getElementById('progress-bar');
            const textEl = document.getElementById('progress-text');

            if (response.has_progress) {
                const pct = response.overall_percentage !== null ? response.overall_percentage : 0;
                if (pctEl) pctEl.textContent = pct + '%';
                if (barEl) barEl.style.width = pct + '%';
                if (textEl) textEl.textContent = 'Faltam ' + Math.round(100 - pct) + '% para completar os objetivos cadastrados.';
            } else {
                if (pctEl) pctEl.textContent = '--%';
                if (barEl) barEl.style.width = '0%';
                if (textEl) textEl.textContent = 'Sem progresso registrado';
            }

            // Estatisticas de conquistas
            const achPct = document.getElementById('stat-ach-pct');
            const achDetail = document.getElementById('stat-ach-detail');
            const ach = response.achievements;
            if (achPct) achPct.textContent = ach.percentage !== null ? ach.percentage + '%' : '--';
            if (achDetail) achDetail.textContent = ach.completed + '/' + ach.total;

            // Estatisticas de chefes
            const bossPct = document.getElementById('stat-boss-pct');
            const bossDetail = document.getElementById('stat-boss-detail');
            const boss = response.bosses;
            if (bossPct) bossPct.textContent = boss.percentage !== null ? boss.percentage + '%' : '--';
            if (bossDetail) bossDetail.textContent = boss.defeated + '/' + boss.total;

            // Atualiza mini-barra na biblioteca (se existir)
            updateLibraryProgress(gameId, response.overall_percentage);

        } catch (error) {
            console.error('Erro ao carregar progresso:', error);
        }
    },
};

window.progressUI = progressUI;

function updateLibraryProgress(gameId, pct) {
    // Atualiza barra de progresso no card da biblioteca se estiver na pagina principal
    // Implementacao simples - apenas para consistencia visual
}
