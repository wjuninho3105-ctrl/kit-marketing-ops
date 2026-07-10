(function ($) {
  var calendar;

  var STATUS_COLOR = { agendado: '#06c2cc', publicado: '#10b981', erro: '#ef4444' };

  function statusPill(status) {
    var map = { agendado: 'info', publicado: 'success', erro: 'danger' };
    return '<span class="status-pill status-pill--' + (map[status] || 'neutral') + '"><span class="dot"></span>' + status + '</span>';
  }

  function renderScopeLabel() {
    var activeId = MockUtil.getClienteAtivoId();
    if (activeId === 'all') { $('#posts-scope-label').text('Todos os clientes'); return; }
    var cliente = MockUtil.getCliente(activeId);
    $('#posts-scope-label').text(cliente ? cliente.nome : 'Todos os clientes');
  }

  function filteredPosts() {
    return MockUtil.filterByCliente(MOCK.posts, MockUtil.getClienteAtivoId());
  }

  function renderCalendar() {
    var el = document.getElementById('calendar');
    var events = filteredPosts().map(function (p) {
      var cliente = MockUtil.getCliente(p.cliente_id);
      return {
        id: p.id,
        title: (cliente ? cliente.nome + ' — ' : '') + p.conteudo.slice(0, 40),
        start: p.data_agendada,
        backgroundColor: STATUS_COLOR[p.status],
        borderColor: STATUS_COLOR[p.status],
      };
    });

    if (calendar) { calendar.destroy(); }
    calendar = new FullCalendar.Calendar(el, {
      locale: 'pt-br',
      height: 680,
      headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,dayGridWeek,listMonth' },
      initialView: 'dayGridMonth',
      initialDate: '2026-07-10',
      events: events,
      dayMaxEvents: 3,
      eventClick: function (info) { openDrilldown(Number(info.event.id)); },
      dateClick: function (info) { openCreateDrawer(info.dateStr); },
    });
    calendar.render();
  }

  function renderList() {
    var posts = filteredPosts().slice().sort(function (a, b) { return new Date(a.data_agendada) - new Date(b.data_agendada); });
    var html = posts.map(function (p) {
      var cliente = MockUtil.getCliente(p.cliente_id);
      var cancelBtn = p.status === 'agendado'
        ? '<button type="button" class="btn-cancel-post w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors" data-id="' + p.id + '" title="Cancelar agendamento"><i class="bi bi-x-circle"></i></button>'
        : '';
      return '<tr data-post-row="' + p.id + '" class="cursor-pointer">' +
        '<td class="max-w-[260px]"><p class="text-sm text-slate-700 truncate">' + p.conteudo + '</p></td>' +
        '<td class="text-sm text-slate-600">' + (cliente ? cliente.nome : '—') + '</td>' +
        '<td><i class="bi bi-instagram text-slate-500"></i> ' + p.plataforma + '</td>' +
        '<td class="text-sm text-slate-600">' + Fmt.date(p.data_agendada, true) + '</td>' +
        '<td>' + statusPill(p.status) + '</td>' +
        '<td class="text-right">' +
          '<button type="button" class="btn-edit-post w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" data-id="' + p.id + '" title="Editar"><i class="bi bi-pencil"></i></button>' +
          cancelBtn +
        '</td>' +
      '</tr>';
    }).join('');
    $('#tabela-posts-body').html(html);
    initDataTable('#tabela-posts', { columnDefs: [{ orderable: false, targets: [5] }] });
  }

  function renderAll() {
    renderScopeLabel();
    if ($('#view-calendar').is(':visible')) renderCalendar(); else renderList();
  }

  function clienteOptions(selectedId) {
    return MOCK.clientes.map(function (c) {
      return '<option value="' + c.id + '"' + (String(selectedId) === String(c.id) ? ' selected' : '') + '>' + c.nome + '</option>';
    }).join('');
  }

  function postFormBody(p, presetDate) {
    p = p || {};
    var defaultCliente = p.cliente_id || (MockUtil.getClienteAtivoId() !== 'all' ? MockUtil.getClienteAtivoId() : '');
    var dt = p.data_agendada ? p.data_agendada.slice(0, 16) : (presetDate ? presetDate + 'T10:00' : '');
    return $(
      '<form id="form-post" class="row g-3">' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Cliente</label>' +
          '<select name="cliente_id" class="form-select">' + clienteOptions(defaultCliente) + '</select></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Plataforma</label>' +
          '<select name="plataforma" class="form-select"><option value="Instagram" selected>Instagram</option></select></div>' +
        '<div class="col-12"><label class="form-label small text-slate-600 fw-medium">Conteúdo</label>' +
          '<textarea name="conteudo" rows="4" class="form-control" placeholder="Escreva a legenda do post..." required>' + (p.conteudo || '') + '</textarea></div>' +
        '<div class="col-12"><label class="form-label small text-slate-600 fw-medium">Mídia</label>' +
          '<input type="file" class="form-control" accept="image/*">' +
          '<p class="text-xs text-slate-400 mt-1">Upload simulado no mockup — nenhum arquivo é enviado de fato.</p></div>' +
        '<div class="col-md-6"><label class="form-label small text-slate-600 fw-medium">Data e hora do agendamento</label>' +
          '<input type="datetime-local" name="data_agendada" class="form-control" value="' + dt + '"></div>' +
      '</form>'
    );
  }

  function formFooterAgendar() {
    return $(
      '<div class="flex items-center justify-end gap-2">' +
        '<button type="button" class="drawer-cancel px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>' +
        '<button type="button" class="drawer-publish-now px-4 py-2 rounded-lg text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors">Publicar agora</button>' +
        '<button type="button" class="drawer-save px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors">Agendar post</button>' +
      '</div>'
    );
  }

  function readForm() {
    var data = {};
    $('#form-post').serializeArray().forEach(function (f) { data[f.name] = f.value; });
    data.cliente_id = Number(data.cliente_id);
    return data;
  }

  function bindFormActions(onSchedule, onPublishNow) {
    $(document).off('click.postform').on('click.postform', '.drawer-cancel', function () { Drawer.close(); });
    $(document).off('click.postsave').on('click.postsave', '.drawer-save', onSchedule);
    $(document).off('click.postpublish').on('click.postpublish', '.drawer-publish-now', onPublishNow);
  }

  function openCreateDrawer(presetDate) {
    Drawer.open({
      title: 'Agendar post',
      subtitle: 'Instagram Graph API',
      width: 'md',
      body: postFormBody({}, presetDate),
      footer: formFooterAgendar(),
    });
    bindFormActions(
      function () {
        var data = readForm();
        if (!data.conteudo || !data.cliente_id || !data.data_agendada) { Toast.error('Campos obrigatórios', 'Preencha cliente, conteúdo e data.'); return; }
        var nextId = Math.max.apply(null, MOCK.posts.map(function (p) { return p.id; })) + 1;
        MOCK.posts.push({ id: nextId, plataforma: 'Instagram', midia_url: 'https://picsum.photos/seed/post' + nextId + '/480/480', status: 'agendado', post_id_plataforma: '', engajamento: null, cliente_id: data.cliente_id, conteudo: data.conteudo, data_agendada: data.data_agendada });
        Drawer.close();
        renderAll();
        Toast.success('Post agendado', 'Publicação agendada com sucesso.');
      },
      function () {
        var data = readForm();
        if (!data.conteudo || !data.cliente_id) { Toast.error('Campos obrigatórios', 'Preencha cliente e conteúdo antes de publicar.'); return; }
        var nextId = Math.max.apply(null, MOCK.posts.map(function (p) { return p.id; })) + 1;
        MOCK.posts.push({ id: nextId, plataforma: 'Instagram', midia_url: 'https://picsum.photos/seed/post' + nextId + '/480/480', status: 'publicado', post_id_plataforma: 'ig_' + (90000 + nextId), engajamento: { curtidas: 0, comentarios: 0, compartilhamentos: 0, alcance: 0 }, cliente_id: data.cliente_id, conteudo: data.conteudo, data_agendada: new Date().toISOString() });
        Drawer.close();
        renderAll();
        Toast.success('Post publicado', 'Sua publicação foi enviada ao Instagram agora.');
      }
    );
  }

  function openEditDrawer(id) {
    var post = MOCK.posts.find(function (p) { return p.id === id; });
    if (!post) return;
    Drawer.open({
      title: 'Editar post',
      subtitle: 'Instagram Graph API',
      width: 'md',
      body: postFormBody(post),
      footer: formFooterAgendar(),
    });
    bindFormActions(
      function () {
        var data = readForm();
        $.extend(post, data);
        Drawer.close();
        renderAll();
        Toast.success('Post atualizado', 'Alterações salvas com sucesso.');
      },
      function () {
        $.extend(post, readForm(), { status: 'publicado' });
        Drawer.close();
        renderAll();
        Toast.success('Post publicado', 'Sua publicação foi enviada ao Instagram agora.');
      }
    );
  }

  function cancelPost(id) {
    var post = MOCK.posts.find(function (p) { return p.id === id; });
    if (!post) return;
    Modal.confirm({
      title: 'Cancelar agendamento?',
      message: 'O post deixará de ser publicado automaticamente na data agendada.',
      variant: 'danger',
      confirmText: 'Cancelar post',
      cancelText: 'Voltar',
      onConfirm: function () {
        MOCK.posts = MOCK.posts.filter(function (p) { return p.id !== id; });
        renderAll();
        Toast.success('Agendamento cancelado', 'O post foi removido do calendário.');
      },
    });
  }

  function openDrilldown(id) {
    var post = MOCK.posts.find(function (p) { return p.id === id; });
    if (!post) return;
    var cliente = MockUtil.getCliente(post.cliente_id);
    var eng = post.engajamento;

    var body = $(
      '<div class="grid grid-cols-[220px_1fr] gap-6">' +
        '<img src="' + post.midia_url + '" class="w-full rounded-xl object-cover aspect-square" alt="">' +
        '<div>' +
          '<div class="flex items-center justify-between mb-2">' +
            '<p class="text-sm font-medium text-slate-800">' + (cliente ? cliente.nome : '') + '</p>' +
            statusPill(post.status) +
          '</div>' +
          '<p class="text-sm text-slate-600 leading-relaxed mb-4">' + post.conteudo + '</p>' +
          '<p class="text-xs text-slate-400 mb-4"><i class="bi bi-calendar3"></i> ' + Fmt.date(post.data_agendada, true) + '</p>' +
          (eng ?
            '<div class="grid grid-cols-4 gap-2">' +
              ['Curtidas|' + Fmt.number(eng.curtidas), 'Comentários|' + Fmt.number(eng.comentarios), 'Compart.|' + Fmt.number(eng.compartilhamentos), 'Alcance|' + Fmt.number(eng.alcance)].map(function (s) {
                var parts = s.split('|');
                return '<div class="bg-slate-50 rounded-lg p-3 text-center"><p class="text-[11px] text-slate-400">' + parts[0] + '</p><p class="text-sm font-semibold text-slate-800 mt-0.5">' + parts[1] + '</p></div>';
              }).join('') +
            '</div>' :
            '<p class="text-xs text-slate-400 italic">Métricas de engajamento disponíveis após a publicação.</p>') +
        '</div>' +
      '</div>'
    );

    Drawer.open({ title: 'Detalhes do post', width: 'lg', body: body });
  }

  $(function () {
    renderCalendar();

    $('#btn-novo-post').on('click', function () { openCreateDrawer(); });

    $('.view-toggle-btn').on('click', function () {
      $('.view-toggle-btn').removeClass('active');
      $(this).addClass('active');
      var view = $(this).data('view');
      $('#view-calendar').toggleClass('hidden', view !== 'calendar');
      $('#view-list').toggleClass('hidden', view !== 'list');
      if (view === 'calendar') { renderCalendar(); } else { renderList(); }
    });

    $('#tabela-posts-body').on('click', '.btn-edit-post', function (e) { e.stopPropagation(); openEditDrawer(Number($(this).data('id'))); });
    $('#tabela-posts-body').on('click', '.btn-cancel-post', function (e) { e.stopPropagation(); cancelPost(Number($(this).data('id'))); });
    $('#tabela-posts-body').on('click', 'tr[data-post-row]', function () { openDrilldown(Number($(this).data('post-row'))); });

    $(document).on('mkops:cliente-changed', renderAll);
  });
})(jQuery);
