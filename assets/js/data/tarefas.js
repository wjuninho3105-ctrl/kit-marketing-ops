window.MOCK = window.MOCK || {};

window.MOCK.projetos = [
  { id: 301, cliente_id: 1, nome: 'Campanha Inverno', status: 'ativo', criado_em: '2026-06-10' },
  { id: 302, cliente_id: 2, nome: 'Encomendas de Festa — Julho', status: 'ativo', criado_em: '2026-06-25' },
  { id: 303, cliente_id: 3, nome: 'Matrículas Julho', status: 'ativo', criado_em: '2026-06-20' },
  { id: 304, cliente_id: 4, nome: 'Lançamento Linha Vegana', status: 'ativo', criado_em: '2026-06-05' },
  { id: 305, cliente_id: 6, nome: 'Cardápio de Inverno', status: 'ativo', criado_em: '2026-06-28' },
];

window.MOCK.tarefas = [
  { id: 4001, projeto_id: 301, cliente_id: 1, descricao: 'Criar 3 posts de lançamento da coleção', responsavel: 'João Pedro', prazo: '2026-07-12', status: 'andamento', prioridade: 'alta' },
  { id: 4002, projeto_id: 301, cliente_id: 1, descricao: 'Selecionar fotos do ensaio para os anúncios', responsavel: 'Marina Alves', prazo: '2026-07-14', status: 'pendente', prioridade: 'media' },
  { id: 4003, projeto_id: 301, cliente_id: 1, descricao: 'Configurar campanha de remarketing', responsavel: 'João Pedro', prazo: '2026-07-08', status: 'concluida', prioridade: 'alta' },
  { id: 4004, projeto_id: 301, cliente_id: 1, descricao: 'Revisar copy dos anúncios com o cliente', responsavel: 'Marina Alves', prazo: '2026-07-16', status: 'pendente', prioridade: 'baixa' },

  { id: 4005, projeto_id: 302, cliente_id: 2, descricao: 'Fotografar novos bolos para o feed', responsavel: 'Carla Souza', prazo: '2026-07-13', status: 'andamento', prioridade: 'media' },
  { id: 4006, projeto_id: 302, cliente_id: 2, descricao: 'Agendar posts da semana de festas', responsavel: 'Carla Souza', prazo: '2026-07-11', status: 'pendente', prioridade: 'alta' },
  { id: 4007, projeto_id: 302, cliente_id: 2, descricao: 'Responder comentários pendentes no Instagram', responsavel: 'João Pedro', prazo: '2026-07-10', status: 'concluida', prioridade: 'media' },

  { id: 4008, projeto_id: 303, cliente_id: 3, descricao: 'Criar depoimentos em vídeo de alunos', responsavel: 'Rafael Nogueira', prazo: '2026-07-17', status: 'andamento', prioridade: 'alta' },
  { id: 4009, projeto_id: 303, cliente_id: 3, descricao: 'Ajustar segmentação da campanha de leads', responsavel: 'Marina Alves', prazo: '2026-07-09', status: 'concluida', prioridade: 'alta' },
  { id: 4010, projeto_id: 303, cliente_id: 3, descricao: 'Planejar aulão experimental de agosto', responsavel: 'Rafael Nogueira', prazo: '2026-07-25', status: 'pendente', prioridade: 'baixa' },

  { id: 4011, projeto_id: 304, cliente_id: 4, descricao: 'Escrever conteúdo educativo sobre a linha vegana', responsavel: 'Carla Souza', prazo: '2026-07-15', status: 'pendente', prioridade: 'media' },
  { id: 4012, projeto_id: 304, cliente_id: 4, descricao: 'Testar novos criativos em carrossel', responsavel: 'Rafael Nogueira', prazo: '2026-07-19', status: 'andamento', prioridade: 'media' },

  { id: 4013, projeto_id: 305, cliente_id: 6, descricao: 'Fotografar bebidas do novo cardápio', responsavel: 'João Pedro', prazo: '2026-07-11', status: 'concluida', prioridade: 'alta' },
  { id: 4014, projeto_id: 305, cliente_id: 6, descricao: 'Criar combo promocional de sexta-feira', responsavel: 'Carla Souza', prazo: '2026-07-12', status: 'andamento', prioridade: 'alta' },
  { id: 4015, projeto_id: 305, cliente_id: 6, descricao: 'Planejar posts do fim de mês', responsavel: 'João Pedro', prazo: '2026-07-29', status: 'pendente', prioridade: 'baixa' },
];
