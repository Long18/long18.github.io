// Shared player for the archived Unity WebGL games (public/Games/<name>/index.html sets window.GAME first).
// It fits the canvas to the window at the game's own ratio, shows download progress, and, inside the
// project page's player (?embed=1), reports progress to the parent instead of drawing its own loader.
(function () {
  var game = window.GAME;
  var embed = /[?&]embed=1\b/.test(location.search);
  var vi = /[?&]lang=vi\b/.test(location.search) || (!/[?&]lang=/.test(location.search) && /^vi\b/i.test(navigator.language));
  var text = vi
    ? { loading: 'Đang tải', device: 'Đang mở bản đã lưu trên máy', starting: 'Đang khởi động', failed: 'Không tải được game.' }
    : { loading: 'Downloading', device: 'Opening the copy saved on this device', starting: 'Starting', failed: 'The game could not load.' };

  var root = document.documentElement;
  if (embed) root.setAttribute('data-embed', '');
  root.lang = vi ? 'vi' : 'en';
  var canvas = document.getElementById('unity-canvas');
  var load = document.querySelector('.shell__load');
  var count = document.querySelector('.shell__count');
  var bar = document.querySelector('.shell__bar span');
  var label = document.querySelector('.shell__label');
  label.textContent = text.loading;

  function tell(type, value) {
    if (window.parent !== window) window.parent.postMessage({ source: 'long18-game', type: type, value: value }, location.origin);
  }

  function fit() {
    var ratio = game.width / game.height;
    var w = window.innerWidth;
    var h = window.innerHeight;
    if (w / h > ratio) w = h * ratio;
    else h = w / ratio;
    canvas.style.width = Math.floor(w) + 'px';
    canvas.style.height = Math.floor(h) + 'px';
  }
  fit();
  window.addEventListener('resize', fit);
  // The game has focus inside the player, so Esc reaches this page, not the parent's dialog.
  if (embed) {
    window.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') tell('close');
    });
  }

  function progress(value) {
    var pct = Math.round(value * 100);
    count.textContent = pct;
    bar.style.transform = 'scaleX(' + value + ')';
    load.setAttribute('aria-valuenow', String(pct));
    // Unity reports 1 when the download ends; the engine then still starts up.
    if (value >= 1) label.textContent = text.starting;
    tell('progress', value);
  }

  function fail(message) {
    load.setAttribute('data-failed', '');
    label.textContent = text.failed;
    tell('error', String(message));
  }

  var config = {
    dataUrl: game.build + '/' + game.data,
    frameworkUrl: game.build + '/' + game.framework,
    codeUrl: game.build + '/' + game.code,
    streamingAssetsUrl: game.streamingAssets || 'StreamingAssets',
    companyName: game.company,
    productName: game.product,
    productVersion: game.version,
    showBanner: function (message, type) {
      if (type === 'error') fail(message);
      else console.warn(message);
    },
  };
  // Phones: draw at 1x to keep the frame rate (Unity's own template does the same).
  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) config.devicePixelRatio = 1;

  // The download (kept on the device by build-cache.js) fills 90% of the bar; Unity starting up fills the rest.
  var files = [config.dataUrl, config.frameworkUrl, config.codeUrl];
  var network = { urls: files, fromDevice: false, release: function () {} };
  var cached = window.gameBuildCache
    ? window.gameBuildCache(files, function (value) {
        progress(value * 0.9);
      }).catch(function () {
        return network;
      })
    : Promise.resolve(network);

  var script = document.createElement('script');
  script.src = game.build + '/' + game.loader;
  script.onerror = function () {
    fail('loader');
  };
  script.onload = function () {
    cached.then(function (build) {
      if (build.fromDevice) label.textContent = text.device;
      config.dataUrl = build.urls[0];
      config.frameworkUrl = build.urls[1];
      config.codeUrl = build.urls[2];
      window
        .createUnityInstance(canvas, config, function (value) {
          progress(0.9 + value * 0.1);
        })
        .then(function () {
          build.release();
          load.setAttribute('data-done', '');
          canvas.focus();
          tell('ready');
        })
        .catch(fail);
    });
  };
  document.body.appendChild(script);
})();
