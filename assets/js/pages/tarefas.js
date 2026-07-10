(function ($) {
  var COLUMNS = [
    { status: 'pendente', label: 'Pendente' },
    { status: 'andamento', label: 'Em andamento' },
    { status: 'concluida', label: 'Concluída' },
  ];

  function prioridadePill(p) {
    var map = { alta: 'danger', media: 'warning', baixa: 'neutral' };
    return '<span class="status-pill status-pill--' + (map[p] || 'neutral') + '"><span class="dot"></span>' + p + '</span>';
  }

  function renderScopeLabel() {
    var activeId = MockUtil.getClienteAtivoId();
    if (activeId === 'all') { $('#tarefas-scope-label').text('Todos os clientes'); return; }
    var cliente = MockUtil.getCliente(activeId);
    $('#tarefas-scope-label').text(cliente ? cliente.nome : 'Todos os clientes');
  }

  function taskCard(t) {
    var av = Fmt.avatarStyle(t.responsavel.length);
    var atrasada = t.status !== 'concluida' && new Date(t.prazo) < new Date('2026-07-10');
    return '<div class="kanban-card p-3 mb-3" data-task-id="' + t.id + '">' +
      '<div class="flex items-start justify-between gap-2">' +
        '<p class="text-sm text-slate-800 leading-snug">' + t.descricao + '</p>' +
        '<button type="button" class="btn-edit-tarefa text-slate-300 hover:text-slate-600 flex-shrink-0" data-id="' + t.id + '"><i class="bi bi-pencil text-xs"></i></button>' +
      '</div>' +
      '<div class="flex items-center justify-between mt-3">' +
        prioridadePill(t.prioridade) +
        '<span class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold ' + av.bg + ' ' + av.fg + '" title="' + t.responsavel + '">' + Fmt.initials(t.responsavel) + '</span>' +
      '</div>' +
      '<p class="text-[11px] mt-2 ' + (atrasada ? 'text-red-500 font-medium' : 'text-slate-400') + '"><i class="bi bi-calendar3"></i> ' + Fmt.date(t.prazo) + (atrasada ? ' · atrasada' : '') + '</p>' +
    '</div>';
  }

  function progressFor(projetoId) {
    var tarefas = MOCK.tarefas.filter(function (t) { return t.projeto_id === projetoId; });
    var total = tarefas.length;
    var done = tarefas.filter(function (t) { return t.status === 'concluida'; }).length;
    return { total: total, done: done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function updateProgressUI(projetoId) {
    var p = progressFor(projetoId);
    var $card = $('[data-projeto-card="' + projetoId + '"]');
    $card.find('.progress-fill').css('width', p.pct + '%');
    $card.find('.progress-label').text(p.done + '/' + p.total + ' tarefas concluídas');
  }

  function renderProjectCard(projeto) {
    var cliente = MockUtil.getCliente(projeto.cliente_id);
    var tarefas = MOCK.tarefas.filter(function (t) { return t.projeto_id === projeto.id; });
    var p = progressFor(projeto.id);

    var columnsHtml = COLUMNS.map(function (col) {
      var items = tarefas.filter(function (t) { return t.status === col.status; });
      return '<div class="kanban-col p-3">' +
        '<p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-1">' + col.label + ' <span class="text-slate-300">(' + items.length + ')</span></p>' +
        '<div class="kanban-list min-h-[60px] sortable-proj-' + projeto.id + '" data-projeto="' + projeto.id + '" data-status="' + col.status + '">' +
          items.map(taskCard).join('') +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="surface-card p-6" data-projeto-card="' + projeto.id + '">' +
      '<div class="flex flex-wrap items-center justify-between gap-4 mb-5">' +
        '<div>' +
          '<p class="font-semibold text-slate-900">' + projeto.nome + '</p>' +
          '<p class="text-xs text-slate-400 mt-0.5">' + (cliente ? cliente.nome : '') + '</p>' +
        '</div>' +
        '<div class="flex items-center gap-4">' +
          '<div class="w-44">' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + p.pct + '%"></div></div>' +
            '<p class="progress-label text-[11px] text-slate-400 mt-1">' + p.done + '/' + p.total + ' tarefas concluídas</p>' +
          '</div>' +
          '<button type="button" class="btn-nova-tarefa inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 border border-brand-100 hover:border-brand-200 bg-brand-50 rounded-lg px-3 py-1.5 transition-colors" data-projeto="' + projeto.id + '">' +
            '<i class="bi bi-plus-lg"></i> Tarefa</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' + columnsHtml + '</div>' +
    '</div>';
  }

  function initSortable(projetoId) {
    var selector = '.sortable-proj-' + projetoId;
    $(selector).sortable({
      connectWith: selector,
      placeholder: 'kanban-placeholder',
      forcePlaceholderSize: true,
      tolerance: 'pointer',
      update: function (event, ui) {
        var $item = ui.item;
        var taskId = Number($item.data('task-id'));
        var novoStatus = $item.closest('.kanban-list').data('status');
        var tarefa = MOCK.tarefas.find(function (t) { return t.id === taskId; });
        if (tarefa && novoStatus) {
          tarefa.status = novoStatus;
          updateProgressUI(projetoId);
        }
      },
    }).disableSelection();
  }

  function renderAll() {
    renderScopeLabel();
    var activeId = MockUtil.getClienteAtivoId();
    var projetos = MockUtil.filterByCliente(MOCK.projetos, activeId);

    if (!projetos.length) {
      $('#projetos-container').html('<div class="surface-card p-10 text-center text-sm text-slate-400">Nenhum projeto para este cliente ainda.</div>');
      return;
    }

    $('#projetos-container').html(projetos.map(renderProjectCard).join(''));
    projetos.forEach(function (p) { initSortable(p.id); });
  }

  function clienteOptions(selectedId) {
    return MOCK.clientes.map(function (c) {
      return '<option value="' + c.id + '"' + (String(selectedId) === String(c.id) ? ' selected' : '') + '>' + c.nome + '</option>';
    }).join('');
  }

  function projetoOptions(selectedId) {
    return MOCK.projetos.map(function (p) {
      return '<option value="' + p.id + '"' + (String(selectedId) === String(p.id) ? ' selected' : '') + '>' + p.nome + '</option>';
    }).join('');
  }

  function formFooter(label) {
    return $(
      '<div class="flex items-center justify-end gap-2">' +
        '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
        '<button type="button" class="drawer-save px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors">' + label + '</button>' +
      '</div>'
    );
  }

  function bindFormActions(onSave) {
    $(document).off('click.tarefaform').on('click.tarefaform', '.drawer-cancel', function () { Drawer.close(); });
    $(document).off('click.tarefasave').on('click.tarefasave', '.drawer-save', onSave);
  }

  function openNovoProjeto() {
    var defaultCliente = MockUtil.getClienteAtivoId() !== 'all' ? MockUtil.getClienteAtivoId() : '';
    Drawer.open({
      title: 'Novo projeto',
      subtitle: 'Organize as tarefas de um cliente por projeto',
      width: 'sm',
      body: $(
        '<form id="form-projeto" class="space-y-4">' +
          '<div><label class="form-label small text-slate-600 fw-medium">Nome do projeto</label>' +
            '<input type="text" name="nome" class="form-control" placeholder="Ex: Campanha Black Friday" required></div>' +
          '<div><label class="form-label small text-slate-600 fw-medium">Cliente</label>' +
            '<select name="cliente_id" class="form-select">' + clienteOptions(defaultCliente) + '</select></div>' +
        '</form>'
      ),
      footer: formFooter('Criar projeto'),
    });
    bindFormActions(function () {
      var nome = $('input[name="nome"]').val();
      var clienteId = Number($('select[name="cliente_id"]').val());
      if (!nome) { Toast.error('Nome obrigatório', 'Informe o nome do projeto.'); return; }
      var nextId = Math.max.apply(null, MOCK.projetos.map(function (p) { return p.id; })) + 1;
      MOCK.projetos.push({ id: nextId, cliente_id: clienteId, nome: nome, status: 'ativo', criado_em: '2026-07-10' });
      Drawer.close();
      renderAll();
      Toast.success('Projeto criado', nome + ' foi adicionado.');
    });
  }

  function openNovaTarefa(projetoId) {
    var projeto = MOCK.projetos.find(function (p) { return p.id === projetoId; });
    Drawer.open({
      title: 'Nova tarefa',
      subtitle: projeto ? projeto.nome : '',
      width: 'sm',
      body: $(
        '<form id="form-tarefa" class="space-y-4">' +
          '<input type="hidden" name="projeto_id" value="' + projetoId + '">' +
          '<div><label class="form-label small text-slate-600 fw-medium">Descrição</label>' +
            '<textarea name="descricao" rows="3" class="form-control" placeholder="O que precisa ser feito?" required></textarea></div>' +
          '<div class="row g-3">' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Responsável</label>' +
              '<input type="text" name="responsavel" class="form-control" placeholder="Nome"></div>' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Prazo</label>' +
              '<input type="date" name="prazo" class="form-control" value="2026-07-15"></div>' +
          '</div>' +
          '<div><label class="form-label small text-slate-600 fw-medium">Prioridade</label>' +
            '<select name="prioridade" class="form-select">' +
              '<option value="baixa">baixa</option><option value="media" selected>media</option><option value="alta">alta</option>' +
            '</select></div>' +
        '</form>'
      ),
      footer: formFooter('Criar tarefa'),
    });
    bindFormActions(function () {
      var data = {};
      $('#form-tarefa').serializeArray().forEach(function (f) { data[f.name] = f.value; });
      if (!data.descricao) { Toast.error('Descrição obrigatória', 'Descreva a tarefa antes de salvar.'); return; }
      var proj = MOCK.projetos.find(function (p) { return p.id === Number(data.projeto_id); });
      var nextId = Math.max.apply(null, MOCK.tarefas.map(function (t) { return t.id; })) + 1;
      MOCK.tarefas.push({
        id: nextId, projeto_id: Number(data.projeto_id), cliente_id: proj ? proj.cliente_id : null,
        descricao: data.descricao, responsavel: data.responsavel || 'Não atribuído', prazo: data.prazo,
        status: 'pendente', prioridade: data.prioridade,
      });
      Drawer.close();
      renderAll();
      Toast.success('Tarefa criada', 'Adicionada à coluna Pendente.');
    });
  }

  function openEditTarefa(id) {
    var tarefa = MOCK.tarefas.find(function (t) { return t.id === id; });
    if (!tarefa) return;
    Drawer.open({
      title: 'Editar tarefa',
      width: 'sm',
      body: $(
        '<form id="form-edit-tarefa" class="space-y-4">' +
          '<div><label class="form-label small text-slate-600 fw-medium">Descrição</label>' +
            '<textarea name="descricao" rows="3" class="form-control">' + tarefa.descricao + '</textarea></div>' +
          '<div class="row g-3">' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Responsável</label>' +
              '<input type="text" name="responsavel" class="form-control" value="' + tarefa.responsavel + '"></div>' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Prazo</label>' +
              '<input type="date" name="prazo" class="form-control" value="' + tarefa.prazo + '"></div>' +
          '</div>' +
          '<div class="row g-3">' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Prioridade</label>' +
              '<select name="prioridade" class="form-select">' +
                ['baixa', 'media', 'alta'].map(function (p) { return '<option value="' + p + '"' + (tarefa.prioridade === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') +
              '</select></div>' +
            '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Status</label>' +
              '<select name="status" class="form-select">' +
                COLUMNS.map(function (c) { return '<option value="' + c.status + '"' + (tarefa.status === c.status ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') +
              '</select></div>' +
          '</div>' +
        '</form>'
      ),
      footer: (function () {
        return $(
          '<div class="flex items-center justify-between w-full">' +
            '<button type="button" class="drawer-delete-tarefa text-sm font-medium text-red-600 hover:text-red-700">Excluir tarefa</button>' +
            '<div class="flex items-center gap-2">' +
              '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
              '<button type="button" class="drawer-save px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors">Salvar</button>' +
            '</div>' +
          '</div>'
        );
      })(),
    });
    bindFormActions(function () {
      var data = {};
      $('#form-edit-tarefa').serializeArray().forEach(function (f) { data[f.name] = f.value; });
      $.extend(tarefa, data);
      Drawer.close();
      renderAll();
      Toast.success('Tarefa atualizada', 'Alterações salvas.');
    });
    $(document).off('click.tarefadelete').on('click.tarefadelete', '.drawer-delete-tarefa', function () {
      Modal.confirm({
        title: 'Excluir tarefa?',
        message: 'Essa ação não pode ser desfeita.',
        variant: 'danger',
        confirmText: 'Excluir',
        onConfirm: function () {
          MOCK.tarefas = MOCK.tarefas.filter(function (t) { return t.id !== id; });
          Drawer.close();
          renderAll();
          Toast.success('Tarefa excluída', 'A tarefa foi removida do quadro.');
        },
      });
    });
  }

  $(function () {
    renderAll();

    $('#btn-novo-projeto').on('click', openNovoProjeto);
    $('#projetos-container').on('click', '.btn-nova-tarefa', function () { openNovaTarefa(Number($(this).data('projeto'))); });
    $('#projetos-container').on('click', '.btn-edit-tarefa', function (e) { e.stopPropagation(); openEditTarefa(Number($(this).data('id'))); });

    $(document).on('mkops:cliente-changed', renderAll);
  });
})(jQuery);
