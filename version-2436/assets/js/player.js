(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function loadLibrary(callback) {
    if (window.Hls) {
      callback();
      return;
    }
    var existing = document.querySelector("script[data-hls-library]");
    if (existing) {
      existing.addEventListener("load", callback, { once: true });
      return;
    }
    var script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js";
    script.async = true;
    script.setAttribute("data-hls-library", "true");
    script.addEventListener("load", callback, { once: true });
    document.head.appendChild(script);
  }

  function initFrame(frame) {
    var video = frame.querySelector("video");
    var button = frame.querySelector("[data-play-button]");
    var cover = frame.querySelector("[data-player-cover]");
    var stream = frame.getAttribute("data-stream");
    var attached = false;
    if (!video || !stream) {
      return;
    }

    function playVideo() {
      var request = video.play();
      if (request && typeof request.catch === "function") {
        request.catch(function () {});
      }
    }

    function attachWithLibrary() {
      if (window.Hls && window.Hls.isSupported()) {
        if (!video.hlsController) {
          var hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
          hls.loadSource(stream);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            playVideo();
          });
          hls.on(window.Hls.Events.ERROR, function (event, data) {
            if (!data || !data.fatal) {
              return;
            }
            if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
              hls.startLoad();
            } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
              hls.recoverMediaError();
            } else {
              hls.destroy();
              video.hlsController = null;
            }
          });
          video.hlsController = hls;
        } else {
          playVideo();
        }
      }
    }

    function start() {
      frame.classList.add("is-playing");
      if (attached) {
        playVideo();
        return;
      }
      attached = true;
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = stream;
        playVideo();
      } else {
        loadLibrary(attachWithLibrary);
      }
    }

    if (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        start();
      });
    }

    if (cover) {
      cover.addEventListener("click", function () {
        start();
      });
    }

    video.addEventListener("click", function () {
      if (video.paused) {
        start();
      } else {
        video.pause();
      }
    });
  }

  ready(function () {
    Array.prototype.slice.call(document.querySelectorAll("[data-player-frame]")).forEach(initFrame);
  });
})();
