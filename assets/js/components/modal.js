/**
 * Modal — confirmações e alertas customizados.
 * Substitui completamente alert()/confirm()/prompt() nativos do navegador.
 * Uso: Modal.confirm({ title, message, variant, confirmText, cancelText, onConfirm })
 *      Modal.alert({ title, message, variant, okText })
 */
(function (root, $) {
  var ICON = {
    default: { icon: 'bi-question-circle', bg: 'bg-brand-100', fg: 'text-brand-600' },
    danger: { icon: 'bi-exclamation-triangle', bg: 'bg-red-100', fg: 'text-red-600' },
    success: { icon: 'bi-check-circle', bg: 'bg-emerald-100', fg: 'text-emerald-600' },
    warning: { icon: 'bi-exclamation-circle', bg: 'bg-amber-100', fg: 'text-amber-600' },
    info: { icon: 'bi-info-circle', bg: 'bg-blue-100', fg: 'text-blue-600' },
  };

  var $rootEl, $backdrop, $card;
  var isOpen = false;

  function ensureDom() {
    if ($rootEl && $rootEl.length) return;
    $rootEl = $(
      '<div id="modal-root">' +
        '<div class="modal-backdrop"></div>' +
        '<div class="modal-card p-6">' +
          '<div class="flex items-start gap-4">' +
            '<div class="modal-icon w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 text-xl"></div>' +
            '<div class="min-w-0 pt-1">' +
              '<h3 class="modal-title text-base font-semibold text-slate-900"></h3>' +
              '<p class="modal-message text-sm text-slate-500 mt-1.5 leading-relaxed"></p>' +
            '</div>' +
          '</div>' +
          '<div class="modal-actions flex items-center justify-end gap-2 mt-6"></div>' +
        '</div>' +
      '</div>'
    );
    $('body').append($rootEl);
    $backdrop = $rootEl.find('.modal-backdrop');
    $card = $rootEl.find('.modal-card');
    $backdrop.on('click', close);
    $(document).on('keydown.modal', function (e) { if (e.key === 'Escape' && isOpen) close(); });
  }

  function render(opts, actionsHtml) {
    ensureDom();
    var v = ICON[opts.variant] || ICON.default;
    $card.find('.modal-icon').attr('class', 'modal-icon w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 text-xl ' + v.bg + ' ' + v.fg)
      .html('<i class="bi ' + v.icon + '"></i>');
    $card.find('.modal-title').text(opts.title || '');
    $card.find('.modal-message').text(opts.message || '');
    $card.find('.modal-actions').html(actionsHtml);

    $rootEl.css('display', 'flex');
    requestAnimationFrame(function () {
      $backdrop.addClass('is-open');
      $card.addClass('is-open');
    });
    isOpen = true;
    $('body').addClass('overflow-hidden');
  }

  function close() {
    if (!isOpen) return;
    $backdrop.removeClass('is-open');
    $card.removeClass('is-open');
    isOpen = false;
    $('body').removeClass('overflow-hidden');
    setTimeout(function () { if (!isOpen) $rootEl.css('display', 'none'); }, 180);
  }

  function confirm(opts) {
    opts = opts || {};
    var danger = opts.variant === 'danger';
    var confirmBtnClass = danger
      ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-300'
      : 'bg-brand-600 hover:bg-brand-700 focus-visible:ring-brand-300';

    var actions =
      '<button type="button" class="modal-btn-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors focus-ring">' +
        (opts.cancelText || 'Cancelar') +
      '</button>' +
      '<button type="button" class="modal-btn-confirm px-4 py-2 rounded-lg text-sm font-medium text-white ' + confirmBtnClass + ' transition-colors focus-ring">' +
        (opts.confirmText || 'Confirmar') +
      '</button>';

    render(opts, actions);

    $card.find('.modal-btn-cancel').off('click').on('click', function () {
      close();
      if (typeof opts.onCancel === 'function') opts.onCancel();
    });
    $card.find('.modal-btn-confirm').off('click').on('click', function () {
      close();
      if (typeof opts.onConfirm === 'function') opts.onConfirm();
    });
  }

  function alertModal(opts) {
    opts = opts || {};
    var actions =
      '<button type="button" class="modal-btn-ok px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors focus-ring">' +
        (opts.okText || 'Entendi') +
      '</button>';
    render(opts, actions);
    $card.find('.modal-btn-ok').off('click').on('click', function () {
      close();
      if (typeof opts.onOk === 'function') opts.onOk();
    });
  }

  root.Modal = { confirm: confirm, alert: alertModal, close: close };
})(window, jQuery);
