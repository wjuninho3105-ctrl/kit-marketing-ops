window.MOCK = window.MOCK || {};

window.MOCK.relatorios = [
  { id: 5001, cliente_id: 1, tipo: 'mensal', data_geracao: '2026-07-01T08:15:00', periodo_inicio: '2026-06-01', periodo_fim: '2026-06-30', status: 'enviado', enviado_email: true },
  { id: 5002, cliente_id: 3, tipo: 'mensal', data_geracao: '2026-07-01T08:20:00', periodo_inicio: '2026-06-01', periodo_fim: '2026-06-30', status: 'enviado', enviado_email: true },
  { id: 5003, cliente_id: 2, tipo: 'semanal', data_geracao: '2026-07-07T09:00:00', periodo_inicio: '2026-06-30', periodo_fim: '2026-07-06', status: 'gerado', enviado_email: false },
  { id: 5004, cliente_id: 4, tipo: 'semanal', data_geracao: '2026-07-07T09:05:00', periodo_inicio: '2026-06-30', periodo_fim: '2026-07-06', status: 'enviado', enviado_email: true },
  { id: 5005, cliente_id: 6, tipo: 'semanal', data_geracao: '2026-07-07T09:10:00', periodo_inicio: '2026-06-30', periodo_fim: '2026-07-06', status: 'gerado', enviado_email: false },
  { id: 5006, cliente_id: 5, tipo: 'mensal', data_geracao: '2026-06-01T08:10:00', periodo_inicio: '2026-05-01', periodo_fim: '2026-05-31', status: 'enviado', enviado_email: true },
];
