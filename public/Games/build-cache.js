// Keeps a game's build files in the browser's Cache Storage, so a second visit does not download them again.
// Storage sends `no-cache` and hides ETag from scripts (CORS), so Unity's own cache cannot revalidate; instead a
// HEAD request compares Last-Modified (a CORS-safelisted header) and only a changed file is fetched again.
// window.gameBuildCache(urls, onProgress) resolves to { urls, fromDevice, release }: blob URLs in the same order
// (or the network URLs when Cache Storage is unavailable), whether nothing was downloaded, and a release() for the blobs.
(function () {
  var CACHE = 'long18-games';

  function stamp(response) {
    return response.headers.get('last-modified') || '';
  }

  // Reads a response body while counting bytes; resolves to a Blob.
  function readCounting(response, onBytes) {
    var type = response.headers.get('content-type') || 'application/octet-stream';
    if (!response.body || !response.body.getReader) {
      return response.blob().then(function (blob) {
        onBytes(blob.size);
        return blob;
      });
    }
    var reader = response.body.getReader();
    var chunks = [];
    function pump() {
      return reader.read().then(function (step) {
        if (step.done) return new Blob(chunks, { type: type });
        chunks.push(step.value);
        onBytes(step.value.byteLength);
        return pump();
      });
    }
    return pump();
  }

  // The stored copy when Storage still has the same file; null when it must be fetched.
  function storedCopy(cache, url) {
    return cache.match(url).then(function (hit) {
      if (!hit) return null;
      return fetch(url, { method: 'HEAD', cache: 'no-store' }).then(
        function (head) {
          return head.ok && stamp(head) && stamp(head) !== stamp(hit) ? null : hit;
        },
        function () {
          return hit; // offline: play what is stored
        },
      );
    });
  }

  window.gameBuildCache = function (urls, onProgress) {
    if (!('caches' in window) || !window.Blob || !window.URL) {
      return Promise.resolve({ urls: urls, fromDevice: false, release: function () {} });
    }
    var loaded = urls.map(function () {
      return 0;
    });
    var total = urls.map(function () {
      return 0;
    });
    var downloaded = false;
    function report() {
      var sum = total.reduce(function (a, b) {
        return a + b;
      }, 0);
      var got = loaded.reduce(function (a, b) {
        return a + b;
      }, 0);
      if (sum > 0) onProgress(Math.min(1, got / sum));
    }
    return caches.open(CACHE).then(function (cache) {
      return Promise.all(
        urls.map(function (url, i) {
          return storedCopy(cache, url).then(function (hit) {
            if (hit) {
              return hit.blob().then(function (blob) {
                total[i] = loaded[i] = blob.size;
                report();
                return blob;
              });
            }
            downloaded = true;
            return fetch(url, { cache: 'no-store' }).then(function (response) {
              if (!response.ok) throw new Error(response.status + ' ' + url);
              total[i] = Number(response.headers.get('content-length')) || 0;
              var headers = new Headers({ 'content-type': response.headers.get('content-type') || '' });
              if (stamp(response)) headers.set('last-modified', stamp(response));
              return readCounting(response, function (bytes) {
                loaded[i] += bytes;
                if (loaded[i] > total[i]) total[i] = loaded[i];
                report();
              }).then(function (blob) {
                // A full disk or a private window refuses the write; the game still plays.
                return cache.put(url, new Response(blob, { headers: headers })).then(
                  function () {
                    return blob;
                  },
                  function () {
                    return blob;
                  },
                );
              });
            });
          });
        }),
      ).then(function (blobs) {
        var local = blobs.map(function (blob) {
          return URL.createObjectURL(blob);
        });
        return {
          urls: local,
          fromDevice: !downloaded,
          release: function () {
            local.forEach(URL.revokeObjectURL);
          },
        };
      });
    });
  };
})();
