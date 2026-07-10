(function ($) {
  var chart;
  var currentMetric = 'impressoes';

  function statusPill(status) {
    var map = {
      ativo: 'success', ativa: 'success',
      pausado: 'warning', pausada: 'warning',
      inativo: 'neutral', encerrada: 'neutral',
    };
    var cls = map[status] || 'neutral';
    return '<span class="status-pill status-pill--' + cls + '"><span class="dot"></span>' + status + '</span>';
  }

  function renderKpis(campanhas, posts, tarefas) {
    var activeId = MockUtil.getClienteAtivoId();
    var clientesCount = activeId === 'all' ? MOCK.clientes.filter(function (c) { return c.status === 'ativo'; }).length : 1;
    var campanhasAtivas = campanhas.filter(function (c) { return c.status === 'ativa'; }).length;
    var investimento = campanhas.reduce(function (sum, c) {
      return sum + c.metricas.serieDiaria.reduce(function (s, d) { return s + d.gasto; }, 0);
    }, 0);
    var postsAgendados = posts.filter(function (p) { return p.status === 'agendado'; }).length;

    var cards = [
      { label: 'Clientes ativos', value: Fmt.number(clientesCount), icon: 'bi-people', trend: '+2 este mês', trendUp: true },
      { label: 'Campanhas ativas', value: Fmt.number(campanhasAtivas), icon: 'bi-megaphone', trend: campanhasAtivas + ' em execução', trendUp: true },
      { label: 'Investimento (14 dias)', value: Fmt.currency(investimento), icon: 'bi-graph-up-arrow', trend: '+8,4% vs. período anterior', trendUp: true },
      { label: 'Posts agendados', value: Fmt.number(postsAgendados), icon: 'bi-calendar3', trend: 'próximos 30 dias', trendUp: null },
    ];

    var html = cards.map(function (c) {
      return '<div class="surface-card hoverable p-5">' +
        '<div class="flex items-center justify-between">' +
        '<span class="text-xs font-medium text-slate-500">' + c.label + '</span>' +
        '<div class="w-9 h-9 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center"><i class="bi ' + c.icon + '"></i></div>' +
        '</div>' +
        '<p class="text-2xl font-bold text-slate-900 mt-3">' + c.value + '</p>' +
        '<p class="text-xs text-slate-400 mt-1.5">' + c.trend + '</p>' +
        '</div>';
    }).join('');

    $('#kpi-grid').html(html);
  }

  function buildSerie(campanhas) {
    var days = campanhas.length ? campanhas[0].metricas.serieDiaria.map(function (d) { return d.data; }) : [];
    var totals = days.map(function (day) {
      return campanhas.reduce(function (sum, c) {
        var point = c.metricas.serieDiaria.find(function (d) { return d.data === day; });
        return sum + (point ? point[currentMetric] : 0);
      }, 0);
    });
    return { labels: days.map(function (d) { return Fmt.date(d); }), data: totals };
  }

  function renderChart(campanhas) {
    var serie = buildSerie(campanhas);
    var ctx = document.getElementById('performance-chart').getContext('2d');
    var gradient = ctx.createLinearGradient(0, 0, 0, 260);
    gradient.addColorStop(0, 'rgba(204, 21, 5, 0.18)');
    gradient.addColorStop(1, 'rgba(204, 21, 5, 0)');

    if (chart) chart.destroy();
    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: serie.labels,
        datasets: [{
          label: currentMetric === 'impressoes' ? 'Impressões' : 'Cliques',
          data: serie.data,
          borderColor: '#cc1505',
          backgroundColor: gradient,
          fill: true,
          tension: 0.35,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2.5,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } },
          y: { grid: { color: '#f1f5f9' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        },
        interaction: { intersect: false, mode: 'index' },
      },
    });
  }

  function renderTasks(tarefas) {
    var proximas = tarefas
      .filter(function (t) { return t.status !== 'concluida'; })
      .sort(function (a, b) { return new Date(a.prazo) - new Date(b.prazo); })
      .slice(0, 5);

    if (!proximas.length) {
      $('#dashboard-tasks').html('<p class="text-sm text-slate-400 text-center py-6">Nenhuma tarefa pendente 🎉</p>');
      return;
    }

    var html = proximas.map(function (t) {
      var cliente = MockUtil.getCliente(t.cliente_id);
      var prioridadeCls = t.prioridade === 'alta' ? 'danger' : t.prioridade === 'media' ? 'warning' : 'neutral';
      return '<div class="flex items-start gap-3">' +
        '<span class="status-pill status-pill--' + prioridadeCls + ' mt-0.5"><span class="dot"></span>' + t.prioridade + '</span>' +
        '<div class="min-w-0 flex-1">' +
          '<p class="text-sm font-medium text-slate-800 leading-snug">' + t.descricao + '</p>' +
          '<p class="text-xs text-slate-400 mt-0.5">' + (cliente ? cliente.nome : '') + ' · vence em ' + Fmt.date(t.prazo) + '</p>' +
        '</div>' +
      '</div>';
    }).join('');
    $('#dashboard-tasks').html(html);
  }

  function renderCampaigns(campanhas) {
    var destaque = campanhas.slice().sort(function (a, b) { return b.metricas.conversoes - a.metricas.conversoes; }).slice(0, 5);
    if (!destaque.length) {
      $('#dashboard-campaigns').html('<p class="text-sm text-slate-400 text-center py-6">Sem campanhas para este cliente.</p>');
      return;
    }
    var html = destaque.map(function (c) {
      var cliente = MockUtil.getCliente(c.cliente_id);
      return '<div class="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">' +
        '<div class="min-w-0">' +
          '<p class="text-sm font-medium text-slate-800 truncate">' + c.nome + '</p>' +
          '<p class="text-xs text-slate-400 mt-0.5">' + (cliente ? cliente.nome : '') + ' · ' + c.plataforma + '</p>' +
        '</div>' +
        '<div class="text-right flex-shrink-0">' +
          '<p class="text-sm font-semibold text-slate-900">' + Fmt.number(c.metricas.conversoes) + '</p>' +
          '<p class="text-[11px] text-slate-400">conversões</p>' +
        '</div>' +
        statusPill(c.status) +
      '</div>';
    }).join('');
    $('#dashboard-campaigns').html(html);
  }

  function renderActivity() {
    var notifs = (MOCK.notificacoes || []).slice().sort(function (a, b) { return new Date(b.quando) - new Date(a.quando); }).slice(0, 5);
    var icons = { erro: 'bi-x-circle text-red-500', aviso: 'bi-exclamation-triangle text-amber-500', sucesso: 'bi-check-circle text-emerald-500', info: 'bi-info-circle text-blue-500' };
    var html = notifs.map(function (n) {
      return '<div class="flex items-start gap-3">' +
        '<i class="bi ' + (icons[n.tipo] || icons.info) + ' mt-0.5"></i>' +
        '<div class="min-w-0">' +
          '<p class="text-sm text-slate-700 leading-snug">' + n.mensagem + '</p>' +
          '<p class="text-xs text-slate-400 mt-0.5">' + Fmt.relativeTime(n.quando) + '</p>' +
        '</div>' +
      '</div>';
    }).join('');
    $('#dashboard-activity').html(html || '<p class="text-sm text-slate-400">Sem atividade recente.</p>');
  }

  function renderScopeLabel() {
    var activeId = MockUtil.getClienteAtivoId();
    if (activeId === 'all') {
      $('#dashboard-scope-label').text('Visão geral — todos os clientes');
    } else {
      var cliente = MockUtil.getCliente(activeId);
      $('#dashboard-scope-label').text('Visão geral — ' + (cliente ? cliente.nome : ''));
    }
  }

  function renderAll() {
    var activeId = MockUtil.getClienteAtivoId();
    var campanhas = MockUtil.filterByCliente(MOCK.campanhas, activeId);
    var posts = MockUtil.filterByCliente(MOCK.posts, activeId);
    var tarefas = MockUtil.filterByCliente(MOCK.tarefas, activeId);

    renderScopeLabel();
    renderKpis(campanhas, posts, tarefas);
    renderChart(campanhas);
    renderTasks(tarefas);
    renderCampaigns(campanhas);
    renderActivity();
  }

  $(function () {
    renderAll();

    $(document).on('click', '.chart-metric-btn', function () {
      $('.chart-metric-btn').removeClass('active');
      $(this).addClass('active');
      currentMetric = $(this).data('metric');
      var activeId = MockUtil.getClienteAtivoId();
      renderChart(MockUtil.filterByCliente(MOCK.campanhas, activeId));
    });

    $(document).on('mkops:cliente-changed', renderAll);
  });
})(jQuery);
