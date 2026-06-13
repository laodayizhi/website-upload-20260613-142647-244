(function () {
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function setupMobileMenu() {
    var toggle = $('[data-mobile-toggle]');
    var nav = $('[data-main-nav]');
    var search = $('[data-header-search]');

    if (!toggle || !nav || !search) {
      return;
    }

    toggle.addEventListener('click', function () {
      nav.classList.toggle('is-open');
      search.classList.toggle('is-open');
      document.body.classList.toggle('no-scroll');
    });
  }

  function setupHeaderSearch() {
    $all('[data-search-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = form.querySelector('input[name="q"]');
        var q = input ? input.value.trim() : '';
        if (q) {
          window.location.href = 'search.html?q=' + encodeURIComponent(q);
        }
      });
    });
  }

  function setupHero() {
    var hero = $('[data-hero]');
    if (!hero) {
      return;
    }

    var slides = $all('[data-hero-slide]', hero);
    var dots = $all('[data-hero-dot]', hero);
    var prev = $('[data-hero-prev]', hero);
    var next = $('[data-hero-next]', hero);
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5600);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prev) {
      prev.addEventListener('click', function () {
        show(current - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(current + 1);
        start();
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        show(index);
        start();
      });
    });

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function setupPlayers() {
    $all('[data-video-player]').forEach(function (box) {
      var video = $('video', box);
      var overlay = $('[data-player-overlay]', box);
      var button = $('[data-player-button]', box);

      if (!video) {
        return;
      }

      var src = video.getAttribute('data-src');
      var initialized = false;

      function initVideo() {
        if (initialized || !src) {
          return;
        }
        initialized = true;

        if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hls.loadSource(src);
          hls.attachMedia(video);
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = src;
        } else {
          video.src = src;
        }
      }

      function playVideo() {
        initVideo();
        if (overlay) {
          overlay.classList.add('is-hidden');
        }
        var promise = video.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(function () {
            if (overlay) {
              overlay.classList.remove('is-hidden');
            }
          });
        }
      }

      if (button) {
        button.addEventListener('click', playVideo);
      }

      if (overlay) {
        overlay.addEventListener('click', function (event) {
          if (event.target === overlay) {
            playVideo();
          }
        });
      }

      video.addEventListener('play', function () {
        if (overlay) {
          overlay.classList.add('is-hidden');
        }
      });

      video.addEventListener('pause', function () {
        if (video.currentTime === 0 && overlay) {
          overlay.classList.remove('is-hidden');
        }
      });
    });
  }

  function getQuery(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name) || '';
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderSearchResults() {
    var target = $('[data-search-results]');
    if (!target || !window.MOVIE_DATA) {
      return;
    }

    var input = $('[data-search-input]');
    var summary = $('[data-search-summary]');
    var q = getQuery('q').trim();

    if (input) {
      input.value = q;
    }

    if (!q) {
      target.innerHTML = '<p class="section-subtitle">请输入片名、地区、年份、类型或关键词进行搜索。</p>';
      if (summary) {
        summary.textContent = '输入关键词后即可检索片库。';
      }
      return;
    }

    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    var results = window.MOVIE_DATA.filter(function (movie) {
      var haystack = [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags, movie.oneLine].join(' ').toLowerCase();
      return terms.every(function (term) {
        return haystack.indexOf(term) !== -1;
      });
    }).slice(0, 120);

    if (summary) {
      summary.textContent = '关键词 “' + q + '” 找到 ' + results.length + ' 条结果，最多显示前 120 条。';
    }

    if (!results.length) {
      target.innerHTML = '<p class="section-subtitle">没有找到匹配内容，可以尝试更短的片名、年份或类型关键词。</p>';
      return;
    }

    target.innerHTML = results.map(function (movie) {
      return [
        '<article class="movie-card">',
        '  <a class="poster-link" href="' + escapeHtml(movie.file) + '">',
        '    <img src="' + escapeHtml(movie.image) + '" alt="' + escapeHtml(movie.title) + '封面" loading="lazy">',
        '    <span class="poster-mask"><span>' + escapeHtml(movie.rating) + ' 分</span></span>',
        '  </a>',
        '  <div class="movie-card-body">',
        '    <a class="movie-title" href="' + escapeHtml(movie.file) + '">' + escapeHtml(movie.title) + '</a>',
        '    <p class="movie-desc">' + escapeHtml(movie.oneLine) + '</p>',
        '    <div class="meta-row"><span>' + escapeHtml(movie.year) + '</span><span>' + escapeHtml(movie.region) + '</span></div>',
        '  </div>',
        '</article>'
      ].join('');
    }).join('');
  }

  ready(function () {
    setupMobileMenu();
    setupHeaderSearch();
    setupHero();
    setupPlayers();
    renderSearchResults();
  });
})();
