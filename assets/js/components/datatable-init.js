/**
 * initDataTable — wrapper com config padrão do DataTables no idioma/estilo do projeto.
 * Uso: var table = initDataTable('#tabela-clientes', { columns: [...], data: [...] });
 */
(function (root, $) {
  function initDataTable(selector, options) {
    var defaults = {
      dom: '<"flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4"f>' +
           '<"overflow-x-auto"t>' +
           '<"flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4"ip>',
      pageLength: 8,
      lengthChange: false,
      ordering: true,
      autoWidth: false,
      language: {
        search: '',
        searchPlaceholder: 'Buscar...',
        info: 'Mostrando _START_–_END_ de _TOTAL_',
        infoEmpty: 'Nenhum registro',
        infoFiltered: '(filtrado de _MAX_ no total)',
        zeroRecords: 'Nenhum resultado encontrado',
        emptyTable: 'Sem dados disponíveis',
        paginate: { previous: '‹', next: '›' },
      },
    };
    var merged = $.extend(true, {}, defaults, options || {});
    var $el = $(selector);
    if ($.fn.DataTable.isDataTable($el)) {
      $el.DataTable().destroy();
      $el.empty();
    }
    var table = $el.DataTable(merged);
    $el.closest('.dataTables_wrapper').find('.dataTables_filter input').attr('placeholder', 'Buscar...');
    return table;
  }

  root.initDataTable = initDataTable;
})(window, jQuery);
