const MAP_GEOJSON_URL = "./data/spain-ccaa.geojson";
const MAP_BASEMAP_URL = "https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png";
const MAP_BASEMAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>';

const MAP_META = {
  ES11: { community: "Galicia", abbr: "GAL" },
  ES12: { community: "Asturias", abbr: "AST" },
  ES13: { community: "Cantabria", abbr: "CNT" },
  ES21: { community: "País Vasco", abbr: "PVA" },
  ES22: { community: "Navarra", abbr: "NAV" },
  ES23: { community: "La Rioja", abbr: "RIO" },
  ES24: { community: "Aragón", abbr: "ARA" },
  ES30: { community: "Madrid", abbr: "MAD" },
  ES41: { community: "Castilla y León", abbr: "CYL" },
  ES42: { community: "Castilla-La Mancha", abbr: "CLM" },
  ES43: { community: "Extremadura", abbr: "EXT" },
  ES51: { community: "Cataluña", abbr: "CAT" },
  ES52: { community: "Comunidad Valenciana", abbr: "CVA" },
  ES53: { community: "Baleares", abbr: "BAL" },
  ES61: { community: "Andalucía", abbr: "AND" },
  ES62: { community: "Murcia", abbr: "MUR" },
  ES63: { community: "Ceuta", abbr: "CEU" },
  ES64: { community: "Melilla", abbr: "MEL" },
  ES70: { community: "Canarias", abbr: "CAN" },
};

const MAP_MAINLAND_IDS = new Set(Object.keys(MAP_META).filter((id) => !["ES70", "ES63", "ES64"].includes(id)));
const MAP_CANARIAS_IDS = new Set(["ES70"]);

const METRIC_OPTIONS = [
  { key: "retribucion_referencia_anual_eur", label: "Retribución anual comparable", shortLabel: "Anual comparable" },
  { key: "retribucion_total_anual_eur", label: "Total anual explícito", shortLabel: "Total anual explícito" },
  { key: "retribucion_fija_identificada_anual_eur", label: "Retribución fija identificada", shortLabel: "Fijo identificado" },
  { key: "sueldo_base_anual_eur", label: "Sueldo base anual", shortLabel: "Sueldo base" },
  { key: "complemento_destino_anual_eur", label: "Complemento de destino anual", shortLabel: "Comp. destino" },
  { key: "complemento_especifico_anual_eur", label: "Complemento específico anual", shortLabel: "Comp. específico" },
  { key: "productividad_fija_anual_eur", label: "Productividad fija anual", shortLabel: "Productividad fija" },
  { key: "productividad_variable_anual_eur", label: "Variable explícita anual", shortLabel: "Variable explícita" },
  { key: "componentes_fijos_no_clasificados_anual_eur", label: "Otros fijos anuales", shortLabel: "Otros fijos" },
];

const COVERAGE_LABELS = {
  total_explicito: "Total explícito",
  total_explicito_mas_variable_explicita: "Total explícito + variable aparte",
  total_con_variable_no_cuantificada: "Total con variable no cuantificada",
  fijo_reconstruido: "Fijo reconstruido",
  fijo_reconstruido_mas_variable_explicita: "Fijo reconstruido + variable explícita",
  fijo_reconstruido_con_variable_no_cuantificada: "Fijo reconstruido + variable no cuantificada",
  parcial_componentes: "Componentes parciales",
  solo_variable_explicita: "Solo variable explícita",
  sin_importe_usable: "Sin importe usable",
};

const BREAKDOWN_LABELS = {
  desglose_amplio: "Desglose amplio",
  desglose_parcial: "Desglose parcial",
  sin_desglose_componentes: "Sin desglose suficiente",
  solo_variable_explicita: "Solo variable explícita",
};

const METHOD_LABELS = {
  fijo_anual_reconstruido_sin_total_explicito: "Fijo anual reconstruido",
  total_anual_anualizado_desde_mensual: "Anualizado desde mensualidades",
  total_anual_literal_o_curado: "Total anual literal o curado",
  total_anual_reconstruido_desde_componentes: "Total anual reconstruido desde componentes",
  total_anual_referencia_oficial: "Referencia oficial visible",
  componentes_parciales_explicitos: "Componentes parciales explícitos",
};

const COMPONENTS = [
  { key: "sueldo_base_anual_eur", label: "Sueldo base", color: "#153b61" },
  { key: "complemento_destino_anual_eur", label: "Complemento de destino", color: "#2c567e" },
  { key: "complemento_especifico_anual_eur", label: "Complemento específico", color: "#4f84b4" },
  { key: "productividad_fija_anual_eur", label: "Productividad fija", color: "#6ba9d1" },
  { key: "productividad_variable_anual_eur", label: "Productividad variable", color: "#8fd0d6" },
  { key: "componentes_fijos_no_clasificados_anual_eur", label: "Otros fijos", color: "#f39b76" },
  { key: "trienio_anual_eur", label: "Trienio", color: "#b38fcb" },
  { key: "carrera_profesional_anual_eur", label: "Carrera profesional", color: "#f2c66d" },
];

const currencyFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

const state = {
  year: null,
  category: null,
  metric: "retribucion_referencia_anual_eur",
  selectedCommunity: null,
  tableScope: "community",
  tableSearch: "",
};

let store = null;
let territoryMap = null;
let territoryLayer = null;
let territoryBounds = null;
let territoryInsetMap = null;
let territoryInsetLayer = null;
let territoryInsetBounds = null;

const elements = {
  heroMedian: document.querySelector("#heroMedian"),
  heroRows: document.querySelector("#heroRows"),
  heroCommunities: document.querySelector("#heroCommunities"),
  heroCategories: document.querySelector("#heroCategories"),
  heroLedger: document.querySelector("#heroLedger"),
  yearSelect: document.querySelector("#yearSelect"),
  categorySelect: document.querySelector("#categorySelect"),
  metricSelect: document.querySelector("#metricSelect"),
  mapTitle: document.querySelector("#mapTitle"),
  mapSubtitle: document.querySelector("#mapSubtitle"),
  territoryCanvas: document.querySelector("#territoryCanvas"),
  territoryCanarias: document.querySelector("#territoryCanarias"),
  legend: document.querySelector("#legend"),
  statsGrid: document.querySelector("#statsGrid"),
  selectionCard: document.querySelector("#selectionCard"),
  rankingList: document.querySelector("#rankingList"),
  distributionStrip: document.querySelector("#distributionStrip"),
  distributionGrid: document.querySelector("#distributionGrid"),
  coveragePanel: document.querySelector("#coveragePanel"),
  breakdownTitle: document.querySelector("#breakdownTitle"),
  breakdownViz: document.querySelector("#breakdownViz"),
  breakdownMeta: document.querySelector("#breakdownMeta"),
  tableBody: document.querySelector("#tableBody"),
  tableSearch: document.querySelector("#tableSearch"),
  scopeCommunity: document.querySelector("#scopeCommunity"),
  scopeYear: document.querySelector("#scopeYear"),
  emptyStateTemplate: document.querySelector("#emptyStateTemplate"),
};

function formatCurrency(value) {
  return value == null ? "NA" : currencyFormatter.format(value);
}

function formatCompactCurrency(value) {
  if (value == null) {
    return "NA";
  }
  return `${decimalFormatter.format(value / 1000)}k €`;
}

function formatSignedCurrency(value) {
  if (value == null) {
    return "NA";
  }
  const prefix = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${prefix}${formatCurrency(Math.abs(value))}`;
}

function metricLabel(metricKey) {
  return METRIC_OPTIONS.find((metric) => metric.key === metricKey)?.label ?? metricKey;
}

function coverageLabel(value) {
  return COVERAGE_LABELS[value] ?? value ?? "NA";
}

function breakdownLabel(value) {
  return BREAKDOWN_LABELS[value] ?? value ?? "NA";
}

function methodLabel(value) {
  return METHOD_LABELS[value] ?? value ?? "NA";
}

function sourceLinkHtml(row, label = "Abrir documento fuente") {
  if (!row?.source_href) {
    return `<span class="muted">Fuente oficial no enlazada</span>`;
  }
  return `<a class="source-link" href="${row.source_href}" target="_blank" rel="noreferrer" onclick="event.stopPropagation()">${label}</a>`;
}

function cloneEmptyState() {
  return elements.emptyStateTemplate.content.firstElementChild.cloneNode(true);
}

function normalizeText(value) {
  return (value ?? "")
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function mean(values) {
  if (!values.length) {
    return null;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values) {
  if (!values.length) {
    return null;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }
  return sorted[middle];
}

function quantile(values, ratio) {
  if (!values.length) {
    return null;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * ratio;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) {
    return sorted[lower];
  }
  const weight = position - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getCategoryMeta(categoryId) {
  return store.meta.categories.find((category) => category.id === categoryId);
}

function getRowsByYear(year) {
  return store.rows.filter((row) => String(row.ano) === String(year));
}

function getComparisonRows() {
  return store.rows.filter(
    (row) =>
      String(row.ano) === String(state.year) &&
      row.categoria_estandar_puesto === state.category
  );
}

function getComparisonRowsWithMetric() {
  return getComparisonRows()
    .filter((row) => row[state.metric] != null)
    .sort((a, b) => (b[state.metric] ?? -Infinity) - (a[state.metric] ?? -Infinity));
}

function ensureSelectedCommunity(metricRows, allRows) {
  const fallbackPool = metricRows.length ? metricRows : allRows;
  if (!fallbackPool.length) {
    state.selectedCommunity = null;
    return;
  }

  const currentExists = allRows.some((row) => row.comunidad_autonoma === state.selectedCommunity);
  if (currentExists) {
    return;
  }
  state.selectedCommunity = fallbackPool[0].comunidad_autonoma;
}

function getDetailRow(rows) {
  if (!rows.length || !state.selectedCommunity) {
    return rows[0] ?? null;
  }
  return rows.find((row) => row.comunidad_autonoma === state.selectedCommunity) ?? rows[0] ?? null;
}

function getSelectedCommunityRows() {
  if (!state.selectedCommunity) {
    return [];
  }
  return getRowsByYear(state.year)
    .filter((row) => row.comunidad_autonoma === state.selectedCommunity)
    .sort((a, b) => (a.orden_categoria ?? 999) - (b.orden_categoria ?? 999));
}

function getTableRows() {
  const baseRows =
    state.tableScope === "community" ? getSelectedCommunityRows() : getRowsByYear(state.year);
  const query = normalizeText(state.tableSearch);
  const filtered = !query
    ? baseRows
    : baseRows.filter((row) => {
        const haystack = [
          row.comunidad_autonoma,
          row.categoria_label_es,
          row.categoria_estandar_puesto,
          row.denominacion_original_puesto,
        ]
          .map(normalizeText)
          .join(" ");
        return haystack.includes(query);
      });

  if (state.tableScope === "community") {
    return filtered;
  }
  return filtered.sort((a, b) => {
    const diff = (b[state.metric] ?? b.retribucion_referencia_anual_eur ?? -Infinity) -
      (a[state.metric] ?? a.retribucion_referencia_anual_eur ?? -Infinity);
    if (diff !== 0) {
      return diff;
    }
    return (a.orden_categoria ?? 999) - (b.orden_categoria ?? 999);
  });
}

function computeStats(rows) {
  const values = rows.map((row) => row[state.metric]).filter((value) => value != null);
  if (!values.length) {
    return null;
  }
  return {
    count: values.length,
    mean: mean(values),
    median: median(values),
    min: Math.min(...values),
    max: Math.max(...values),
    p25: quantile(values, 0.25),
    p75: quantile(values, 0.75),
    gap: Math.max(...values) - Math.min(...values),
  };
}

function createLedgerItem(value, label) {
  const item = document.createElement("div");
  item.className = "ledger-item";
  item.innerHTML = `<strong>${value}</strong><span>${label}</span>`;
  return item;
}

function renderHero() {
  const latestYear = Math.max(...store.meta.years);
  const latestRows = getRowsByYear(latestYear)
    .map((row) => row.retribucion_referencia_anual_eur)
    .filter((value) => value != null);

  elements.heroMedian.textContent = latestRows.length ? formatCompactCurrency(median(latestRows)) : "NA";
  elements.heroRows.textContent = `${store.meta.rowCount} observaciones`;
  elements.heroCommunities.textContent = `${store.meta.communityCount} CCAA`;
  elements.heroCategories.textContent = `${store.meta.categoryCount} categorías`;

  elements.heroLedger.replaceChildren(
    createLedgerItem(store.meta.rowCount, "observaciones trazables"),
    createLedgerItem(store.meta.communityCount, "comunidades con datos"),
    createLedgerItem(store.meta.categoryCount, "categorías armonizadas"),
    createLedgerItem(`${Math.round(store.meta.explicitTotalRatio * 100)}%`, "observaciones con total explícito")
  );
}

function populateFilters() {
  elements.yearSelect.innerHTML = store.meta.years
    .slice()
    .sort((a, b) => b - a)
    .map((year) => `<option value="${year}">${year}</option>`)
    .join("");

  elements.categorySelect.innerHTML = store.meta.categories
    .map((category) => `<option value="${category.id}">${category.label}</option>`)
    .join("");

  elements.metricSelect.innerHTML = METRIC_OPTIONS.map(
    (metric) => `<option value="${metric.key}">${metric.shortLabel ?? metric.label}</option>`
  ).join("");

  state.year = String(Math.max(...store.meta.years));
  state.category = "medico_especialista";

  elements.yearSelect.value = state.year;
  elements.categorySelect.value = state.category;
  elements.metricSelect.value = state.metric;
}

function colorForValue(value, min, max) {
  if (value == null) {
    return "rgba(255,255,255,0.54)";
  }
  const ratio = min === max ? 0.78 : clamp((value - min) / (max - min), 0, 1);
  const hue = 208;
  const saturation = 42 + ratio * 24;
  const lightness = 92 - ratio * 46;
  return `hsl(${hue} ${saturation}% ${lightness}%)`;
}

function featureMetaFromId(nutsId) {
  return {
    nutsId,
    ...(MAP_META[nutsId] ?? {
      community: nutsId ?? "NA",
      abbr: (nutsId ?? "NA").slice(-3),
    }),
  };
}

function describeRegion(meta, value) {
  return value != null
    ? `${meta.community}: ${formatCurrency(value)}`
    : `${meta.community}: sin datos con la métrica actual`;
}

function getFeatureState(feature, rowMap) {
  const meta = featureMetaFromId(feature?.properties?.NUTS_ID);
  const row = rowMap.get(meta.community) ?? null;
  const hasData = Boolean(row && row[state.metric] != null);
  const value = hasData ? row[state.metric] : null;
  const selected = Boolean(row && row.comunidad_autonoma === state.selectedCommunity);
  return { meta, row, hasData, value, selected };
}

function featureStyle(featureState, stats, emphasized = false) {
  return {
    color: featureState.selected
      ? "#f86a4a"
      : emphasized
        ? "rgba(16, 35, 58, 0.42)"
        : "rgba(16, 35, 58, 0.18)",
    weight: featureState.selected ? 3 : emphasized ? 2.1 : 1.4,
    fillColor: colorForValue(featureState.value, stats?.min ?? 0, stats?.max ?? 0),
    fillOpacity: featureState.hasData ? (featureState.selected ? 0.96 : emphasized ? 0.9 : 0.82) : 0.42,
    className: `atlas-region${featureState.hasData ? " is-interactive" : " is-empty"}`,
    dashArray: featureState.hasData ? null : "2 6",
  };
}

function mapTooltipHtml(featureState) {
  const metricText = featureState.value != null
    ? `${metricLabel(state.metric)} · ${formatCurrency(featureState.value)}`
    : "Sin dato visible con la métrica actual";
  const coverageText = featureState.row
    ? coverageLabel(featureState.row.cobertura_retributiva)
    : "Sin dato visible";
  return `
    <strong>${featureState.meta.community}</strong>
    <span>${metricText}</span>
    <span>${coverageText}</span>
  `;
}

function syncLayerAccessibility(layer, featureState) {
  const element = layer.getElement?.();
  if (!element) {
    return;
  }
  element.setAttribute("aria-label", describeRegion(featureState.meta, featureState.value));
  element.setAttribute("role", featureState.hasData ? "button" : "img");
  element.setAttribute("tabindex", featureState.hasData ? "0" : "-1");
  if (!featureState.hasData) {
    return;
  }
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      state.selectedCommunity = featureState.meta.community;
      render();
    }
  });
}

function getFeatureCollection(ids) {
  return {
    type: "FeatureCollection",
    features: store.mapGeojson.features.filter((feature) => ids.has(feature?.properties?.NUTS_ID)),
  };
}

function createMapLayer(featureCollection, rowMap, stats) {
  return window.L.geoJSON(featureCollection, {
    style: (feature) => featureStyle(getFeatureState(feature, rowMap), stats, false),
    onEachFeature: (feature, layer) => {
      layer.bindTooltip(mapTooltipHtml(getFeatureState(feature, rowMap)), {
        sticky: true,
        direction: "top",
        className: "atlas-tooltip",
        opacity: 1,
      });

      layer.on("mouseover", () => {
        const nextState = getFeatureState(feature, rowMap);
        layer.setStyle(featureStyle(nextState, stats, true));
        if (nextState.hasData && !nextState.selected) {
          layer.bringToFront();
        }
      });

      layer.on("mouseout", () => {
        layer.setStyle(featureStyle(getFeatureState(feature, rowMap), stats, false));
      });

      layer.on("click", () => {
        const nextState = getFeatureState(feature, rowMap);
        if (!nextState.hasData) {
          return;
        }
        state.selectedCommunity = nextState.meta.community;
        render();
      });

      layer.on("add", () => {
        syncLayerAccessibility(layer, getFeatureState(feature, rowMap));
      });
    },
  });
}

function initTerritoryMap() {
  if (territoryMap || typeof window === "undefined" || !window.L) {
    return;
  }

  territoryMap = window.L.map(elements.territoryCanvas, {
    zoomControl: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    tap: true,
    dragging: true,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    attributionControl: true,
  });

  window.L.control.zoom({ position: "topright" }).addTo(territoryMap);
  territoryMap.attributionControl.setPrefix(false);

  window.L.tileLayer(MAP_BASEMAP_URL, {
    subdomains: "abcd",
    minZoom: 4,
    maxZoom: 9,
    noWrap: true,
    attribution: MAP_BASEMAP_ATTRIBUTION,
  }).addTo(territoryMap);
}

function initTerritoryInsetMap() {
  if (territoryInsetMap || typeof window === "undefined" || !window.L) {
    return;
  }

  territoryInsetMap = window.L.map(elements.territoryCanarias, {
    zoomControl: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    dragging: false,
    tap: true,
    attributionControl: false,
  });

  window.L.tileLayer(MAP_BASEMAP_URL, {
    subdomains: "abcd",
    minZoom: 4,
    maxZoom: 9,
    noWrap: true,
    attribution: MAP_BASEMAP_ATTRIBUTION,
  }).addTo(territoryInsetMap);
}

function resetTerritoryView() {
  if (!territoryMap || !territoryBounds?.isValid()) {
    return;
  }
  territoryMap.invalidateSize(false);
  territoryMap.fitBounds(territoryBounds.pad(0.12), {
    animate: false,
    padding: [18, 18],
  });
}

function resetTerritoryInsetView() {
  if (!territoryInsetMap || !territoryInsetBounds?.isValid()) {
    return;
  }
  territoryInsetMap.invalidateSize(false);
  territoryInsetMap.fitBounds(territoryInsetBounds.pad(0.5), {
    animate: false,
    padding: [10, 10],
  });
}

function renderLeafletMap(rows, stats) {
  initTerritoryMap();
  initTerritoryInsetMap();
  if (!territoryMap || !territoryInsetMap) {
    throw new Error("No se pudo inicializar Leaflet");
  }

  const rowMap = new Map(rows.map((row) => [row.comunidad_autonoma, row]));
  if (territoryLayer) {
    territoryLayer.remove();
  }
  if (territoryInsetLayer) {
    territoryInsetLayer.remove();
  }

  territoryLayer = createMapLayer(getFeatureCollection(MAP_MAINLAND_IDS), rowMap, stats).addTo(territoryMap);
  territoryInsetLayer = createMapLayer(getFeatureCollection(MAP_CANARIAS_IDS), rowMap, stats).addTo(territoryInsetMap);

  territoryBounds = territoryLayer.getBounds();
  territoryInsetBounds = territoryInsetLayer.getBounds();
  if (territoryBounds?.isValid()) {
    territoryMap.setMaxBounds(territoryBounds.pad(0.45));
    window.requestAnimationFrame(() => resetTerritoryView());
  }
  if (territoryInsetBounds?.isValid()) {
    window.requestAnimationFrame(() => resetTerritoryInsetView());
  }
}

function renderMap(comparisonRows, stats) {
  const categoryMeta = getCategoryMeta(state.category);
  elements.mapTitle.textContent = categoryMeta?.label ?? "Comparativa territorial";
  elements.mapSubtitle.textContent = `${comparisonRows.length} comunidades con dato visible · ${state.year} · ${metricLabel(state.metric)} · mapa real interactivo`;

  renderLeafletMap(comparisonRows, stats);

  if (!stats) {
    elements.legend.innerHTML = `
      <span class="legend__value">Sin escala activa</span>
      <div class="legend__bar" aria-hidden="true"></div>
      <span class="legend__value">NA</span>
      <button class="legend__reset" data-map-reset type="button">Recentrar</button>
    `;
    elements.legend.querySelector("[data-map-reset]")?.addEventListener("click", resetTerritoryView);
    return;
  }

  elements.legend.innerHTML = `
    <span class="legend__value">${formatCompactCurrency(stats.min)}</span>
    <div class="legend__bar" aria-hidden="true"></div>
    <span class="legend__value">${formatCompactCurrency(stats.max)}</span>
    <button class="legend__reset" data-map-reset type="button">Recentrar</button>
  `;
  elements.legend.querySelector("[data-map-reset]")?.addEventListener("click", resetTerritoryView);
}

function renderStats(stats) {
  if (!stats) {
    elements.statsGrid.replaceChildren(cloneEmptyState());
    return;
  }
  const cards = [
    { label: "Comunidades con dato", value: `${stats.count}` },
    { label: "Media", value: formatCurrency(stats.mean) },
    { label: "Mediana", value: formatCurrency(stats.median) },
    { label: "Brecha max-min", value: formatCurrency(stats.gap) },
  ];

  const fragment = document.createDocumentFragment();
  cards.forEach((card) => {
    const element = document.createElement("div");
    element.className = "stat-card";
    element.innerHTML = `<span>${card.label}</span><strong>${card.value}</strong>`;
    fragment.append(element);
  });
  elements.statsGrid.replaceChildren(fragment);
}

function renderSelectionCard(selectedRow, comparisonRows, stats) {
  if (!selectedRow) {
    elements.selectionCard.replaceChildren(cloneEmptyState());
    return;
  }

  const hasMetric = selectedRow[state.metric] != null && stats;
  const position = hasMetric
    ? comparisonRows.findIndex((row) => row.comunidad_autonoma === selectedRow.comunidad_autonoma) + 1
    : null;
  const deltaMedian = hasMetric ? selectedRow[state.metric] - stats.median : null;
  const deltaMean = hasMetric ? selectedRow[state.metric] - stats.mean : null;
  const headerBadge = hasMetric
    ? `<span class="badge badge--accent">#${position} de ${comparisonRows.length}</span>`
    : `<span class="badge badge--accent">Sin dato visible</span>`;
  const metricBlock = hasMetric
    ? `
      <div class="selection-card__value">${formatCurrency(selectedRow[state.metric])}</div>
      <div class="selection-card__meta">
        <span class="muted">${metricLabel(state.metric)}</span>
        <span class="muted">Diferencia frente a la mediana: ${formatSignedCurrency(deltaMedian)}</span>
        <span class="muted">Diferencia frente a la media: ${formatSignedCurrency(deltaMean)}</span>
      </div>
    `
    : `
      <div class="selection-card__value">Sin dato</div>
      <div class="selection-card__meta">
        <span class="muted">La métrica actual no aparece cerrada para esta observación.</span>
        <span class="muted">Referencia disponible: ${formatCurrency(selectedRow.retribucion_referencia_anual_eur)}</span>
      </div>
    `;

  const variableAside =
    selectedRow.productividad_variable_anual_eur != null
      ? `<br><span class="muted">Variable explícita aparte:</span> ${formatCurrency(selectedRow.productividad_variable_anual_eur)}`
      : "";

  elements.selectionCard.innerHTML = `
    <div class="selection-card__header">
      <div>
        <p class="eyebrow eyebrow--dark">Comunidad seleccionada</p>
        <h4>${selectedRow.comunidad_autonoma}</h4>
      </div>
      ${headerBadge}
    </div>
    ${metricBlock}
    <div class="badge-row">
      <span class="badge">${coverageLabel(selectedRow.cobertura_retributiva)}</span>
      <span class="badge">${breakdownLabel(selectedRow.grado_desglose_componentes)}</span>
      <span class="badge">${selectedRow.grupo_subgrupo_estandar ?? "NA"}</span>
    </div>
    <div class="selection-card__body">
      <strong>${selectedRow.categoria_label_es}</strong><br>
      ${selectedRow.denominacion_original_puesto}<br><br>
      <span class="muted">Fuente oficial:</span> ${sourceLinkHtml(selectedRow, "Abrir documento fuente")}<br>
      <span class="muted">Método:</span> ${methodLabel(selectedRow.metodo_importe_principal)}${variableAside}
    </div>
  `;
}

function renderRanking(rows, stats) {
  if (!rows.length || !stats) {
    elements.rankingList.replaceChildren(cloneEmptyState());
    return;
  }

  const fragment = document.createDocumentFragment();
  rows.forEach((row, index) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = `ranking-item${row.comunidad_autonoma === state.selectedCommunity ? " is-selected" : ""}`;
    const size = stats.max === 0 ? 0 : (row[state.metric] / stats.max) * 100;
    item.innerHTML = `
      <span class="ranking-item__index">${index + 1}</span>
      <span class="ranking-item__label">
        <strong>${row.comunidad_autonoma}</strong>
        <span>${coverageLabel(row.cobertura_retributiva)}</span>
        <span class="ranking-item__bar"><span style="--size: ${size}%"></span></span>
      </span>
      <span class="ranking-item__value">${formatCurrency(row[state.metric])}</span>
    `;
    item.addEventListener("click", () => {
      state.selectedCommunity = row.comunidad_autonoma;
      render();
    });
    fragment.append(item);
  });

  elements.rankingList.replaceChildren(fragment);
}

function renderDistribution(rows, stats) {
  if (!rows.length || !stats) {
    elements.distributionStrip.replaceChildren(cloneEmptyState());
    elements.distributionGrid.replaceChildren();
    elements.coveragePanel.replaceChildren();
    return;
  }

  const track = document.createElement("div");
  track.className = "distribution-strip__track";
  rows.forEach((row) => {
    const dot = document.createElement("span");
    dot.className = `distribution-strip__dot${row.comunidad_autonoma === state.selectedCommunity ? " is-selected" : ""}`;
    const ratio =
      stats.max === stats.min ? 50 : ((row[state.metric] - stats.min) / (stats.max - stats.min)) * 100;
    dot.style.left = `${ratio}%`;
    dot.title = `${row.comunidad_autonoma}: ${formatCurrency(row[state.metric])}`;
    track.append(dot);
  });

  elements.distributionStrip.replaceChildren(
    Object.assign(document.createElement("span"), {
      className: "legend__value",
      textContent: formatCompactCurrency(stats.min),
    }),
    track,
    Object.assign(document.createElement("span"), {
      className: "legend__value",
      textContent: formatCompactCurrency(stats.max),
    })
  );

  const blocks = [
    { label: "Media", value: formatCurrency(stats.mean) },
    { label: "Mediana", value: formatCurrency(stats.median) },
    { label: "P25", value: formatCurrency(stats.p25) },
    { label: "P75", value: formatCurrency(stats.p75) },
    { label: "IQR", value: formatCurrency(stats.p75 - stats.p25) },
    { label: "Brecha", value: formatCurrency(stats.gap) },
  ];
  elements.distributionGrid.innerHTML = blocks
    .map(
      (block) => `
        <div class="stat-card">
          <span>${block.label}</span>
          <strong>${block.value}</strong>
        </div>
      `
    )
    .join("");

  const coverageCounts = rows.reduce((acc, row) => {
    const key = row.cobertura_retributiva ?? "sin_importe_usable";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const selectedRow = rows.find((row) => row.comunidad_autonoma === state.selectedCommunity) ?? null;
  const selectedPosition = selectedRow
    ? rows.findIndex((row) => row.comunidad_autonoma === state.selectedCommunity) + 1
    : null;

  elements.coveragePanel.innerHTML = `
    <div class="distribution-note">
      <strong>${selectedRow ? selectedRow.comunidad_autonoma : "Sin comunidad seleccionada"}</strong>
      <span>${
        selectedRow
          ? `Posición ${selectedPosition} de ${rows.length} · ${formatSignedCurrency(selectedRow[state.metric] - stats.median)} frente a la mediana`
          : "Selecciona una comunidad para ver su posición relativa"
      }</span>
    </div>
    <div class="coverage-chip-grid">
      ${Object.entries(coverageCounts)
        .sort((a, b) => b[1] - a[1])
        .map(
          ([key, count]) => `
            <div class="coverage-chip">
              <span>${coverageLabel(key)}</span>
              <strong>${count}</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function renderBreakdown(selectedRow) {
  if (!selectedRow) {
    elements.breakdownTitle.textContent = "Detalle retributivo";
    elements.breakdownViz.replaceChildren(cloneEmptyState());
    elements.breakdownMeta.replaceChildren();
    return;
  }

  elements.breakdownTitle.textContent = `${selectedRow.comunidad_autonoma} · ${selectedRow.categoria_label_es}`;

  const hasSeparateVariable =
    selectedRow.cobertura_retributiva === "total_explicito_mas_variable_explicita" &&
    selectedRow.productividad_variable_anual_eur != null;

  const parts = COMPONENTS.map((component) => ({
    ...component,
    value: selectedRow[component.key],
  }))
    .filter((component) => !(hasSeparateVariable && component.key === "productividad_variable_anual_eur"))
    .filter((component) => component.value != null && component.value > 0);

  const referenceValue = selectedRow.retribucion_referencia_anual_eur;
  const variableCallout = hasSeparateVariable
    ? `
      <div class="breakdown-aside">
        <span class="badge">Variable explícita aparte</span>
        <strong>${formatCurrency(selectedRow.productividad_variable_anual_eur)}</strong>
        <p>La fuente publica una cuantía variable máxima o adicional, pero la cifra principal del atlas la deja fuera para mantener la comparación homogénea.</p>
      </div>
    `
    : "";
  const canShowBreakdown =
    selectedRow.grado_desglose_componentes !== "sin_desglose_componentes" &&
    parts.length > 0 &&
    referenceValue != null;

  if (!canShowBreakdown) {
    elements.breakdownViz.innerHTML = `
      <div class="breakdown-card__title">
        <div>
          <p class="eyebrow eyebrow--dark">Importe principal</p>
          <h4>${selectedRow.categoria_label_es}</h4>
        </div>
        <span class="badge badge--accent">${breakdownLabel(selectedRow.grado_desglose_componentes)}</span>
      </div>
      <div class="breakdown-total">${formatCurrency(referenceValue)}</div>
      <p class="selection-card__body">
        Esta observación no tiene suficiente desglose anual homogéneo para pintar una estructura por componentes sin inducir a error.
        La cifra principal sigue siendo usable para comparación territorial.
      </p>
      ${variableCallout}
    `;
  } else {
    const totalShown = parts.reduce((sum, part) => sum + part.value, 0);
    const list = parts
      .map((part) => {
        const share = totalShown === 0 ? 0 : (part.value / totalShown) * 100;
        return `
          <div class="breakdown-row">
            <div class="breakdown-row__label">
              <span class="breakdown-row__swatch" style="background:${part.color}"></span>
              <span class="breakdown-row__title">${part.label}</span>
            </div>
            <strong>${formatCurrency(part.value)} · ${decimalFormatter.format(share)}%</strong>
          </div>
        `;
      })
      .join("");

    const segments = parts
      .map((part) => {
        const width = totalShown === 0 ? 0 : (part.value / totalShown) * 100;
        return `<span class="breakdown-bar__segment" style="width:${width}%;background:${part.color}"></span>`;
      })
      .join("");

    elements.breakdownViz.innerHTML = `
      <div class="breakdown-card__title">
        <div>
          <p class="eyebrow eyebrow--dark">Importe principal</p>
          <h4>${selectedRow.categoria_label_es}</h4>
        </div>
        <span class="badge badge--accent">${breakdownLabel(selectedRow.grado_desglose_componentes)}</span>
      </div>
      <div class="breakdown-total">${formatCurrency(referenceValue)}</div>
      <p class="selection-card__body">
        Lectura del componente anual identificado en la fuente. Cuando el total no existe de forma cerrada,
        el gráfico representa únicamente el desglose anual que sí puede sostenerse documentalmente.
      </p>
      <div class="breakdown-bar" aria-hidden="true">${segments}</div>
      <div class="breakdown-list">${list}</div>
      ${variableCallout}
    `;
  }

  elements.breakdownMeta.innerHTML = `
    <div class="breakdown-meta__grid">
      <div class="stat-card">
        <span>Cobertura</span>
        <strong>${coverageLabel(selectedRow.cobertura_retributiva)}</strong>
      </div>
      <div class="stat-card">
        <span>Método</span>
        <strong>${methodLabel(selectedRow.metodo_importe_principal)}</strong>
      </div>
      <div class="stat-card">
        <span>Grupo</span>
        <strong>${selectedRow.grupo_subgrupo_estandar ?? "NA"}</strong>
      </div>
      <div class="stat-card">
        <span>Fuente</span>
        <strong>Fuente oficial</strong>
        ${sourceLinkHtml(selectedRow, "Abrir documento fuente")}
      </div>
    </div>
    <div class="breakdown-meta__notes">
      <strong>Páginas:</strong> ${selectedRow.paginas_fuente}<br><br>
      ${selectedRow.notas ?? "Sin nota metodológica adicional."}
    </div>
  `;
}

function renderTable(tableRows) {
  if (!tableRows.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 7;
    cell.append(cloneEmptyState());
    row.append(cell);
    elements.tableBody.replaceChildren(row);
    return;
  }

  const fragment = document.createDocumentFragment();
  tableRows.forEach((row) => {
    const tr = document.createElement("tr");
    if (row.comunidad_autonoma === state.selectedCommunity && row.categoria_estandar_puesto === state.category) {
      tr.classList.add("is-selected");
    }
    const primaryValue = row[state.metric] ?? row.retribucion_referencia_anual_eur;
    const primaryLabel = row[state.metric] != null ? metricLabel(state.metric) : "Retribución anual comparable";
    tr.innerHTML = `
      <td>
        <div class="table-title">
          <strong>${row.comunidad_autonoma}</strong>
          <small>${row.denominacion_original_puesto}</small>
        </div>
      </td>
      <td>${row.ano}</td>
      <td>${row.categoria_label_es}</td>
      <td>
        <div class="table-title">
          <strong>${formatCurrency(primaryValue)}</strong>
          <small>${primaryLabel}</small>
        </div>
      </td>
      <td><span class="badge">${coverageLabel(row.cobertura_retributiva)}</span></td>
      <td><span class="badge">${breakdownLabel(row.grado_desglose_componentes)}</span></td>
      <td>
        <div class="table-title table-title--source">
          <strong>Fuente oficial</strong>
          <small>${sourceLinkHtml(row, "Abrir documento fuente")}</small>
        </div>
      </td>
    `;
    tr.addEventListener("click", () => {
      state.selectedCommunity = row.comunidad_autonoma;
      state.category = row.categoria_estandar_puesto;
      elements.categorySelect.value = state.category;
      render();
    });
    fragment.append(tr);
  });
  elements.tableBody.replaceChildren(fragment);
}

function render() {
  const comparisonAllRows = getComparisonRows();
  const comparisonRows = getComparisonRowsWithMetric();
  ensureSelectedCommunity(comparisonRows, comparisonAllRows);
  const selectedRow = getDetailRow(comparisonAllRows);
  const stats = computeStats(comparisonRows);
  const tableRows = getTableRows();

  renderMap(comparisonRows, stats);
  renderStats(stats);
  renderSelectionCard(selectedRow, comparisonRows, stats);
  renderRanking(comparisonRows, stats);
  renderDistribution(comparisonRows, stats);
  renderBreakdown(selectedRow);
  renderTable(tableRows);
}

function bindEvents() {
  elements.yearSelect.addEventListener("change", (event) => {
    state.year = event.target.value;
    state.selectedCommunity = null;
    render();
  });

  elements.categorySelect.addEventListener("change", (event) => {
    state.category = event.target.value;
    state.selectedCommunity = null;
    render();
  });

  elements.metricSelect.addEventListener("change", (event) => {
    state.metric = event.target.value;
    state.selectedCommunity = null;
    render();
  });

  elements.tableSearch.addEventListener("input", (event) => {
    state.tableSearch = event.target.value;
    renderTable(getTableRows());
  });

  elements.scopeCommunity.addEventListener("click", () => {
    state.tableScope = "community";
    elements.scopeCommunity.classList.add("is-active");
    elements.scopeYear.classList.remove("is-active");
    renderTable(getTableRows());
  });

  elements.scopeYear.addEventListener("click", () => {
    state.tableScope = "year";
    elements.scopeYear.classList.add("is-active");
    elements.scopeCommunity.classList.remove("is-active");
    renderTable(getTableRows());
  });
}

function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));
}

async function loadStore() {
  const [dataResponse, mapResponse] = await Promise.all([
    fetch("./data/site-data.json"),
    fetch(MAP_GEOJSON_URL),
  ]);
  if (!dataResponse.ok) {
    throw new Error("No se pudo cargar site-data.json");
  }
  if (!mapResponse.ok) {
    throw new Error("No se pudo cargar la cartografía de comunidades autónomas");
  }
  const [data, mapGeojson] = await Promise.all([
    dataResponse.json(),
    mapResponse.json(),
  ]);
  return {
    ...data,
    mapGeojson,
  };
}

async function init() {
  try {
    if (!window.L) {
      throw new Error("No se pudo cargar Leaflet");
    }
    store = await loadStore();
    populateFilters();
    bindEvents();
    renderHero();
    render();
    initReveal();
  } catch (error) {
    const fallback = cloneEmptyState();
    fallback.querySelector("strong").textContent = "No se pudo cargar el atlas.";
    fallback.querySelector("p").textContent = "Revisa que la carpeta docs/data contenga los ficheros generados.";
    document.querySelector("main").replaceChildren(fallback);
    console.error(error);
  }
}

init();
