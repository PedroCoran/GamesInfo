/** GamesInfo - Busca Inteligente Global
 * Busca em tempo real com debounce
 * Integra API Wikidata (principal), IGDB (secundaria) e Steam (complementar)
 */

const Search = {
    input: null,
    suggestionsContainer: null,
    debounceTimer: null,
    abortController: null,

    init() {
        this.input = document.getElementById('search-input');
        this.suggestionsContainer = document.getElementById('search-suggestions');

        if (!this.input) return;

        this.input.addEventListener('input', (e) => {
            clearTimeout(this.debounceTimer);
            const query = e.target.value.trim();

            if (query.length < 2) {
                this.hideSuggestions();
                return;
            }

            if (this.abortController) {
                this.abortController.abort();
            }
            this.abortController = new AbortController();

            this.showLoading();
            this.debounceTimer = setTimeout(() => {
                this.performSearch(query);
            }, 300); // Debounce de 300ms
        });

        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideSuggestions();
                this.input.value = '';
            }
        });

        // Fecha sugestoes ao clicar fora
        document.addEventListener('click', (e) => {
            if (!this.input.contains(e.target) && !this.suggestionsContainer.contains(e.target)) {
                this.hideSuggestions();
            }
        });
    },

    async performSearch(query) {
        try {
            const response = await GamesAPI.search(query);
            const items = response.results || [];
            this.renderSuggestions(items);
            this.hideLoading();
        } catch (error) {
            console.error('Erro na busca:', error);
            this.hideLoading();
            if (error.name === 'AbortError') {
                return; // Requisicao cancelada, nao mostra erro
            }
        }
    },

    renderSuggestions(items) {
        this.suggestionsContainer.innerHTML = '';

        if (!items || items.length === 0) {
            this.suggestionsContainer.innerHTML =
                '<div class="suggestion-item" style="cursor:default; color: var(--muted); padding: 10px 14px;">Nenhum jogo encontrado</div>';
            this.suggestionsContainer.style.display = 'block';
            return;
        }

        items.forEach((game) => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            const cover = game.cover_url || '/static/images/placeholder.svg';
            const meta = [];
            if (game.release_date) meta.push(game.release_date);
            if (game.platforms && game.platforms.length) meta.push(game.platforms.join(', '));
            item.innerHTML =
                '<img src="' + cover + '" class="suggestion-cover" alt="Capa de ' + escapeHtml(game.name) + '" onerror="this.src=\'/static/images/placeholder.svg\'">' +
                '<div class="suggestion-info">' +
                '<div class="suggestion-name">' + escapeHtml(game.name) + '</div>' +
                '<div class="suggestion-meta">' + meta.join('  |  ') + '</div>' +
                '</div>';
            item.addEventListener('click', () => {
                this.input.value = game.name;
                this.hideSuggestions();
                addGameToLibraryFromHeader(game);
            });
            this.suggestionsContainer.appendChild(item);
        });

        this.suggestionsContainer.style.display = 'block';
    },

    selectGame(game) {
        this.input.value = game.name;
        this.hideSuggestions();
    },

    showLoading() {
        // O loading estara no input ou podemos adicionar um indicador
    },

    hideLoading() {
    },

    hideSuggestions() {
        this.suggestionsContainer.style.display = 'none';
    },
};

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Funcao global para adicionar jogo do cabeçalho
window.addGameToLibraryFromHeader = async function(game) {
    try {
        const response = await LibraryAPI.addGame({
            external_id: game.id,
            name: game.name,
            slug: game.slug,
            source: game.source || 'global',
            cover_url: game.cover_url,
            release_date: game.release_date,
            developer: game.developer,
            publisher: game.publisher,
            genre: game.genre,
            platforms: game.platforms || [],
            franchise: game.franchise,
            official_site: game.official_site || '',
            trailer_url: game.trailer_url || '',
            description: game.description || '',
            source_info: game.source_info || {},
        });
        if (response.game_id) {
            showToast(game.name + ' adicionado à biblioteca!', 'success');
            // Recarrega biblioteca se estiver na view correta
            if (typeof loadLibrary === 'function') {
                loadLibrary();
            }
            if (typeof renderHome === 'function') {
                renderHome();
            }
        }
    } catch (error) {
        if (error.message && error.message.includes('ja esta na biblioteca')) {
            showToast('Este jogo já está na sua biblioteca', 'warning');
        } else {
            showToast('Erro ao adicionar jogo', 'error');
        }
    }
};

// Inicializa quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    Search.init();
});