(function ($) {
  var metricsChart;

  var PLATAFORMA_ICON = { Meta: 'bi-facebook', Instagram: 'bi-instagram', Google: 'bi-google' };

  function statusPill(status) {
    var map = { ativa: 'success', pausada: 'warning', encerrada: 'neutral' };
    return '<span class="status-pill status-pill--' + (map[status] || 'neutral') + '"><span class="dot"></span>' + status + '</span>';
  }

  function totalGasto(c) {
    return c.metricas.serieDiaria.reduce(function (s, d) { return s + d.gasto; }, 0);
  }

  function renderScopeLabel() {
    var activeId = MockUtil.getClienteAtivoId();
    if (activeId === 'all') { $('#campanhas-scope-label').text('Todos os clientes'); return; }
    var cliente = MockUtil.getCliente(activeId);
    $('#campanhas-scope-label').text(cliente ? cliente.nome : 'Todos os clientes');
  }

  function renderKpis(campanhas) {
    var ativas = campanhas.filter(function (c) { return c.status === 'ativa'; }).length;
    var investimento = campanhas.reduce(function (s, c) { return s + totalGasto(c); }, 0);
    var conversoes = campanhas.reduce(function (s, c) { return s + c.metricas.conversoes; }, 0);
    var cliquesTotal = campanhas.reduce(function (s, c) { return s + c.metricas.cliques; }, 0);
    var impressoesTotal = campanhas.reduce(function (s, c) { return s + c.metricas.impressoes; }, 0);
    var ctrMedio = impressoesTotal ? (cliquesTotal / impressoesTotal) * 100 : 0;

    var cards = [
      { label: 'Campanhas ativas', value: Fmt.number(ativas), icon: 'bi-megaphone' },
      { label: 'Investimento (14 dias)', value: Fmt.currency(investimento), icon: 'bi-graph-up-arrow' },
      { label: 'CTR médio', value: ctrMedio.toFixed(2) + '%', icon: 'bi-cursor' },
      { label: 'Conversões', value: Fmt.number(conversoes), icon: 'bi-check2-circle' },
    ];
    $('#campanhas-kpi-grid').html(cards.map(function (c) {
      return '<div class="surface-card hoverable p-5">' +
        '<div class="flex items-center justify-between"><span class="text-xs font-medium text-slate-500">' + c.label + '</span>' +
        '<div class="w-9 h-9 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center"><i class="bi ' + c.icon + '"></i></div></div>' +
        '<p class="text-2xl font-bold text-slate-900 mt-3">' + c.value + '</p>' +
      '</div>';
    }).join(''));
  }

  function renderRows(campanhas) {
    if (!campanhas.length) {
      $('#tabela-campanhas-body').html('');
      if ($.fn.DataTable.isDataTable('#tabela-campanhas')) $('#tabela-campanhas').DataTable().destroy();
      return;
    }
    var html = campanhas.map(function (c) {
      var cliente = MockUtil.getCliente(c.cliente_id);
      var toggleBtn = c.status === 'encerrada' ? '' :
        '<button type="button" class="btn-toggle-campanha w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" data-id="' + c.id + '" title="' + (c.status === 'ativa' ? 'Pausar' : 'Reativar') + '">' +
          '<i class="bi ' + (c.status === 'ativa' ? 'bi-pause-circle' : 'bi-play-circle') + '"></i></button>';
      return '<tr data-campanha-row="' + c.id + '" class="cursor-pointer">' +
        '<td><p class="font-medium text-slate-800">' + c.nome + '</p><p class="text-xs text-slate-400">' + c.objetivo + '</p></td>' +
        '<td class="text-sm text-slate-600">' + (cliente ? cliente.nome : '—') + '</td>' +
        '<td><span class="inline-flex items-center gap-1.5 text-sm text-slate-600"><i class="bi ' + (PLATAFORMA_ICON[c.plataforma] || 'bi-broadcast') + '"></i>' + c.plataforma + '</span></td>' +
        '<td class="text-sm text-slate-600">' + Fmt.currency(c.orcamento_diario) + '</td>' +
        '<td class="text-xs text-slate-500">' + Fmt.number(c.metricas.impressoes) + ' impr. · ' + Fmt.number(c.metricas.cliques) + ' clq. · ' + c.metricas.ctr + '% CTR</td>' +
        '<td>' + statusPill(c.status) + '</td>' +
        '<td class="text-right">' +
          toggleBtn +
          '<button type="button" class="btn-edit-campanha w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" data-id="' + c.id + '" title="Editar"><i class="bi bi-pencil"></i></button>' +
        '</td>' +
      '</tr>';
    }).join('');
    $('#tabela-campanhas-body').html(html);
    initDataTable('#tabela-campanhas', { columnDefs: [{ orderable: false, targets: [4, 6] }] });
  }

  function renderAll() {
    var activeId = MockUtil.getClienteAtivoId();
    var campanhas = MockUtil.filterByCliente(MOCK.campanhas, activeId);
    renderScopeLabel();
    renderKpis(campanhas);
    renderRows(campanhas);
  }

  function clienteOptions(selectedId) {
    return MOCK.clientes.map(function (c) {
      return '<option value="' + c.id + '"' + (String(selectedId) === String(c.id) ? ' selected' : '') + '>' + c.nome + '</option>';
    }).join('');
  }

  function campanhaFormBody(c) {
    c = c || {};
    var defaultCliente = c.cliente_id || (MockUtil.getClienteAtivoId() !== 'all' ? MockUtil.getClienteAtivoId() : '');
    return $(
      '<form id="form-campanha" class="row g-3">' +
        '<div class="col-12"><label class="form-label small text-slate-600 fw-medium">Nome da campanha</label>' +
          '<input type="text" name="nome" class="form-control" value="' + (c.nome || '') + '" required></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Cliente</label>' +
          '<select name="cliente_id" class="form-select">' + clienteOptions(defaultCliente) + '</select></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Plataforma</label>' +
          '<select name="plataforma" class="form-select">' +
            ['Meta', 'Instagram', 'Google'].map(function (p) { return '<option' + (c.plataforma === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') +
          '</select></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Objetivo</label>' +
          '<select name="objetivo" class="form-select">' +
            ['Tráfego para o site', 'Conversão', 'Engajamento', 'Alcance', 'Geração de leads', 'Pesquisa'].map(function (o) { return '<option' + (c.objetivo === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') +
          '</select></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Orçamento diário (R$)</label>' +
          '<input type="number" name="orcamento_diario" class="form-control" min="1" value="' + (c.orcamento_diario || 30) + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Público-alvo básico</label>' +
          '<input type="text" name="publico_alvo" class="form-control" placeholder="Ex: mulheres 25-45, cidade SP" value="' + (c.publico_alvo || '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Data de início</label>' +
          '<input type="date" name="data_inicio" class="form-control" value="' + (c.data_inicio || '2026-07-10') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Data de término (opcional)</label>' +
          '<input type="date" name="data_fim" class="form-control" value="' + (c.data_fim || '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Status</label>' +
          '<select name="status" class="form-select">' +
            ['ativa', 'pausada', 'encerrada'].map(function (s) { return '<option value="' + s + '"' + (c.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
          '</select></div>' +
      '</form>'
    );
  }

  function formFooter(label) {
    return $(
      '<div class="flex items-center justify-end gap-2">' +
        '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
        '<button type="button" class="drawer-save px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors">' + label + '</button>' +
      '</div>'
    );
  }

  function readForm() {
    var data = {};
    $('#form-campanha').serializeArray().forEach(function (f) { data[f.name] = f.value; });
    data.cliente_id = Number(data.cliente_id);
    data.orcamento_diario = Number(data.orcamento_diario);
    return data;
  }

  function bindFormActions(onSave) {
    $(document).off('click.campform').on('click.campform', '.drawer-cancel', function () { Drawer.close(); });
    $(document).off('click.campsave').on('click.campsave', '.drawer-save', onSave);
  }

  function emptyMetricas() {
    return { impressoes: 0, cliques: 0, ctr: 0, cpc: 0, conversoes: 0, serieDiaria: [] };
  }

  function openCreateDrawer() {
    Drawer.open({
      title: 'Nova campanha',
      subtitle: 'Configurar campanha de anúncios',
      width: 'lg',
      body: campanhaFormBody(),
      footer: formFooter('Criar campanha'),
    });
    bindFormActions(function () {
      var data = readForm();
      if (!data.nome || !data.cliente_id) { Toast.error('Campos obrigatórios', 'Informe nome e cliente da campanha.'); return; }
      var nextId = Math.max.apply(null, MOCK.campanhas.map(function (c) { return c.id; })) + 1;
      MOCK.campanhas.push($.extend({ id: nextId, plataforma_campaign_id: '', metricas: emptyMetricas() }, data));
      Drawer.close();
      renderAll();
      Toast.success('Campanha criada', data.nome + ' foi cadastrada com sucesso.');
    });
  }

  function openEditDrawer(id) {
    var campanha = MOCK.campanhas.find(function (c) { return c.id === id; });
    if (!campanha) return;
    Drawer.open({
      title: 'Editar campanha',
      subtitle: campanha.nome,
      width: 'lg',
      body: campanhaFormBody(campanha),
      footer: formFooter('Salvar alterações'),
    });
    bindFormActions(function () {
      var data = readForm();
      $.extend(campanha, data);
      Drawer.close();
      renderAll();
      Toast.success('Campanha atualizada', campanha.nome + ' foi atualizada.');
    });
  }

  function toggleStatus(id) {
    var campanha = MOCK.campanhas.find(function (c) { return c.id === id; });
    if (!campanha) return;
    var goingToPause = campanha.status === 'ativa';
    Modal.confirm({
      title: goingToPause ? 'Pausar campanha?' : 'Reativar campanha?',
      message: goingToPause
        ? '"' + campanha.nome + '" deixará de exibir anúncios até ser reativada.'
        : '"' + campanha.nome + '" voltará a exibir anúncios normalmente.',
      variant: goingToPause ? 'warning' : 'success',
      confirmText: goingToPause ? 'Pausar' : 'Reativar',
      onConfirm: function () {
        campanha.status = goingToPause ? 'pausada' : 'ativa';
        renderAll();
        Toast.success(goingToPause ? 'Campanha pausada' : 'Campanha reativada', campanha.nome);
      },
    });
  }

  function renderMetricsChart(campanha) {
    var ctx = document.getElementById('campaign-metrics-chart').getContext('2d');
    if (metricsChart) metricsChart.destroy();
    metricsChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: campanha.metricas.serieDiaria.map(function (d) { return Fmt.date(d.data); }),
        datasets: [
          { label: 'Impressões', data: campanha.metricas.serieDiaria.map(function (d) { return d.impressoes; }), borderColor: '#cc1505', backgroundColor: 'rgba(204,21,5,.12)', tension: .35, pointRadius: 0, borderWidth: 2, fill: true, yAxisID: 'y' },
          { label: 'Cliques', data: campanha.metricas.serieDiaria.map(function (d) { return d.cliques; }), borderColor: '#f2c94c', backgroundColor: 'rgba(242,201,76,.18)', tension: .35, pointRadius: 0, borderWidth: 2, fill: true, yAxisID: 'y1' },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: { legend: { position: 'top', labels: { boxWidth: 10, font: { size: 11 } } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } },
          y: { position: 'left', grid: { color: '#f1f5f9' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
          y1: { position: 'right', grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } },
        },
      },
    });
  }

  function openDrilldown(id) {
    var campanha = MOCK.campanhas.find(function (c) { return c.id === id; });
    if (!campanha) return;
    var cliente = MockUtil.getCliente(campanha.cliente_id);
    var m = campanha.metricas;

    var body = $(
      '<div>' +
        '<div class="flex items-center justify-between pb-5 border-b border-slate-100 mb-5">' +
          '<div>' +
            '<p class="text-base font-semibold text-slate-900">' + campanha.nome + '</p>' +
            '<p class="text-sm text-slate-500">' + (cliente ? cliente.nome : '') + ' · ' + campanha.plataforma + '</p>' +
          '</div>' +
          statusPill(campanha.status) +
        '</div>' +
        '<div class="flex items-center gap-5 border-b border-slate-100 mb-5">' +
          '<button class="tab-trigger" data-tab-target="geral">Visão geral</button>' +
          '<button class="tab-trigger" data-tab-target="metricas">Métricas</button>' +
          '<button class="tab-trigger" data-tab-target="publico">Público</button>' +
        '</div>' +
        '<div data-tab-panel="geral" class="grid grid-cols-2 gap-4 text-sm">' +
          '<div><p class="text-xs text-slate-400">Objetivo</p><p class="text-slate-700">' + campanha.objetivo + '</p></div>' +
          '<div><p class="text-xs text-slate-400">Orçamento diário</p><p class="text-slate-700">' + Fmt.currency(campanha.orcamento_diario) + '</p></div>' +
          '<div><p class="text-xs text-slate-400">Início</p><p class="text-slate-700">' + Fmt.date(campanha.data_inicio) + '</p></div>' +
          '<div><p class="text-xs text-slate-400">Término</p><p class="text-slate-700">' + (campanha.data_fim ? Fmt.date(campanha.data_fim) : 'Contínua') + '</p></div>' +
          '<div><p class="text-xs text-slate-400">ID na plataforma</p><p class="text-slate-700">' + (campanha.plataforma_campaign_id || '—') + '</p></div>' +
          '<div><p class="text-xs text-slate-400">Investimento no período</p><p class="text-slate-700">' + Fmt.currency(totalGasto(campanha)) + '</p></div>' +
        '</div>' +
        '<div data-tab-panel="metricas" class="hidden">' +
          '<div class="grid grid-cols-5 gap-3 mb-5">' +
            ['Impressões|' + Fmt.number(m.impressoes), 'Cliques|' + Fmt.number(m.cliques), 'CTR|' + m.ctr + '%', 'CPC|' + Fmt.currency(m.cpc), 'Conversões|' + Fmt.number(m.conversoes)].map(function (s) {
              var parts = s.split('|');
              return '<div class="bg-slate-50 rounded-lg p-3 text-center"><p class="text-[11px] text-slate-400">' + parts[0] + '</p><p class="text-sm font-semibold text-slate-800 mt-0.5">' + parts[1] + '</p></div>';
            }).join('') +
          '</div>' +
          '<div class="relative h-56"><canvas id="campaign-metrics-chart"></canvas></div>' +
        '</div>' +
        '<div data-tab-panel="publico" class="hidden text-sm text-slate-600 space-y-3">' +
          '<p><span class="text-slate-400">Segmentação: </span>' + (campanha.publico_alvo || 'Público amplo, otimizado automaticamente pela plataforma.') + '</p>' +
          '<p><span class="text-slate-400">Posicionamentos: </span>Feed, Stories e Reels.</p>' +
          '<p><span class="text-slate-400">Dispositivos: </span>Mobile e Desktop.</p>' +
        '</div>' +
      '</div>'
    );

    Drawer.open({ title: 'Detalhes da campanha', width: 80, body: body });
    Tabs.init($('.drawer-body'));
    $('.drawer-body [data-tab-target="metricas"]').one('click', function () {
      setTimeout(function () { renderMetricsChart(campanha); }, 20);
    });
  }

  $(function () {
    renderAll();

    $('#btn-nova-campanha').on('click', openCreateDrawer);

    $('#tabela-campanhas-body').on('click', '.btn-edit-campanha', function (e) { e.stopPropagation(); openEditDrawer(Number($(this).data('id'))); });
    $('#tabela-campanhas-body').on('click', '.btn-toggle-campanha', function (e) { e.stopPropagation(); toggleStatus(Number($(this).data('id'))); });
    $('#tabela-campanhas-body').on('click', 'tr[data-campanha-row]', function () { openDrilldown(Number($(this).data('campanha-row'))); });

    $(document).on('mkops:cliente-changed', renderAll);
  });
})(jQuery);
