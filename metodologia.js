const elements = {
  methodRows: document.querySelector("#methodRows"),
  methodCommunities: document.querySelector("#methodCommunities"),
  methodCategories: document.querySelector("#methodCategories"),
  methodSources: document.querySelector("#methodSources"),
  sourceTableBody: document.querySelector("#sourceTableBody"),
  contactLinks: document.querySelectorAll(".js-contact-email"),
};

async function loadData() {
  const response = await fetch("./data/site-data.json");
  if (!response.ok) {
    throw new Error("No se pudo cargar site-data.json");
  }
  return response.json();
}

function renderStats(payload) {
  elements.methodRows.textContent = `${payload.meta.rowCount}`;
  elements.methodCommunities.textContent = `${payload.meta.communityCount}`;
  elements.methodCategories.textContent = `${payload.meta.categoryCount}`;
  elements.methodSources.textContent = `${payload.sources.length}`;
}

function renderSources(payload) {
  if (!payload.sources.length) {
    elements.sourceTableBody.innerHTML = `
      <tr>
        <td colspan="4">No se han encontrado fuentes públicas cargadas.</td>
      </tr>
    `;
    return;
  }

  elements.sourceTableBody.innerHTML = payload.sources
    .map((source) => {
      const years = source.years.join(", ");
      return `
        <tr>
          <td>
            <strong>${source.community_label}</strong>
          </td>
          <td>${years}</td>
          <td>
            <strong>${source.category_count} categorías visibles</strong>
            <small>${source.row_count} observaciones del atlas construidas con esta fuente</small>
          </td>
          <td><a class="source-link" href="${source.href}" target="_blank" rel="noreferrer">Abrir documento fuente</a></td>
        </tr>
      `;
    })
    .join("");
}

function wireContactLinks() {
  if (!elements.contactLinks.length) {
    return;
  }

  const user = ["dperez", "tr"].join("");
  const host = ["gmail", "com"].join(".");
  const email = `${user}@${host}`;

  elements.contactLinks.forEach((link) => {
    link.href = `mailto:${email}`;
    link.textContent = email;
    link.setAttribute("aria-label", `Escribir a ${email}`);
  });
}

async function init() {
  try {
    const payload = await loadData();
    renderStats(payload);
    renderSources(payload);
    wireContactLinks();
  } catch (error) {
    elements.sourceTableBody.innerHTML = `
      <tr>
        <td colspan="4">No se pudieron cargar las fuentes oficiales del atlas.</td>
      </tr>
    `;
    console.error(error);
  }
}

init();
