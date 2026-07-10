window.MOCK = window.MOCK || {};

(function () {
  function genSerie(days, baseImpressoes, baseCliques, baseGasto) {
    var serie = [];
    var today = new Date('2026-07-10');
    for (var i = days - 1; i >= 0; i--) {
      var d = new Date(today);
      d.setDate(d.getDate() - i);
      var jitter = 0.7 + Math.random() * 0.6;
      serie.push({
        data: d.toISOString().slice(0, 10),
        impressoes: Math.round(baseImpressoes * jitter),
        cliques: Math.round(baseCliques * jitter),
        gasto: Math.round(baseGasto * jitter * 100) / 100,
      });
    }
    return serie;
  }

  function metricas(imp, clk, conv, gastoTotal) {
    var ctr = imp ? (clk / imp) * 100 : 0;
    var cpc = clk ? gastoTotal / clk : 0;
    return {
      impressoes: imp,
      cliques: clk,
      ctr: Math.round(ctr * 100) / 100,
      cpc: Math.round(cpc * 100) / 100,
      conversoes: conv,
      serieDiaria: genSerie(14, imp / 14, clk / 14, gastoTotal / 14),
    };
  }

  window.MOCK.campanhas = [
    { id: 101, cliente_id: 1, nome: 'Coleção Inverno — Tráfego', plataforma: 'Meta', objetivo: 'Tráfego para o site', orcamento_diario: 45, status: 'ativa', data_inicio: '2026-06-15', data_fim: '', plataforma_campaign_id: '2398817766', metricas: metricas(182400, 4120, 96, 3800) },
    { id: 102, cliente_id: 1, nome: 'Remarketing Carrinho Abandonado', plataforma: 'Meta', objetivo: 'Conversão', orcamento_diario: 30, status: 'ativa', data_inicio: '2026-06-20', data_fim: '', plataforma_campaign_id: '2398817900', metricas: metricas(56200, 2310, 74, 2500) },
    { id: 103, cliente_id: 1, nome: 'Novos Seguidores IG', plataforma: 'Instagram', objetivo: 'Engajamento', orcamento_diario: 15, status: 'pausada', data_inicio: '2026-05-02', data_fim: '2026-06-30', plataforma_campaign_id: '2398812221', metricas: metricas(98300, 5200, 0, 1350) },

    { id: 104, cliente_id: 2, nome: 'Divulgação Encomendas de Festa', plataforma: 'Meta', objetivo: 'Conversão', orcamento_diario: 25, status: 'ativa', data_inicio: '2026-07-01', data_fim: '', plataforma_campaign_id: '5566702214', metricas: metricas(64500, 2870, 58, 1800) },
    { id: 105, cliente_id: 2, nome: 'Alcance Bairro — Instagram', plataforma: 'Instagram', objetivo: 'Alcance', orcamento_diario: 12, status: 'ativa', data_inicio: '2026-06-10', data_fim: '', plataforma_campaign_id: '5566702390', metricas: metricas(112300, 3990, 12, 940) },

    { id: 106, cliente_id: 3, nome: 'Matrículas Julho', plataforma: 'Meta', objetivo: 'Geração de leads', orcamento_diario: 60, status: 'ativa', data_inicio: '2026-06-25', data_fim: '', plataforma_campaign_id: '2231990012', metricas: metricas(210900, 8100, 143, 5200) },
    { id: 107, cliente_id: 3, nome: 'Google Search — Academia perto de mim', plataforma: 'Google', objetivo: 'Pesquisa', orcamento_diario: 40, status: 'ativa', data_inicio: '2026-05-15', data_fim: '', plataforma_campaign_id: '8812022310', metricas: metricas(38200, 3120, 89, 4100) },
    { id: 108, cliente_id: 3, nome: 'Aulão Experimental — IG', plataforma: 'Instagram', objetivo: 'Engajamento', orcamento_diario: 10, status: 'encerrada', data_inicio: '2026-04-01', data_fim: '2026-04-30', plataforma_campaign_id: '2231991200', metricas: metricas(45600, 2010, 22, 300) },

    { id: 109, cliente_id: 4, nome: 'Linha Vegana — Conversão', plataforma: 'Meta', objetivo: 'Conversão', orcamento_diario: 35, status: 'ativa', data_inicio: '2026-06-01', data_fim: '', plataforma_campaign_id: '7743210099', metricas: metricas(93400, 3660, 67, 2900) },

    { id: 110, cliente_id: 5, nome: 'Promoção Trocas de Tela', plataforma: 'Meta', objetivo: 'Tráfego para o site', orcamento_diario: 20, status: 'pausada', data_inicio: '2026-05-10', data_fim: '2026-06-20', plataforma_campaign_id: '3300998855', metricas: metricas(41200, 1540, 31, 1100) },

    { id: 111, cliente_id: 6, nome: 'Novo Cardápio de Inverno', plataforma: 'Instagram', objetivo: 'Engajamento', orcamento_diario: 18, status: 'ativa', data_inicio: '2026-06-28', data_fim: '', plataforma_campaign_id: '1102938501', metricas: metricas(77900, 4410, 0, 980) },
    { id: 112, cliente_id: 6, nome: 'Delivery Bairro — Tráfego', plataforma: 'Meta', objetivo: 'Tráfego para o site', orcamento_diario: 22, status: 'ativa', data_inicio: '2026-07-05', data_fim: '', plataforma_campaign_id: '1102938650', metricas: metricas(51200, 2210, 44, 1450) },
  ];
})();
