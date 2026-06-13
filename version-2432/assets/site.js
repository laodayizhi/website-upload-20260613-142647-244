(function () {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    var menuButton = document.querySelector("[data-menu-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");

    if (menuButton && mobileNav) {
      menuButton.addEventListener("click", function () {
        mobileNav.classList.toggle("open");
        menuButton.classList.toggle("open");
      });
    }

    var slider = document.querySelector("[data-hero-slider]");
    if (slider) {
      var slides = Array.prototype.slice.call(
        slider.querySelectorAll("[data-hero-slide]"),
      );
      var dots = Array.prototype.slice.call(
        slider.querySelectorAll("[data-hero-dot]"),
      );
      var current = 0;

      function showSlide(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle("active", i === current);
        });
        dots.forEach(function (dot, i) {
          dot.classList.toggle("active", i === current);
        });
      }

      dots.forEach(function (dot, i) {
        dot.addEventListener("click", function () {
          showSlide(i);
        });
      });

      if (slides.length > 1) {
        window.setInterval(function () {
          showSlide(current + 1);
        }, 5200);
      }
    }

    var filterAreas = document.querySelectorAll(".filter-panel");
    filterAreas.forEach(function (panel) {
      var root = panel.parentElement || document;
      var input = panel.querySelector("[data-search-input]");
      var typeFilter = panel.querySelector("[data-type-filter]");
      var yearFilter = panel.querySelector("[data-year-filter]");
      var resetButton = panel.querySelector("[data-filter-reset]");
      var emptyState = panel.querySelector("[data-empty-state]");
      var cards = Array.prototype.slice.call(
        root.querySelectorAll("[data-card]"),
      );

      function valueOf(el) {
        return el ? el.value.trim().toLowerCase() : "";
      }

      function applyFilter() {
        var keyword = valueOf(input);
        var typeValue = valueOf(typeFilter);
        var yearValue = valueOf(yearFilter);
        var visible = 0;

        cards.forEach(function (card) {
          var text = [
            card.getAttribute("data-title"),
            card.getAttribute("data-region"),
            card.getAttribute("data-type"),
            card.getAttribute("data-genre"),
            card.getAttribute("data-year"),
          ]
            .join(" ")
            .toLowerCase();
          var matchesKeyword = !keyword || text.indexOf(keyword) !== -1;
          var matchesType =
            !typeValue ||
            (card.getAttribute("data-type") || "")
              .toLowerCase()
              .indexOf(typeValue) !== -1;
          var matchesYear =
            !yearValue ||
            (card.getAttribute("data-year") || "")
              .toLowerCase()
              .indexOf(yearValue) !== -1;
          var show = matchesKeyword && matchesType && matchesYear;
          card.hidden = !show;
          if (show) {
            visible += 1;
          }
        });

        if (emptyState) {
          emptyState.hidden = visible !== 0;
        }
      }

      [input, typeFilter, yearFilter].forEach(function (el) {
        if (el) {
          el.addEventListener("input", applyFilter);
          el.addEventListener("change", applyFilter);
        }
      });

      if (resetButton) {
        resetButton.addEventListener("click", function () {
          if (input) input.value = "";
          if (typeFilter) typeFilter.value = "";
          if (yearFilter) yearFilter.value = "";
          applyFilter();
        });
      }
    });

    var players = document.querySelectorAll("[data-player]");
    players.forEach(function (box) {
      var video = box.querySelector("video");
      var button = box.querySelector(".player-start");
      var stream = box.getAttribute("data-stream");
      var prepared = false;

      function prepare() {
        if (!video || !stream || prepared) {
          return;
        }
        prepared = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
          return;
        }
        if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true,
          });
          hls.loadSource(stream);
          hls.attachMedia(video);
          return;
        }
        video.src = stream;
      }

      function play() {
        prepare();
        box.classList.add("is-started");
        if (video && video.play) {
          var result = video.play();
          if (result && result.catch) {
            result.catch(function () {});
          }
        }
      }

      prepare();

      if (button) {
        button.addEventListener("click", play);
      }
      if (video) {
        video.addEventListener("click", function () {
          if (video.paused) {
            play();
          }
        });
        video.addEventListener("play", function () {
          box.classList.add("is-started");
        });
      }
    });
  });
})();
