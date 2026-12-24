(function () {
  if (window.__pdf_running) return;
  window.__pdf_running = true;

  var toast = null;

  function createToast(title, subtitle, accentColor) {
    var el = document.createElement('div');
    el.style.cssText =
      'position:fixed;bottom:20px;right:20px;z-index:999999;background:#1e293b;color:#fff;padding:14px 20px;border-radius:8px;box-shadow:0 10px 15px -3px rgba(0,0,0,0.3);font-family:sans-serif;font-size:14px;border-left:5px solid ' +
      accentColor +
      ';';

    var strong = document.createElement('strong');
    strong.textContent = title;

    var br = document.createElement('br');

    var span = document.createElement('span');
    span.style.cssText = 'font-size:12px;color:#cbd5e1;';
    span.textContent = subtitle;

    el.appendChild(strong);
    el.appendChild(br);
    el.appendChild(span);
    return el;
  }

  function updateToast(el, title, subtitle, accentColor) {
    el.style.borderLeftColor = accentColor;
    var strong = el.querySelector('strong');
    var span = el.querySelector('span');
    if (strong) strong.textContent = title;
    if (span) span.textContent = subtitle;
  }

  function removeToast() {
    if (toast && toast.parentNode) {
      toast.remove();
    }
    toast = null;
  }

  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var failTimer = null;

      function cleanup() {
        document.removeEventListener('securitypolicyviolation', onViolation);
        if (failTimer !== null) {
          clearTimeout(failTimer);
          failTimer = null;
        }
      }

      function succeed() {
        if (settled) return;
        settled = true;
        cleanup();
        resolve();
      }

      function fail(err) {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      }

      function onViolation(e) {
        if (e.blockedURI && url.startsWith(e.blockedURI)) {
          fail(new Error('CSP_BLOCKED'));
        }
      }

      document.addEventListener('securitypolicyviolation', onViolation);

      try {
        var script = document.createElement('script');
        script.src = url;
        script.onload = succeed;
        script.onerror = function () {
          // Let a queued securitypolicyviolation event reject as CSP_BLOCKED first
          failTimer = setTimeout(function () {
            fail(new Error('LOAD_FAILED'));
          }, 50);
        };
        document.head.appendChild(script);
      } catch (_err) {
        // Synchronous throw (e.g., Trusted Types blocking script.src assignment)
        fail(new Error('CSP_BLOCKED'));
      }
    });
  }

  (async function () {
    try {
      toast = createToast(
        'Generating PDF...',
        'Rendering page locally in browser.',
        '#3b82f6'
      );
      document.body.appendChild(toast);

      await Promise.all([
        window.modernScreenshot
          ? Promise.resolve()
          : loadScript('https://cdn.jsdelivr.net/npm/modern-screenshot@4.6.0/dist/index.js'),
        window.jspdf
          ? Promise.resolve()
          : loadScript('https://cdn.jsdelivr.net/npm/jspdf/dist/jspdf.umd.min.js'),
      ]);

      var canvas = await window.modernScreenshot.domToCanvas(document.body, {
        scale: 2,
        backgroundColor: '#ffffff',
        filter: function (node) {
          return node !== toast;
        },
      });

      var pdf = new window.jspdf.jsPDF({
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      });

      var margin = 10;
      var pageWidth = 190;
      var pageHeight = 277;
      var pagePx = Math.floor((pageHeight / pageWidth) * canvas.width);

      for (var y = 0; y < canvas.height; y += pagePx) {
        var sliceHeight = Math.min(pagePx, canvas.height - y);
        var sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = sliceHeight;
        sliceCanvas
          .getContext('2d')
          .drawImage(canvas, 0, y, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

        if (y > 0) pdf.addPage();
        pdf.addImage(
          sliceCanvas.toDataURL('image/jpeg', 0.98),
          'JPEG',
          margin,
          margin,
          pageWidth,
          (sliceHeight / canvas.width) * pageWidth
        );
      }

      var filename = (document.title.replace(/[^a-zA-Z0-9_-]/g, '_') || 'document') + '.pdf';
      pdf.save(filename);

      updateToast(
        toast,
        'PDF Export Complete!',
        'File saved to your default Downloads folder.',
        '#10b981'
      );

      setTimeout(function () {
        removeToast();
        window.__pdf_running = false;
      }, 5000);
    } catch (err) {
      removeToast();
      window.__pdf_running = false;

      if (err && err.message === 'CSP_BLOCKED') {
        if (
          confirm(
            "Instant PDF is blocked by this site's security policy (CSP).\n\nOpen the browser's native Print \u2192 Save as PDF dialog instead?"
          )
        ) {
          window.print();
        }
      } else {
        alert(
          'Instant PDF failed to load the required libraries' +
            (err && err.message && err.message !== 'LOAD_FAILED'
              ? ': ' + err.message
              : '. Please check your connection and try again.')
        );
      }
    }
  })();
})();
