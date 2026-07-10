/**
 * Utilitários compartilhados: formatação, acesso a dados mock e helpers de UI.
 */
window.MOCK = window.MOCK || {};

(function (root, $) {
  var AVATAR_PALETTE = [
    { bg: 'bg-indigo-100', fg: 'text-indigo-700' },
    { bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    { bg: 'bg-amber-100', fg: 'text-amber-700' },
    { bg: 'bg-rose-100', fg: 'text-rose-700' },
    { bg: 'bg-sky-100', fg: 'text-sky-700' },
    { bg: 'bg-violet-100', fg: 'text-violet-700' },
  ];

  function formatCurrency(value) {
    return (value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function formatNumber(value) {
    return (value || 0).toLocaleString('pt-BR');
  }

  function formatDate(iso, withTime) {
    if (!iso) return '—';
    var d = new Date(iso);
    var opts = withTime
      ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { day: '2-digit', month: 'short', year: 'numeric' };
    return d.toLocaleDateString('pt-BR', opts);
  }

  function relativeTime(iso) {
    var diffMs = Date.now() - new Date(iso).getTime();
    var mins = Math.round(diffMs / 60000);
    if (mins < 1) return 'agora mesmo';
    if (mins < 60) return 'há ' + mins + ' min';
    var hrs = Math.round(mins / 60);
    if (hrs < 24) return 'há ' + hrs + 'h';
    var days = Math.round(hrs / 24);
    return 'há ' + days + 'd';
  }

  function initials(nome) {
    if (!nome) return '?';
    var parts = nome.trim().split(/\s+/);
    var first = parts[0] ? parts[0][0] : '';
    var last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  }

  function avatarStyle(id) {
    var idx = (Number(id) || 0) % AVATAR_PALETTE.length;
    return AVATAR_PALETTE[idx];
  }

  function getCliente(id) {
    return (window.MOCK.clientes || []).find(function (c) { return String(c.id) === String(id); });
  }

  function getClienteAtivoId() {
    return localStorage.getItem('mkops_cliente_ativo') || 'all';
  }

  function setClienteAtivoId(id) {
    localStorage.setItem('mkops_cliente_ativo', id);
  }

  function filterByCliente(list, activeId, field) {
    field = field || 'cliente_id';
    if (!activeId || activeId === 'all') return list;
    return list.filter(function (item) { return String(item[field]) === String(activeId); });
  }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait || 250);
    };
  }

  root.Fmt = {
    currency: formatCurrency,
    number: formatNumber,
    date: formatDate,
    relativeTime: relativeTime,
    initials: initials,
    avatarStyle: avatarStyle,
  };
  root.MockUtil = {
    getCliente: getCliente,
    getClienteAtivoId: getClienteAtivoId,
    setClienteAtivoId: setClienteAtivoId,
    filterByCliente: filterByCliente,
  };
  root.debounce = debounce;
})(window, jQuery);
