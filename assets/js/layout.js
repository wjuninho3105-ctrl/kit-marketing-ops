/**
 * layout.js — injeta sidebar/topbar em toda página autenticada e liga:
 * collapse da sidebar, destaque do link ativo, seletor de cliente global,
 * notificações e menu de conta.
 */
(function ($) {
  var NOTIF_ICON = {
    erro: { icon: 'bi-x-circle-fill', fg: 'text-red-600', bg: 'bg-red-50' },
    aviso: { icon: 'bi-exclamation-triangle-fill', fg: 'text-amber-600', bg: 'bg-amber-50' },
    sucesso: { icon: 'bi-check-circle-fill', fg: 'text-emerald-600', bg: 'bg-emerald-50' },
    info: { icon: 'bi-info-circle-fill', fg: 'text-blue-600', bg: 'bg-blue-50' },
  };

  function applyCollapsedState() {
    var collapsed = localStorage.getItem('mkops_sidebar_collapsed') === '1';
    $('#sidebar').toggleClass('collapsed', collapsed);
  }

  function highlightActiveLink() {
    var page = document.body.getAttribute('data-page');
    $('#sidebar [data-nav]').each(function () {
      $(this).toggleClass('active', $(this).data('nav') === page);
    });
  }

  function wireSidebar() {
    applyCollapsedState();
    highlightActiveLink();

    $('#sidebar-toggle').on('click', function () {
      var collapsed = $('#sidebar').toggleClass('collapsed').hasClass('collapsed');
      localStorage.setItem('mkops_sidebar_collapsed', collapsed ? '1' : '0');
      $('#sidebar-toggle-icon').toggleClass('bi-chevron-double-left', !collapsed).toggleClass('bi-chevron-double-right', collapsed);
      $('#sidebar-toggle .sidebar-label').text(collapsed ? 'Expandir menu' : 'Recolher menu');
    });

    ensureMobileBackdrop();
  }

  function ensureMobileBackdrop() {
    if ($('#sidebar-mobile-backdrop').length) return;
    var $backdrop = $('<div id="sidebar-mobile-backdrop"></div>').appendTo('body');
    $backdrop.on('click', closeMobileSidebar);
  }

  function openMobileSidebar() {
    $('#sidebar').addClass('mobile-open');
    $('#sidebar-mobile-backdrop').addClass('is-open');
  }
  function closeMobileSidebar() {
    $('#sidebar').removeClass('mobile-open');
    $('#sidebar-mobile-backdrop').removeClass('is-open');
  }

  function renderClientSwitcher() {
    var clientes = (window.MOCK && window.MOCK.clientes) || [];
    var activeId = window.MockUtil.getClienteAtivoId();

    var html = '<button type="button" class="client-switcher-item flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-left hover:bg-slate-50 transition-colors" data-client-id="all">' +
      '<span class="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0"></span>' +
      '<span class="flex-1 truncate ' + (activeId === 'all' ? 'font-semibold text-slate-900' : 'text-slate-600') + '">Todos os clientes</span>' +
      (activeId === 'all' ? '<i class="bi bi-check2 text-brand-600"></i>' : '') +
      '</button><div class="border-t border-slate-100 my-1"></div>';

    clientes.forEach(function (c) {
      var isActive = String(activeId) === String(c.id);
      var dotClass = c.status === 'ativo' ? 'bg-emerald-500' : c.status === 'pausado' ? 'bg-amber-500' : 'bg-slate-300';
      html += '<button type="button" class="client-switcher-item flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-left hover:bg-slate-50 transition-colors" data-client-id="' + c.id + '">' +
        '<span class="w-2 h-2 rounded-full ' + dotClass + ' flex-shrink-0"></span>' +
        '<span class="flex-1 truncate ' + (isActive ? 'font-semibold text-slate-900' : 'text-slate-600') + '">' + c.nome + '</span>' +
        (isActive ? '<i class="bi bi-check2 text-brand-600"></i>' : '') +
        '</button>';
    });

    $('#client-switcher-menu').html(html);
    updateClientSwitcherLabel();
  }

  function updateClientSwitcherLabel() {
    var activeId = window.MockUtil.getClienteAtivoId();
    if (activeId === 'all') {
      $('#client-switcher-label').text('Todos os clientes');
      $('#client-switcher-dot').attr('class', 'w-2 h-2 rounded-full bg-brand-500 flex-shrink-0');
      return;
    }
    var cliente = window.MockUtil.getCliente(activeId);
    $('#client-switcher-label').text(cliente ? cliente.nome : 'Todos os clientes');
    var dotClass = cliente && cliente.status === 'ativo' ? 'bg-emerald-500' : cliente && cliente.status === 'pausado' ? 'bg-amber-500' : 'bg-slate-300';
    $('#client-switcher-dot').attr('class', 'w-2 h-2 rounded-full ' + dotClass + ' flex-shrink-0');
  }

  function renderNotifications() {
    var notifs = (window.MOCK && window.MOCK.notificacoes) || [];
    var unread = notifs.filter(function (n) { return !n.lida; }).length;
    $('#notif-dot').toggleClass('hidden', unread === 0);

    var html = '<div class="flex items-center justify-between px-4 py-3 border-b border-slate-100">' +
      '<span class="text-sm font-semibold text-slate-900">Notificações</span>' +
      (unread > 0 ? '<button id="notif-mark-all" type="button" class="text-xs font-medium text-brand-600 hover:text-brand-700">Marcar todas como lidas</button>' : '') +
      '</div><div class="max-h-80 overflow-y-auto divide-y divide-slate-100">';

    if (!notifs.length) {
      html += '<div class="px-4 py-8 text-center text-sm text-slate-400">Sem notificações por aqui.</div>';
    } else {
      notifs.slice().sort(function (a, b) { return new Date(b.quando) - new Date(a.quando); }).forEach(function (n) {
        var s = NOTIF_ICON[n.tipo] || NOTIF_ICON.info;
        html += '<div class="flex items-start gap-3 px-4 py-3 ' + (n.lida ? '' : 'bg-brand-50/40') + '">' +
          '<div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ' + s.bg + ' ' + s.fg + '"><i class="bi ' + s.icon + ' text-sm"></i></div>' +
          '<div class="min-w-0 flex-1">' +
          '<p class="text-sm font-medium text-slate-800 leading-snug">' + n.titulo + '</p>' +
          '<p class="text-xs text-slate-500 mt-0.5 leading-snug">' + n.mensagem + '</p>' +
          '<p class="text-[11px] text-slate-400 mt-1">' + window.Fmt.relativeTime(n.quando) + '</p>' +
          '</div>' +
          (n.lida ? '' : '<span class="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-1.5"></span>') +
          '</div>';
      });
    }
    html += '</div>';
    $('#notif-menu').html(html);
  }

  function renderAccountMenu() {
    var html =
      '<button type="button" id="menu-minha-conta" class="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">' +
        '<i class="bi bi-person w-4 text-center"></i> Minha conta' +
      '</button>' +
      '<button type="button" id="menu-suporte" class="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">' +
        '<i class="bi bi-life-preserver w-4 text-center"></i> Suporte' +
      '</button>' +
      '<div class="border-t border-slate-100 my-1"></div>' +
      '<button type="button" id="menu-sair" class="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-left text-red-600 hover:bg-red-50 transition-colors">' +
        '<i class="bi bi-box-arrow-right w-4 text-center"></i> Sair' +
      '</button>';
    $('#account-menu').html(html);
  }

  function closeAllPopMenus(except) {
    $('.pop-menu').each(function () {
      if (this.id !== except) $(this).addClass('hidden');
    });
  }

  function togglePopMenu(id) {
    var $menu = $('#' + id);
    var willOpen = $menu.hasClass('hidden');
    closeAllPopMenus(willOpen ? id : null);
    $menu.toggleClass('hidden', !willOpen);
  }

  function wireTopbar() {
    renderClientSwitcher();
    renderNotifications();
    renderAccountMenu();

    $('#client-switcher-btn').on('click', function (e) { e.stopPropagation(); togglePopMenu('client-switcher-menu'); });
    $('#notif-btn').on('click', function (e) { e.stopPropagation(); togglePopMenu('notif-menu'); });
    $('#account-btn').on('click', function (e) { e.stopPropagation(); togglePopMenu('account-menu'); });
    ensureMobileBackdrop();
    $('#sidebar-mobile-toggle').on('click', openMobileSidebar);

    $(document).on('click', '.client-switcher-item', function () {
      var id = $(this).data('client-id');
      window.MockUtil.setClienteAtivoId(id);
      renderClientSwitcher();
      closeAllPopMenus();
      $(document).trigger('mkops:cliente-changed', [id]);
    });

    $(document).on('click', '#notif-mark-all', function () {
      (window.MOCK.notificacoes || []).forEach(function (n) { n.lida = true; });
      renderNotifications();
    });

    $(document).on('click', '#menu-sair', function () {
      closeAllPopMenus();
      window.Modal.confirm({
        title: 'Encerrar sessão?',
        message: 'Você será desconectado da plataforma e precisará entrar novamente para continuar.',
        variant: 'danger',
        confirmText: 'Sair',
        cancelText: 'Cancelar',
        onConfirm: function () { window.location.href = 'login.html'; },
      });
    });

    $(document).on('click', '#menu-minha-conta', function () {
      closeAllPopMenus();
      window.Drawer.open({
        title: 'Minha conta',
        subtitle: 'Dados de acesso à plataforma',
        width: 'sm',
        body: $(
          '<form class="space-y-4">' +
            '<div><label class="block text-xs font-medium text-slate-500 mb-1.5">Nome</label>' +
            '<input type="text" value="Wagner Melo" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus-ring"></div>' +
            '<div><label class="block text-xs font-medium text-slate-500 mb-1.5">E-mail</label>' +
            '<input type="email" value="wagner.melo@produtoskit.com.br" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus-ring"></div>' +
            '<div><label class="block text-xs font-medium text-slate-500 mb-1.5">Função</label>' +
            '<input type="text" value="Gestor de contas" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus-ring"></div>' +
          '</form>'
        ),
        footer: $(
          '<div class="flex items-center justify-end gap-2">' +
            '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
            '<button type="button" class="drawer-save px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors">Salvar alterações</button>' +
          '</div>'
        ),
      });
      $(document).one('click', '.drawer-cancel', function () { window.Drawer.close(); });
      $(document).one('click', '.drawer-save', function () {
        window.Drawer.close();
        window.Toast.success('Dados atualizados', 'Suas informações de conta foram salvas.');
      });
    });

    $(document).on('click', '#menu-suporte', function () {
      closeAllPopMenus();
      window.Drawer.open({
        title: 'Suporte',
        subtitle: 'Fale com o time da plataforma',
        width: 'sm',
        body: $(
          '<div class="space-y-5">' +
            '<p class="text-sm text-slate-600 leading-relaxed">Precisa de ajuda com algum módulo da plataforma? Envie sua mensagem e nossa equipe responde em até 1 dia útil.</p>' +
            '<div><label class="block text-xs font-medium text-slate-500 mb-1.5">Assunto</label>' +
            '<input type="text" placeholder="Ex: dúvida sobre relatórios" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus-ring"></div>' +
            '<div><label class="block text-xs font-medium text-slate-500 mb-1.5">Mensagem</label>' +
            '<textarea rows="5" placeholder="Descreva o que você precisa..." class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus-ring"></textarea></div>' +
          '</div>'
        ),
        footer: $(
          '<div class="flex items-center justify-end gap-2">' +
            '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
            '<button type="button" class="drawer-send px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors">Enviar mensagem</button>' +
          '</div>'
        ),
      });
      $(document).one('click', '.drawer-cancel', function () { window.Drawer.close(); });
      $(document).one('click', '.drawer-send', function () {
        window.Drawer.close();
        window.Toast.success('Mensagem enviada', 'Nosso time vai te responder em breve.');
      });
    });

    $(document).on('click', function () { closeAllPopMenus(); });
  }

  $(function () {
    applyCollapsedState();
    $('#sidebar').load('partials/sidebar.html', wireSidebar);
    $('#topbar').load('partials/topbar.html', wireTopbar);
  });
})(jQuery);
