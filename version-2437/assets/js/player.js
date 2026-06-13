(function () {
    function initPlayer(videoId, streamUrl) {
        var video = document.getElementById(videoId);

        if (!video || !streamUrl) {
            return;
        }

        var shell = video.closest('.video-shell');
        var overlay = shell ? shell.querySelector('.play-overlay') : null;
        var attached = false;

        function attachStream() {
            if (attached) {
                return;
            }

            attached = true;

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = streamUrl;
            } else if (window.Hls && window.Hls.isSupported()) {
                var hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 60
                });

                hls.loadSource(streamUrl);
                hls.attachMedia(video);
                video._hlsPlayer = hls;
            } else {
                video.src = streamUrl;
            }
        }

        function playVideo() {
            attachStream();

            if (shell) {
                shell.classList.add('is-playing');
            }

            var promise = video.play();

            if (promise && typeof promise.catch === 'function') {
                promise.catch(function () {
                    if (shell) {
                        shell.classList.remove('is-playing');
                    }
                });
            }
        }

        if (overlay) {
            overlay.addEventListener('click', playVideo);
        }

        video.addEventListener('click', function () {
            if (video.paused) {
                playVideo();
            }
        });

        video.addEventListener('play', function () {
            if (shell) {
                shell.classList.add('is-playing');
            }
        });

        video.addEventListener('pause', function () {
            if (shell && video.currentTime === 0) {
                shell.classList.remove('is-playing');
            }
        });

        attachStream();
    }

    window.initPlayer = initPlayer;
}());
