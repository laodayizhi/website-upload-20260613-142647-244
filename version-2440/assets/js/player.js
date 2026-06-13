import { H as Hls } from './hls-vendor.js';

function setupPlayer(player) {
  var video = player.querySelector('video');
  var cover = player.querySelector('.player-cover');
  var stream = player.getAttribute('data-stream');
  var hls = null;
  var ready = false;

  function loadStream(shouldPlay) {
    if (!video || !stream) {
      return;
    }

    if (ready) {
      if (shouldPlay) {
        video.play().catch(function () {});
      }
      return;
    }

    ready = true;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = stream;
      if (shouldPlay) {
        video.play().catch(function () {});
      }
      return;
    }

    if (Hls && Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(stream);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, function () {
        if (shouldPlay) {
          video.play().catch(function () {});
        }
      });
      return;
    }

    video.src = stream;
    if (shouldPlay) {
      video.play().catch(function () {});
    }
  }

  function start() {
    if (cover) {
      cover.hidden = true;
    }
    player.classList.add('is-playing');
    loadStream(true);
  }

  if (cover) {
    cover.addEventListener('click', start);
  }

  if (video) {
    video.addEventListener('click', function () {
      if (!ready) {
        start();
      }
    });

    video.addEventListener('play', function () {
      player.classList.add('is-playing');
    });

    video.addEventListener('pause', function () {
      player.classList.remove('is-playing');
    });
  }

  window.addEventListener('pagehide', function () {
    if (hls) {
      hls.destroy();
      hls = null;
    }
  });
}

document.querySelectorAll('.js-player').forEach(setupPlayer);
