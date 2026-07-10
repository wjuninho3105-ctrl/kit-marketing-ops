/**
 * Tabs — utilitário leve para abas dentro de drawers.
 * Markup esperado dentro de $scope:
 *   <button data-tab-target="visao-geral" class="tab-trigger">Visão geral</button>
 *   <div data-tab-panel="visao-geral">...</div>
 * Uso: Tabs.init($scope) — ativa a primeira aba automaticamente.
 */
(function (root, $) {
  function init($scope) {
    var $triggers = $scope.find('[data-tab-target]');
    var $panels = $scope.find('[data-tab-panel]');

    function activate(key) {
      $triggers.each(function () {
        var $t = $(this);
        var active = $t.data('tab-target') === key;
        $t.toggleClass('tab-trigger--active', active);
      });
      $panels.each(function () {
        var $p = $(this);
        $p.toggleClass('hidden', $p.data('tab-panel') !== key);
      });
    }

    $triggers.off('click.tabs').on('click.tabs', function () {
      activate($(this).data('tab-target'));
    });

    if ($triggers.length) activate($triggers.first().data('tab-target'));
  }

  root.Tabs = { init: init };
})(window, jQuery);
