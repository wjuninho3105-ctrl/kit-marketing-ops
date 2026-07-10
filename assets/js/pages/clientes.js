(function ($) {
  var table;

  function statusPill(status) {
    var map = { ativo: 'success', pausado: 'warning', inativo: 'neutral' };
    return '<span class="status-pill status-pill--' + (map[status] || 'neutral') + '"><span class="dot"></span>' + status + '</span>';
  }

  function integrationBadges(c) {
    var items = [
      { key: 'meta_ad_account_id', label: 'Meta', icon: 'bi-facebook' },
      { key: 'instagram_business_id', label: 'Instagram', icon: 'bi-instagram' },
      { key: 'google_customer_id', label: 'Google Ads', icon: 'bi-google' },
      { key: 'analytics_property_id', label: 'Analytics', icon: 'bi-bar-chart' },
    ];
    return items.map(function (it) {
      var connected = !!c[it.key];
      var cls = connected ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-300';
      return '<span class="w-7 h-7 rounded-full flex items-center justify-center ' + cls + '" title="' + it.label + (connected ? ' conectado' : ' não conectado') + '"><i class="bi ' + it.icon + ' text-xs"></i></span>';
    }).join('');
  }

  function activeCampaignsCount(clienteId) {
    return MOCK.campanhas.filter(function (c) { return c.cliente_id === clienteId && c.status === 'ativa'; }).length;
  }

  function renderRows() {
    var html = MOCK.clientes.map(function (c) {
      var av = Fmt.avatarStyle(c.id);
      return '<tr data-cliente-row="' + c.id + '" class="cursor-pointer">' +
        '<td>' +
          '<div class="flex items-center gap-3">' +
            '<span class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ' + av.bg + ' ' + av.fg + ' flex-shrink-0">' + Fmt.initials(c.nome) + '</span>' +
            '<div class="min-w-0"><p class="font-medium text-slate-800">' + c.nome + '</p><p class="text-xs text-slate-400">' + c.segmento + '</p></div>' +
          '</div>' +
        '</td>' +
        '<td>' + statusPill(c.status) + '</td>' +
        '<td><div class="flex items-center gap-1.5">' + integrationBadges(c) + '</div></td>' +
        '<td>' + activeCampaignsCount(c.id) + '</td>' +
        '<td>' + Fmt.date(c.criado_em) + '</td>' +
        '<td class="text-right">' +
          '<button type="button" class="btn-edit-cliente w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" data-id="' + c.id + '" title="Editar"><i class="bi bi-pencil"></i></button>' +
          '<button type="button" class="btn-del-cliente w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors" data-id="' + c.id + '" title="Excluir"><i class="bi bi-trash"></i></button>' +
        '</td>' +
      '</tr>';
    }).join('');
    $('#tabela-clientes-body').html(html);
    table = initDataTable('#tabela-clientes', { columnDefs: [{ orderable: false, targets: [2, 5] }] });
  }

  function clienteFormBody(c) {
    c = c || {};
    return $(
      '<form id="form-cliente" class="row g-3">' +
        '<div class="col-12"><label class="form-label small text-slate-600 fw-medium">Nome do cliente</label>' +
          '<input type="text" name="nome" class="form-control" value="' + (c.nome || '') + '" required></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Segmento</label>' +
          '<input type="text" name="segmento" class="form-control" value="' + (c.segmento || '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Status</label>' +
          '<select name="status" class="form-select">' +
            ['ativo', 'pausado', 'inativo'].map(function (s) { return '<option value="' + s + '"' + (c.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
          '</select></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">E-mail</label>' +
          '<input type="email" name="email" class="form-control" value="' + (c.email || '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Telefone</label>' +
          '<input type="text" name="telefone" class="form-control" value="' + (c.telefone || '') + '"></div>' +
        '<div class="col-12 pt-2"><p class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0">Integrações de API</p></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium"><i class="bi bi-facebook mr-1"></i> Meta Ad Account ID</label>' +
          '<input type="text" name="meta_ad_account_id" class="form-control" placeholder="act_..." value="' + (c.meta_ad_account_id || '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium"><i class="bi bi-instagram mr-1"></i> Instagram Business ID</label>' +
          '<input type="text" name="instagram_business_id" class="form-control" value="' + (c.instagram_business_id || '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium"><i class="bi bi-google mr-1"></i> Google Customer ID</label>' +
          '<input type="text" name="google_customer_id" class="form-control" value="' + (c.google_customer_id || '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium"><i class="bi bi-bar-chart mr-1"></i> Analytics Property ID</label>' +
          '<input type="text" name="analytics_property_id" class="form-control" value="' + (c.analytics_property_id || '') + '"></div>' +
      '</form>'
    );
  }

  function formFooter(saveLabel) {
    return $(
      '<div class="flex items-center justify-end gap-2">' +
        '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
        '<button type="button" class="drawer-save px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors">' + saveLabel + '</button>' +
      '</div>'
    );
  }

  function readForm() {
    var data = {};
    $('#form-cliente').serializeArray().forEach(function (f) { data[f.name] = f.value; });
    return data;
  }

  function openCreateDrawer() {
    Drawer.open({
      title: 'Novo cliente',
      subtitle: 'Cadastrar cliente na carteira da equipe',
      width: 'md',
      body: clienteFormBody(),
      footer: formFooter('Salvar cliente'),
    });
    bindFormActions(function () {
      var data = readForm();
      if (!data.nome) { Toast.error('Nome obrigatório', 'Informe o nome do cliente antes de salvar.'); return; }
      var nextId = Math.max.apply(null, MOCK.clientes.map(function (c) { return c.id; })) + 1;
      MOCK.clientes.push($.extend({ id: nextId, criado_em: new Date().toISOString() }, data));
      Drawer.close();
      renderRows();
      Toast.success('Cliente cadastrado', data.nome + ' foi adicionado à carteira.');
    });
  }

  function openEditDrawer(id) {
    var cliente = MockUtil.getCliente(id);
    if (!cliente) return;
    Drawer.open({
      title: 'Editar cliente',
      subtitle: cliente.nome,
      width: 'md',
      body: clienteFormBody(cliente),
      footer: formFooter('Salvar alterações'),
    });
    bindFormActions(function () {
      var data = readForm();
      $.extend(cliente, data);
      Drawer.close();
      renderRows();
      Toast.success('Cliente atualizado', cliente.nome + ' foi atualizado com sucesso.');
    });
  }

  function bindFormActions(onSave) {
    $(document).off('click.clienteform').on('click.clienteform', '.drawer-cancel', function () { Drawer.close(); });
    $(document).off('click.clientesave').on('click.clientesave', '.drawer-save', onSave);
  }

  function miniList(items, renderItem, emptyLabel) {
    if (!items.length) return '<p class="text-sm text-slate-400 py-4 text-center">' + emptyLabel + '</p>';
    return '<div class="space-y-3">' + items.map(renderItem).join('') + '</div>';
  }

  function openDrilldown(id) {
    var cliente = MockUtil.getCliente(id);
    if (!cliente) return;
    var campanhas = MOCK.campanhas.filter(function (c) { return c.cliente_id === id; });
    var posts = MOCK.posts.filter(function (p) { return p.cliente_id === id; });
    var tarefas = MOCK.tarefas.filter(function (t) { return t.cliente_id === id; });
    var relatorios = MOCK.relatorios.filter(function (r) { return r.cliente_id === id; });
    var av = Fmt.avatarStyle(cliente.id);

    var body = $(
      '<div>' +
        '<div class="flex items-center gap-4 pb-5 border-b border-slate-100 mb-5">' +
          '<span class="w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold ' + av.bg + ' ' + av.fg + '">' + Fmt.initials(cliente.nome) + '</span>' +
          '<div>' +
            '<p class="text-base font-semibold text-slate-900">' + cliente.nome + '</p>' +
            '<p class="text-sm text-slate-500">' + cliente.segmento + '</p>' +
          '</div>' +
          '<div class="ml-auto">' + statusPill(cliente.status) + '</div>' +
        '</div>' +
        '<div class="flex items-center gap-5 border-b border-slate-100 mb-5">' +
          '<button class="tab-trigger" data-tab-target="geral">Visão geral</button>' +
          '<button class="tab-trigger" data-tab-target="campanhas">Campanhas (' + campanhas.length + ')</button>' +
          '<button class="tab-trigger" data-tab-target="posts">Posts (' + posts.length + ')</button>' +
          '<button class="tab-trigger" data-tab-target="tarefas">Tarefas (' + tarefas.length + ')</button>' +
          '<button class="tab-trigger" data-tab-target="relatorios">Relatórios (' + relatorios.length + ')</button>' +
        '</div>' +
        '<div data-tab-panel="geral" class="space-y-4">' +
          '<div class="grid grid-cols-2 gap-4 text-sm">' +
            '<div><p class="text-xs text-slate-400">E-mail</p><p class="text-slate-700">' + (cliente.email || '—') + '</p></div>' +
            '<div><p class="text-xs text-slate-400">Telefone</p><p class="text-slate-700">' + (cliente.telefone || '—') + '</p></div>' +
            '<div><p class="text-xs text-slate-400">Cliente desde</p><p class="text-slate-700">' + Fmt.date(cliente.criado_em) + '</p></div>' +
            '<div><p class="text-xs text-slate-400">Campanhas ativas</p><p class="text-slate-700">' + activeCampaignsCount(cliente.id) + '</p></div>' +
          '</div>' +
          '<div><p class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Integrações</p><div class="flex items-center gap-2">' + integrationBadges(cliente) + '</div></div>' +
        '</div>' +
        '<div data-tab-panel="campanhas" class="hidden">' + miniList(campanhas, function (c) {
          return '<div class="flex items-center justify-between"><div><p class="text-sm font-medium text-slate-800">' + c.nome + '</p><p class="text-xs text-slate-400">' + c.plataforma + '</p></div>' + statusPill(c.status) + '</div>';
        }, 'Nenhuma campanha para este cliente.') + '</div>' +
        '<div data-tab-panel="posts" class="hidden">' + miniList(posts, function (p) {
          return '<div class="flex items-center justify-between"><p class="text-sm text-slate-700 truncate max-w-[280px]">' + p.conteudo + '</p><span class="text-xs text-slate-400">' + Fmt.date(p.data_agendada) + '</span></div>';
        }, 'Nenhum post para este cliente.') + '</div>' +
        '<div data-tab-panel="tarefas" class="hidden">' + miniList(tarefas, function (t) {
          return '<div class="flex items-center justify-between"><p class="text-sm text-slate-700">' + t.descricao + '</p><span class="text-xs text-slate-400">' + Fmt.date(t.prazo) + '</span></div>';
        }, 'Nenhuma tarefa para este cliente.') + '</div>' +
        '<div data-tab-panel="relatorios" class="hidden">' + miniList(relatorios, function (r) {
          return '<div class="flex items-center justify-between"><p class="text-sm text-slate-700">Relatório ' + r.tipo + '</p><span class="text-xs text-slate-400">' + Fmt.date(r.data_geracao) + '</span></div>';
        }, 'Nenhum relatório para este cliente.') + '</div>' +
      '</div>'
    );

    Drawer.open({
      title: cliente.nome,
      subtitle: 'Detalhes do cliente',
      width: 'lg',
      body: body,
    });
    Tabs.init($('.drawer-body'));
  }

  function deleteCliente(id) {
    var cliente = MockUtil.getCliente(id);
    if (!cliente) return;
    Modal.confirm({
      title: 'Excluir cliente?',
      message: 'Isso removerá "' + cliente.nome + '" da carteira. Campanhas, posts e tarefas vinculados continuarão existindo no histórico.',
      variant: 'danger',
      confirmText: 'Excluir',
      onConfirm: function () {
        MOCK.clientes = MOCK.clientes.filter(function (c) { return c.id !== id; });
        renderRows();
        Toast.success('Cliente excluído', cliente.nome + ' foi removido da carteira.');
      },
    });
  }

  $(function () {
    renderRows();

    $('#btn-novo-cliente').on('click', openCreateDrawer);

    $('#tabela-clientes-body').on('click', '.btn-edit-cliente', function (e) {
      e.stopPropagation();
      openEditDrawer(Number($(this).data('id')));
    });
    $('#tabela-clientes-body').on('click', '.btn-del-cliente', function (e) {
      e.stopPropagation();
      deleteCliente(Number($(this).data('id')));
    });
    $('#tabela-clientes-body').on('click', 'tr[data-cliente-row]', function () {
      openDrilldown(Number($(this).data('cliente-row')));
    });
  });
})(jQuery);
