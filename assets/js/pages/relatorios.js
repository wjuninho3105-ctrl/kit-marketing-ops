(function ($) {
  var reportChart;

  function statusPill(status) {
    var map = { gerado: 'info', enviado: 'success' };
    return '<span class="status-pill status-pill--' + (map[status] || 'neutral') + '"><span class="dot"></span>' + status + '</span>';
  }

  function renderScopeLabel() {
    var activeId = MockUtil.getClienteAtivoId();
    if (activeId === 'all') { $('#relatorios-scope-label').text('Todos os clientes'); return; }
    var cliente = MockUtil.getCliente(activeId);
    $('#relatorios-scope-label').text(cliente ? cliente.nome : 'Todos os clientes');
  }

  function filteredRelatorios() {
    return MockUtil.filterByCliente(MOCK.relatorios, MockUtil.getClienteAtivoId());
  }

  function renderRows() {
    var relatorios = filteredRelatorios().slice().sort(function (a, b) { return new Date(b.data_geracao) - new Date(a.data_geracao); });
    var html = relatorios.map(function (r) {
      var cliente = MockUtil.getCliente(r.cliente_id);
      var reenviarBtn = r.enviado_email ? '' :
        '<button type="button" class="btn-reenviar-relatorio w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" data-id="' + r.id + '" title="Enviar por e-mail"><i class="bi bi-envelope"></i></button>';
      return '<tr data-relatorio-row="' + r.id + '" class="cursor-pointer">' +
        '<td class="text-sm font-medium text-slate-800">' + (cliente ? cliente.nome : '—') + '</td>' +
        '<td class="text-sm text-slate-600 capitalize">' + r.tipo + '</td>' +
        '<td class="text-sm text-slate-600">' + Fmt.date(r.periodo_inicio) + ' – ' + Fmt.date(r.periodo_fim) + '</td>' +
        '<td class="text-sm text-slate-600">' + Fmt.date(r.data_geracao, true) + '</td>' +
        '<td>' + statusPill(r.status) + '</td>' +
        '<td class="text-right">' +
          reenviarBtn +
          '<button type="button" class="btn-ver-relatorio w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" data-id="' + r.id + '" title="Visualizar"><i class="bi bi-eye"></i></button>' +
        '</td>' +
      '</tr>';
    }).join('');
    $('#tabela-relatorios-body').html(html);
    initDataTable('#tabela-relatorios', { columnDefs: [{ orderable: false, targets: [5] }] });
  }

  function renderAll() {
    renderScopeLabel();
    renderRows();
  }

  function clienteOptions(selectedId) {
    return MOCK.clientes.map(function (c) {
      return '<option value="' + c.id + '"' + (String(selectedId) === String(c.id) ? ' selected' : '') + '>' + c.nome + '</option>';
    }).join('');
  }

  function openCreateDrawer() {
    var defaultCliente = MockUtil.getClienteAtivoId() !== 'all' ? MockUtil.getClienteAtivoId() : '';
    Drawer.open({
      title: 'Gerar relatório',
      subtitle: 'Consolidado de anúncios, social e tarefas',
      width: 'sm',
      body: $(
        '<form id="form-relatorio" class="space-y-4">' +
          '<div><label class="form-label small text-slate-600 fw-medium">Cliente</label>' +
            '<select name="cliente_id" class="form-select">' + clienteOptions(defaultCliente) + '</select></div>' +
          '<div><label class="form-label small text-slate-600 fw-medium">Período</label>' +
            '<select name="tipo" class="form-select"><option value="semanal">Semanal</option><option value="mensal" selected>Mensal</option></select></div>' +
          '<div class="row g-3">' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Início</label><input type="date" name="periodo_inicio" class="form-control" value="2026-06-01"></div>' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Fim</label><input type="date" name="periodo_fim" class="form-control" value="2026-06-30"></div>' +
          '</div>' +
          '<label class="flex items-center gap-2 text-sm text-slate-600 select-none pt-1">' +
            '<input type="checkbox" name="enviar_email" class="form-check-input mt-0" checked> Enviar por e-mail automaticamente</label>' +
        '</form>'
      ),
      footer: $(
        '<div class="flex items-center justify-end gap-2">' +
          '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
          '<button type="button" id="btn-gerar-confirm" class="px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors flex items-center gap-2">' +
            '<span class="gerar-spinner spinner hidden"></span><span class="gerar-label">Gerar relatório</span></button>' +
        '</div>'
      ),
    });

    $(document).off('click.reldform').on('click.reldform', '.drawer-cancel', function () { Drawer.close(); });
    $(document).off('click.relgerar').on('click.relgerar', '#btn-gerar-confirm', function () {
      var data = {};
      $('#form-relatorio').serializeArray().forEach(function (f) { data[f.name] = f.value; });
      if (!data.cliente_id) { Toast.error('Selecione um cliente', 'Escolha o cliente para gerar o relatório.'); return; }
      var enviarEmail = $('input[name="enviar_email"]').is(':checked');

      $('.gerar-spinner').removeClass('hidden');
      $('.gerar-label').text('Gerando...');
      $('#btn-gerar-confirm').prop('disabled', true);

      setTimeout(function () {
        var nextId = Math.max.apply(null, MOCK.relatorios.map(function (r) { return r.id; })) + 1;
        MOCK.relatorios.push({
          id: nextId, cliente_id: Number(data.cliente_id), tipo: data.tipo,
          data_geracao: '2026-07-10T' + new Date().toISOString().slice(11, 19),
          periodo_inicio: data.periodo_inicio, periodo_fim: data.periodo_fim,
          status: enviarEmail ? 'enviado' : 'gerado', enviado_email: enviarEmail,
        });
        Drawer.close();
        renderAll();
        Toast.success('Relatório gerado', enviarEmail ? 'Gerado e enviado por e-mail com sucesso.' : 'Relatório gerado com sucesso.');
      }, 900);
    });
  }

  function reenviarEmail(id) {
    var relatorio = MOCK.relatorios.find(function (r) { return r.id === id; });
    if (!relatorio) return;
    relatorio.enviado_email = true;
    relatorio.status = 'enviado';
    renderAll();
    Toast.success('E-mail enviado', 'O relatório foi reenviado com sucesso.');
  }

  function aggregateFor(relatorio) {
    var campanhas = MOCK.campanhas.filter(function (c) { return c.cliente_id === relatorio.cliente_id; });
    var posts = MOCK.posts.filter(function (p) { return p.cliente_id === relatorio.cliente_id && p.status === 'publicado'; });
    var tarefas = MOCK.tarefas.filter(function (t) { return t.cliente_id === relatorio.cliente_id; });

    var investimento = campanhas.reduce(function (s, c) { return s + c.metricas.serieDiaria.reduce(function (s2, d) { return s2 + d.gasto; }, 0); }, 0);
    var impressoes = campanhas.reduce(function (s, c) { return s + c.metricas.impressoes; }, 0);
    var cliques = campanhas.reduce(function (s, c) { return s + c.metricas.cliques; }, 0);
    var alcanceSocial = posts.reduce(function (s, p) { return s + (p.engajamento ? p.engajamento.alcance : 0); }, 0);
    var tarefasConcluidas = tarefas.filter(function (t) { return t.status === 'concluida'; }).length;

    var serie = campanhas.length ? campanhas[0].metricas.serieDiaria.map(function (d) { return d.data; }) : [];
    var gastoPorDia = serie.map(function (day) {
      return campanhas.reduce(function (s, c) {
        var pt = c.metricas.serieDiaria.find(function (d) { return d.data === day; });
        return s + (pt ? pt.gasto : 0);
      }, 0);
    });

    return { investimento: investimento, impressoes: impressoes, cliques: cliques, alcanceSocial: alcanceSocial, tarefasConcluidas: tarefasConcluidas, labels: serie.map(function (d) { return Fmt.date(d); }), gastoPorDia: gastoPorDia };
  }

  function renderReportChart(agg) {
    var ctx = document.getElementById('report-chart').getContext('2d');
    if (reportChart) reportChart.destroy();
    reportChart = new Chart(ctx, {
      type: 'bar',
      data: { labels: agg.labels, datasets: [{ label: 'Investimento diário (R$)', data: agg.gastoPorDia, backgroundColor: '#cc1505', borderRadius: 4 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } },
          y: { grid: { color: '#f1f5f9' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
        },
      },
    });
  }

  function openVisualizarDrawer(id) {
    var relatorio = MOCK.relatorios.find(function (r) { return r.id === id; });
    if (!relatorio) return;
    var cliente = MockUtil.getCliente(relatorio.cliente_id);
    var agg = aggregateFor(relatorio);

    var body = $(
      '<div>' +
        '<div class="flex items-center justify-between pb-5 border-b border-slate-100 mb-5">' +
          '<div>' +
            '<p class="text-base font-semibold text-slate-900">Relatório ' + relatorio.tipo + ' — ' + (cliente ? cliente.nome : '') + '</p>' +
            '<p class="text-sm text-slate-500">' + Fmt.date(relatorio.periodo_inicio) + ' a ' + Fmt.date(relatorio.periodo_fim) + '</p>' +
          '</div>' +
          statusPill(relatorio.status) +
        '</div>' +
        '<div class="grid grid-cols-5 gap-3 mb-6">' +
          ['Investimento|' + Fmt.currency(agg.investimento), 'Impressões|' + Fmt.number(agg.impressoes), 'Cliques|' + Fmt.number(agg.cliques), 'Alcance social|' + Fmt.number(agg.alcanceSocial), 'Tarefas concluídas|' + Fmt.number(agg.tarefasConcluidas)].map(function (s) {
            var parts = s.split('|');
            return '<div class="bg-slate-50 rounded-lg p-3 text-center"><p class="text-[11px] text-slate-400">' + parts[0] + '</p><p class="text-sm font-semibold text-slate-800 mt-0.5">' + parts[1] + '</p></div>';
          }).join('') +
        '</div>' +
        '<p class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Investimento diário em anúncios</p>' +
        '<div class="relative h-56"><canvas id="report-chart"></canvas></div>' +
      '</div>'
    );

    Drawer.open({
      title: 'Visualizar relatório',
      width: 80,
      body: body,
      footer: $(
        '<div class="flex items-center justify-end gap-2">' +
          '<button type="button" class="btn-reenviar-modal px-4 py-2 rounded-lg text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors" data-id="' + relatorio.id + '"><i class="bi bi-envelope mr-1.5"></i>Reenviar e-mail</button>' +
          '<button type="button" class="btn-download-modal px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors"><i class="bi bi-download mr-1.5"></i>Baixar PDF</button>' +
        '</div>'
      ),
    });

    setTimeout(function () { renderReportChart(agg); }, 20);

    $(document).off('click.reldownload').on('click.reldownload', '.btn-download-modal', function () {
      Toast.info('Download simulado', 'Em produção, o PDF seria gerado com reportlab e baixado agora.');
    });
    $(document).off('click.relreenviarmodal').on('click.relreenviarmodal', '.btn-reenviar-modal', function () {
      reenviarEmail(Number($(this).data('id')));
    });
  }

  $(function () {
    renderAll();

    $('#btn-novo-relatorio').on('click', openCreateDrawer);
    $('#tabela-relatorios-body').on('click', '.btn-ver-relatorio', function (e) { e.stopPropagation(); openVisualizarDrawer(Number($(this).data('id'))); });
    $('#tabela-relatorios-body').on('click', '.btn-reenviar-relatorio', function (e) { e.stopPropagation(); reenviarEmail(Number($(this).data('id'))); });
    $('#tabela-relatorios-body').on('click', 'tr[data-relatorio-row]', function () { openVisualizarDrawer(Number($(this).data('relatorio-row'))); });

    $(document).on('mkops:cliente-changed', renderAll);
  });
})(jQuery);
