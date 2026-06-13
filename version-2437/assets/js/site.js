(function () {
    var body = document.body;
    var menuButton = document.querySelector('.menu-toggle');

    if (menuButton) {
        menuButton.addEventListener('click', function () {
            var opened = body.classList.toggle('nav-open');
            menuButton.setAttribute('aria-expanded', opened ? 'true' : 'false');
        });
    }

    var carousel = document.querySelector('[data-hero-carousel]');

    if (carousel) {
        var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
        var current = 0;

        function showSlide(index) {
            if (!slides.length) {
                return;
            }

            current = (index + slides.length) % slides.length;

            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('active', slideIndex === current);
            });

            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('active', dotIndex === current);
            });
        }

        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                showSlide(index);
            });
        });

        showSlide(0);
        window.setInterval(function () {
            showSlide(current + 1);
        }, 5200);
    }

    var filterPanel = document.querySelector('[data-filter-panel]');

    if (filterPanel) {
        var cards = Array.prototype.slice.call(document.querySelectorAll('.movie-card'));
        var keyword = filterPanel.querySelector('[data-filter-keyword]');
        var year = filterPanel.querySelector('[data-filter-year]');
        var type = filterPanel.querySelector('[data-filter-type]');
        var chips = Array.prototype.slice.call(filterPanel.querySelectorAll('[data-filter-genre]'));
        var emptyState = document.querySelector('[data-empty-state]');
        var activeGenre = '';

        function normalize(value) {
            return String(value || '').toLowerCase().trim();
        }

        function applyFilters() {
            var q = normalize(keyword && keyword.value);
            var y = normalize(year && year.value);
            var t = normalize(type && type.value);
            var g = normalize(activeGenre);
            var visible = 0;

            cards.forEach(function (card) {
                var text = normalize(card.getAttribute('data-title') + ' ' + card.getAttribute('data-region') + ' ' + card.getAttribute('data-genre') + ' ' + card.getAttribute('data-type'));
                var matchKeyword = !q || text.indexOf(q) !== -1;
                var matchYear = !y || normalize(card.getAttribute('data-year')) === y;
                var matchType = !t || normalize(card.getAttribute('data-type')).indexOf(t) !== -1;
                var matchGenre = !g || normalize(card.getAttribute('data-genre')).indexOf(g) !== -1;
                var show = matchKeyword && matchYear && matchType && matchGenre;

                card.style.display = show ? '' : 'none';
                if (show) {
                    visible += 1;
                }
            });

            if (emptyState) {
                emptyState.classList.toggle('show', visible === 0);
            }
        }

        [keyword, year, type].forEach(function (control) {
            if (control) {
                control.addEventListener('input', applyFilters);
                control.addEventListener('change', applyFilters);
            }
        });

        chips.forEach(function (chip) {
            chip.addEventListener('click', function () {
                chips.forEach(function (item) {
                    item.classList.remove('active');
                });

                if (activeGenre === chip.getAttribute('data-filter-genre')) {
                    activeGenre = '';
                } else {
                    activeGenre = chip.getAttribute('data-filter-genre');
                    chip.classList.add('active');
                }

                applyFilters();
            });
        });

        applyFilters();
    }

    var searchForm = document.querySelector('[data-search-form]');
    var searchInput = document.querySelector('[data-search-input]');
    var searchResults = document.querySelector('[data-search-results]');

    if (searchForm && searchInput && searchResults && window.SEARCH_MOVIES) {
        var params = new URLSearchParams(window.location.search);
        var initialQuery = params.get('q') || '';
        searchInput.value = initialQuery;

        function resultCard(movie) {
            return [
                '<article class="movie-card" data-title="' + escapeHtml(movie.title) + '" data-year="' + escapeHtml(movie.year) + '" data-type="' + escapeHtml(movie.type) + '" data-region="' + escapeHtml(movie.region) + '" data-genre="' + escapeHtml(movie.genre) + '">',
                '<a class="poster-wrap" href="' + escapeHtml(movie.url) + '">',
                '<img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
                '<span class="poster-overlay"><span class="poster-play">▶</span></span>',
                '<span class="poster-badge">' + escapeHtml(movie.year) + '</span>',
                '</a>',
                '<div class="card-body">',
                '<h2 class="card-title"><a href="' + escapeHtml(movie.url) + '">' + escapeHtml(movie.title) + '</a></h2>',
                '<p class="card-desc">' + escapeHtml(movie.intro) + '</p>',
                '<div class="card-meta"><span>' + escapeHtml(movie.type) + '</span><span>' + escapeHtml(movie.region) + '</span></div>',
                '</div>',
                '</article>'
            ].join('');
        }

        function escapeHtml(value) {
            return String(value || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function renderSearch(query) {
            var q = String(query || '').toLowerCase().trim();
            var results = window.SEARCH_MOVIES.filter(function (movie) {
                if (!q) {
                    return movie.featured;
                }

                return [movie.title, movie.region, movie.type, movie.genre, movie.tags, movie.intro].join(' ').toLowerCase().indexOf(q) !== -1;
            }).slice(0, q ? 120 : 36);

            searchResults.innerHTML = results.map(resultCard).join('');

            var empty = document.querySelector('[data-search-empty]');
            if (empty) {
                empty.classList.toggle('show', results.length === 0);
            }
        }

        searchForm.addEventListener('submit', function (event) {
            event.preventDefault();
            var q = searchInput.value.trim();
            var url = q ? 'search.html?q=' + encodeURIComponent(q) : 'search.html';
            window.history.replaceState(null, '', url);
            renderSearch(q);
        });

        searchInput.addEventListener('input', function () {
            renderSearch(searchInput.value);
        });

        renderSearch(initialQuery);
    }
}());
