# Page override — Product listing / search (`/products`)

* Page head on sand: breadcrumb → h1 (category, search query, offer or «كل المنتجات») → live count
  (`role="status"`).
* Category chips (pill `.chip`): horizontal scroll on mobile with edge padding; wrap on desktop.
  Counts come from the API.
* Toolbar (one row on desktop, stacked on mobile): sort select, price range (applies on submit,
  validated), "offers only" toggle, reset link when anything differs from defaults.
* Grid: 2 → 3 → 4 columns, row gap 32px on desktop.
* Pagination: numbered pills + previous/next, "showing X–Y of N".
* Empty state: icon tile + one sentence + "show all products" secondary button.
* Search also lists matching routines above products (existing behaviour).
