/** GamesInfo - Busca Inteligente
 * Busca em tempo real com debounce, navegacao por teclado e sugestoes
 * Integra API RAWG (principal), IGDB (secundaria) e TheGamesDB (complementar)
 */

const Search = {
    input: null,
    suggestionsContainer: null,
    loadingContainer: null,
    debounceTimer: null,
    currentIndex: -1,
    items: [],

    init() {
        this.input = document.getElementById('search-input');
        this.suggestionsContainer = document.getElementById('search-suggestions');
        this.loadingContainer = document.getElementById('search-loading');

        if (!this.input) return;

        this.input.addEventListener('input', (e) => {
            clearTimeout(this.debounceTimer);
            const query = e.target.value.trim();

            if (query.length < 2) {
                this.hideSuggestions();
                return;
            }

            this.showLoading();
            this.debounceTimer = setTimeout(() => {
                this.performSearch(query);
            }, 300); // Debounce de 300ms
        });

        this.input.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });

        // Fecha sugestoes ao clicar fora (mas nao ao clicar em uma sugestao)
        document.addEventListener('click', (e) => {
            if (!this.input.contains(e.target) && !this.suggestionsContainer.contains(e.target)) {
                this.hideSuggestions();
            }
        });
    },

    async performSearch(query) {
        try {
            const response = await GamesAPI.search(query);
            this.items = response.results || [];
            this.renderSuggestions(this.items);
            this.hideLoading();
        } catch (error) {
            console.error('Erro na busca:', error);
            this.hideLoading();
            if (error.message && error.message.includes('401')) {
                this.showError('Sessao expirada. Faça login novamente.');
            } else {
                this.showError('Erro ao buscar jogos. Verifique sua conexao.');
            }
        }
    },

    renderSuggestions(items) {
        this.suggestionsContainer.innerHTML = '';
        this.currentIndex = -1;

        if (!items || items.length === 0) {
            this.suggestionsContainer.innerHTML =
                '<div class="suggestion-item" style="cursor:default; color: var(--text-muted);">Nenhum jogo encontrado</div>';
            this.suggestionsContainer.style.display = 'block';
            return;
        }

        items.forEach((game, index) => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.dataset.index = index;

            const cover = game.cover_url || '/static/images/placeholder.svg';
            const meta = [];
            if (game.release_date) meta.push(game.release_date);
            if (game.franchise) meta.push(game.franchise);
            if (game.platforms && game.platforms.length) meta.push(game.platforms.join(', '));

            item.innerHTML =
                '<img src="' + cover + '" class="suggestion-cover" alt="Capa de ' + this.escapeHtml(game.name) + '" onerror="this.src=\'/static/images/placeholder.svg\'">' +
                '<div class="suggestion-info">' +
                '<div class="suggestion-name">' + this.escapeHtml(game.name) + '</div>' +
                '<div class="suggestion-meta">' + meta.join('  |  ') + '</div>' +
                '</div>';

            item.addEventListener('click', () => this.selectGame(game));
            this.suggestionsContainer.appendChild(item);
        });

        this.suggestionsContainer.style.display = 'block';
    },

    selectGame(game) {
        this.input.value = game.name;
        this.hideSuggestions();

        // Redireciona ou adiciona o jogo dependendo da pagina
        const path = window.location.pathname;
        if (path === '/' || path.endsWith('/index.html')) {
            // Na pagina principal, adiciona a biblioteca
            this.addGameToLibrary(game);
        } else {
            // Na pagina do jogo, apenas mostra um toast
            showToast('Jogo selecionado: ' + game.name, 'info');
        }
    },

    async addGameToLibrary(game) {
        try {
            const response = await LibraryAPI.addGame({
                external_id: game.id,
                name: game.name,
                slug: game.slug,
                source: game.source || 'local',
                cover_url: game.cover_url,
                release_date: game.release_date,
                developer: game.developer,
                publisher: game.publisher,
                genre: game.genre,
                platforms: game.platforms || [],
                franchise: game.franchise,
                official_site: game.official_site || '',
                trailer_url: game.trailer_url || '',
            });

            if (response.game_id) {
                // Busca informacoes detalhadas
                await GamesAPI.fetchGameInfo(response.game_id, game.id, game.source || 'local');
                // Notificacao de sucesso "Jogo registrado!" com texto amarelo, top-right, 3s, animacao suave
                showToastRegistered(game.name);
                // Recarrega biblioteca se estiver na view correta
                if (typeof loadLibrary === 'function') {
                    loadLibrary();
                }
            }
        } catch (error) {
            if (error.message && error.message.includes('ja esta na biblioteca')) {
                showToast('Este jogo ja esta na sua biblioteca', 'warning');
            } else {
                showToast('Erro ao adicionar jogo', 'error');
            }
        }
    },

    handleKeyboard(e) {
        if (this.items.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            this.currentIndex = Math.min(this.currentIndex + 1, this.items.length - 1);
            this.updateSelection();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            this.currentIndex = Math.max(this.currentIndex - 1, -1);
            this.updateSelection();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (this.currentIndex >= 0) {
                this.selectGame(this.items[this.currentIndex]);
            }
        } else if (e.key === 'Escape') {
            this.hideSuggestions();
        }
    },

    updateSelection() {
        const items = this.suggestionsContainer.querySelectorAll('.suggestion-item');
        items.forEach((item, index) => {
            if (index === this.currentIndex) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    },

    showLoading() {
        if (this.loadingContainer) this.loadingContainer.style.display = 'block';
    },

    hideLoading() {
        if (this.loadingContainer) this.loadingContainer.style.display = 'none';
    },

    showError(message) {
        this.suggestionsContainer.innerHTML =
            '<div class="suggestion-item" style="cursor:default; color: var(--danger);">' +
            this.escapeHtml(message) +
            '</div>';
        this.suggestionsContainer.style.display = 'block';
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
};

// Notificacao de jogo registrado: texto amarelo, top-right da pagina Adicionar Jogos, 3 segundos, animacao suave
function showToastRegistered(gameName) {
    const container = document.getElementById('toast-container') || createToastContainerRegistered();
    const toast = document.createElement('div');
    toast.className = 'toast toast-registered';
    toast.textContent = 'Jogo registrado!';
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function createToastContainerRegistered() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container toast-container-top';
    document.body.appendChild(container);
    return container;
}

// Inicializa quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    Search.init();
});
