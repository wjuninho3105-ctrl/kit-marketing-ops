# MarketingOps — Mockup de Front-end (Fase 1)

Mockup navegável da plataforma interna de Marketing Ops, para uso da equipe em múltiplos projetos e clientes. Cobre apenas a **Fase 1** especificada em `KIT MKT.docx`: validação de navegação e fluxo de UX/UI, sem integração com backend real (Fase 2, em Python + SQLite, é um projeto separado e posterior).

## Como abrir o mockup

As páginas usam `$.get()`/`.load()` (jQuery) para injetar a sidebar e o topbar, e por isso **precisam ser servidas por HTTP** — abrir os arquivos `.html` direto do disco (`file://`) faz o navegador bloquear essas requisições por CORS.

Qualquer servidor estático funciona. Neste projeto foi incluído um servidor mínimo em PowerShell (não depende de Node/Python instalados):

```
powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1 -Port 8080
```

Depois acesse `http://localhost:8080/login.html`.

Se preferir, qualquer alternativa serve: `npx serve`, `python -m http.server`, extensão "Live Server" do VS Code, etc.

## Stack utilizada

- **HTML estático multi-página** — sem build step, sem framework de front-end.
- **Tailwind CSS** (via CDN) — layout, espaçamento, tipografia, cores.
- **Bootstrap 5** — apenas o **CSS** (grid `row/col-*` e componentes de formulário `form-control`/`form-select`) é carregado, usado nos formulários dentro dos drawers. O **JS do Bootstrap não é usado**: drawers, modais e toasts são componentes próprios (ver abaixo), conforme exigido no briefing ("proibido `alert()`/`confirm()` nativos").
- **jQuery** — toda a navegação e interatividade.
- **Dados fake** em `assets/js/data/*.js` — simulam o modelo de dados da Seção 4.3 do briefing (clientes, campanhas, posts, tarefas, relatórios). Nada é persistido; um reload da página restaura os dados originais.

### Bibliotecas de terceiros (todas gratuitas / MIT — nenhuma aprovação de custo necessária)

| Biblioteca | Uso | Licença |
|---|---|---|
| [Chart.js](https://www.chartjs.org/) | Gráficos (dashboard, campanhas, relatórios) | MIT |
| [DataTables](https://datatables.net/) | Busca/paginação nas tabelas | MIT |
| [FullCalendar](https://fullcalendar.io/) (core, sem plugins premium) | Calendário de posts | MIT |
| [jQuery UI](https://jqueryui.com/) (apenas Sortable) | Drag-and-drop do Kanban de tarefas | MIT |
| [Bootstrap Icons](https://icons.getbootstrap.com/) | Ícones | MIT |
| [Google Fonts — Inter](https://fonts.google.com/specimen/Inter) | Tipografia (texto corrido) | Open Font License |
| [Google Fonts — Poppins](https://fonts.google.com/specimen/Poppins) | Tipografia (títulos/logo, substituto gratuito de Mundial DemiBold/Owners Bold) | Open Font License |

> Nota: o CDN `cdn.tailwindcss.com` usado aqui é o modo "Play" do Tailwind, indicado para prototipagem — antes de ir para produção real, compilar via Tailwind CLI/PostCSS.

## Identidade de marca (Manual da Marca — KIT)

O mockup segue a paleta e as regras de uso extraídas de `Manual da Marca - KIT.pdf` (pasta `Plano Comercial`), definidas em `assets/js/tailwind-config.js`:

| Token | Hex | Papel no manual |
|---|---|---|
| `brand-600` | `#CC1505` | Vermelho KIT — cor principal, usada em botões, links, estado ativo da navegação, foco e gráficos |
| `ink` | `#100E0E` | Preto KIT — textos de alta ênfase |
| `paper` | `#F4F1F1` | Branco KIT — fundo geral da aplicação |
| `accent-teal` | `#06C2CC` | Estratégia Serena (paleta "Papelaria") — usada como acento secundário (ex.: status "agendado") |
| `accent-yellow` | `#F2C94C` | Amarelo Faísca (paleta "Papelaria") — usada como acento secundário em gráficos |

Regras do manual respeitadas: combinações de cor aprovadas (fundo vermelho → texto branco/preto; fundo branco → texto vermelho/preto), e cores de status/alerta (sucesso, aviso, erro) mantidas em tons semânticos convencionais para não se confundirem com o vermelho institucional de ações primárias.

**Sobre a tipografia — atenção, fontes pagas identificadas:** o manual define **Owners Bold** (logotipo), **Mundial DemiBold** (tipografia primária/títulos) e **Azo Sans Regular** (tipografia secundária/texto corrido). Nenhuma delas está disponível em CDNs gratuitos (Google Fonts) — são fontes comerciais. Conforme instruído, **não usei nenhuma fonte paga sem aprovação prévia**: substitui por equivalentes gratuitas visualmente próximas — **Poppins** (títulos, no lugar de Mundial DemiBold) e **Inter**, já usada no projeto (texto corrido, no lugar de Azo Sans Regular). Se a equipe tiver os arquivos licenciados das fontes originais, é só me avisar para eu trocar.

**Sobre a logo:** a logo oficial (páginas 20–21 do manual) é o wordmark "KIT" envolvido por uma elipse vermelha dinâmica de espessura variável — em fundo claro, letras pretas; em fundo escuro, letras brancas. Como o manual não acompanha o arquivo vetorial, a logo usada no mockup é uma **réplica em SVG inline** (anel elíptico `#CC1505` + "KIT" em Poppins ExtraBold), presente em `partials/sidebar.html` e `login.html`, respeitando as regras do manual: sem contornos, sem aplicação dentro de formas, sem rotação dos componentes e com redução limitada (a versão colapsada da sidebar mantém a logo íntegra em tamanho reduzido). **Substituir pelo arquivo oficial** (SVG/PNG exportado do vetor original em Owners Bold) assim que o marketing disponibilizar — basta trocar o bloco `<svg>` nos dois arquivos.

Para conferir telas contra o manual sem sair do navegador, use o inspetor de desenvolvimento: sirva a pasta do manual (`powershell -File tools/serve.ps1 -Port 8081 -Root "C:\...\Plano Comercial"`, já configurado em `.claude/launch.json` como `brand-manual-inspect`) e abra `tools/pdf-inspector.html?src=http://localhost:8081/Manual%20da%20Marca%20-%20KIT.pdf&page=20`.

## Estrutura de pastas

```
login.html, dashboard.html, clientes.html, campanhas.html,
posts.html, tarefas.html, relatorios.html      → páginas
partials/sidebar.html, partials/topbar.html    → injetados via layout.js
assets/css/app.css                              → tokens de tema, drawer/modal/toast, microanimações
assets/js/layout.js                             → sidebar/topbar, seletor de cliente, notificações, menu de conta
assets/js/components/                           → Drawer, Modal, Toast, Tabs, DataTable helper
assets/js/data/                                 → dados fake (clientes, campanhas, posts, tarefas, relatórios)
assets/js/pages/                                → lógica específica de cada tela
tools/serve.ps1                                  → servidor estático local (dev only)
```

## Padrões de UI implementados

- **Sidebar** expansível/colapsável (estado salvo em `localStorage`), com logo, navegação e realce da rota ativa.
- **Topbar** com seletor global de cliente ativo (filtra Dashboard/Campanhas/Posts/Tarefas/Relatórios), notificações e menu de conta (Minha conta / Suporte / Sair).
- **Drawer** (`assets/js/components/drawer.js`) para todo CRUD e drilldown, com largura variável (`sm`, `md`, `lg`, `xl`, `80` = 80% da tela).
- **Modal** (`assets/js/components/modal.js`) para confirmações e alertas — substitui integralmente `alert()`/`confirm()` nativos.
- **Toast** (`assets/js/components/toast.js`) para feedback não bloqueante de ações (sucesso/erro/aviso/info).

## O que este mockup não é

Não há autenticação real, persistência de dados ou chamadas a APIs — tudo é simulado em memória com `assets/js/data/*.js`. A integração com Meta Ads, Instagram Graph API etc. faz parte da Fase 2 (backend Python + SQLite), a ser especificada e desenvolvida separadamente, conforme a Seção 5 do documento de referência.
