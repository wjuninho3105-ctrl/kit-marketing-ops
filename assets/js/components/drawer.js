/**
 * Drawer — painel lateral para CRUD e drilldown.
 * Uso: Drawer.open({ title, subtitle, width: 'sm'|'md'|'lg'|'xl'|'80', body, footer, onClose })
 *      Drawer.close()
 * Apenas um drawer fica aberto por vez (o anterior é substituído).
 */
(function (root, $) {
  var WIDTH_CLASS = {
    sm: 'drawer-w-sm',
    md: 'drawer-w-md',
    lg: 'drawer-w-lg',
    xl: 'drawer-w-xl',
    80: 'drawer-w-80',
  };

  var $rootEl, $backdrop, $panel, $header, $body, $footer;
  var currentOnClose = null;
  var isOpen = false;

  function ensureDom() {
    if ($rootEl && $rootEl.length) return;

    $rootEl = $(
      '<div id="drawer-root">' +
        '<div class="drawer-backdrop"></div>' +
        '<div class="drawer-panel drawer-w-md">' +
          '<div class="drawer-header px-6 py-5 flex items-start justify-between gap-4">' +
            '<div class="min-w-0">' +
              '<h2 class="drawer-title text-lg font-semibold text-slate-900 truncate"></h2>' +
              '<p class="drawer-subtitle text-sm text-slate-500 mt-0.5"></p>' +
            '</div>' +
            '<button type="button" class="drawer-close flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-ring">' +
              '<i class="bi bi-x-lg"></i>' +
            '</button>' +
          '</div>' +
          '<div class="drawer-body px-6 py-5"></div>' +
          '<div class="drawer-footer px-6 py-4 hidden"></div>' +
        '</div>' +
      '</div>'
    );
    $('body').append($rootEl);

    $backdrop = $rootEl.find('.drawer-backdrop');
    $panel = $rootEl.find('.drawer-panel');
    $header = $rootEl.find('.drawer-header');
    $body = $rootEl.find('.drawer-body');
    $footer = $rootEl.find('.drawer-footer');

    $backdrop.on('click', function () { close(); });
    $rootEl.find('.drawer-close').on('click', function () { close(); });

    $(document).on('keydown.drawer', function (e) {
      if (e.key === 'Escape' && isOpen) close();
    });
  }

  function open(opts) {
    opts = opts || {};
    ensureDom();

    Object.keys(WIDTH_CLASS).forEach(function (k) { $panel.removeClass(WIDTH_CLASS[k]); });
    $panel.addClass(WIDTH_CLASS[opts.width] || WIDTH_CLASS.md);

    $panel.find('.drawer-title').text(opts.title || '');
    var $subtitle = $panel.find('.drawer-subtitle');
    if (opts.subtitle) { $subtitle.text(opts.subtitle).removeClass('hidden'); }
    else { $subtitle.addClass('hidden').text(''); }

    $body.empty();
    if (opts.body) $body.append(opts.body);
    $body.scrollTop(0);

    if (opts.footer) {
      $footer.empty().append(opts.footer).removeClass('hidden');
    } else {
      $footer.empty().addClass('hidden');
    }

    currentOnClose = typeof opts.onClose === 'function' ? opts.onClose : null;

    $rootEl.css('display', 'block');
    // força reflow antes de animar
    requestAnimationFrame(function () {
      $backdrop.addClass('is-open');
      $panel.addClass('is-open');
    });
    isOpen = true;
    $('body').addClass('overflow-hidden');
  }

  function close() {
    if (!isOpen) return;
    $backdrop.removeClass('is-open');
    $panel.removeClass('is-open');
    isOpen = false;
    $('body').removeClass('overflow-hidden');
    setTimeout(function () {
      if (!isOpen) $rootEl.css('display', 'none');
    }, 280);
    if (currentOnClose) { currentOnClose(); currentOnClose = null; }
  }

  root.Drawer = { open: open, close: close, isOpen: function () { return isOpen; } };
})(window, jQuery);
