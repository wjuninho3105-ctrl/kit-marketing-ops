/**
 * Toast — feedback não bloqueante de ações (sucesso, erro, aviso, info).
 * Uso: Toast.success('Cliente salvo com sucesso'); Toast.error('Falha ao publicar', 'Detalhe...');
 *      Toast.show({ type, title, message, duration })
 */
(function (root, $) {
  var STYLE = {
    success: { icon: 'bi-check-circle-fill', fg: 'text-emerald-600', bg: 'bg-emerald-50' },
    error: { icon: 'bi-x-circle-fill', fg: 'text-red-600', bg: 'bg-red-50' },
    warning: { icon: 'bi-exclamation-triangle-fill', fg: 'text-amber-600', bg: 'bg-amber-50' },
    info: { icon: 'bi-info-circle-fill', fg: 'text-blue-600', bg: 'bg-blue-50' },
  };

  var $root;
  function ensureDom() {
    if ($root && $root.length) return;
    $root = $('<div id="toast-root"></div>');
    $('body').append($root);
  }

  function show(opts) {
    opts = opts || {};
    ensureDom();
    var s = STYLE[opts.type] || STYLE.info;
    var duration = opts.duration || 4200;

    var $item = $(
      '<div class="toast-item">' +
        '<div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ' + s.bg + ' ' + s.fg + '">' +
          '<i class="bi ' + s.icon + '"></i>' +
        '</div>' +
        '<div class="min-w-0 flex-1">' +
          '<p class="toast-title text-sm font-semibold text-slate-900"></p>' +
          '<p class="toast-message text-xs text-slate-500 mt-0.5 leading-relaxed"></p>' +
        '</div>' +
        '<button type="button" class="toast-close text-slate-300 hover:text-slate-500 transition-colors flex-shrink-0">' +
          '<i class="bi bi-x-lg text-xs"></i>' +
        '</button>' +
      '</div>'
    );
    $item.find('.toast-title').text(opts.title || '');
    var $msg = $item.find('.toast-message');
    if (opts.message) $msg.text(opts.message); else $msg.remove();

    function dismiss() {
      $item.addClass('is-leaving');
      setTimeout(function () { $item.remove(); }, 180);
    }
    $item.find('.toast-close').on('click', dismiss);
    $root.append($item);
    setTimeout(dismiss, duration);
  }

  root.Toast = {
    show: show,
    success: function (title, message) { show({ type: 'success', title: title, message: message }); },
    error: function (title, message) { show({ type: 'error', title: title, message: message }); },
    warning: function (title, message) { show({ type: 'warning', title: title, message: message }); },
    info: function (title, message) { show({ type: 'info', title: title, message: message }); },
  };
})(window, jQuery);
