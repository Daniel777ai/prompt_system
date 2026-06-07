const state = {
  data: null,
  category: "ALL",
  type: "ALL",
  query: "",
  selectedId: null,
};

const els = {
  search: document.querySelector("#searchInput"),
  categoryList: document.querySelector("#categoryList"),
  roleList: document.querySelector("#roleList"),
  roleBlock: document.querySelector(".role-block"),
  roleResizeHandle: document.querySelector("#roleResizeHandle"),
  totalCount: document.querySelector("#totalCount"),
  resultCount: document.querySelector("#resultCount"),
  detailPanel: document.querySelector("#detailPanel"),
  metricTotal: document.querySelector("#metricTotal"),
  metricCategories: document.querySelector("#metricCategories"),
  metricImages: document.querySelector("#metricImages"),
  toast: document.querySelector("#toast"),
  content: document.querySelector(".content"),
  typeButtons: [...document.querySelectorAll(".filter-chip")],
};

const iconPaths = {
  copy: '<path d="M8 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] ?? ""}</svg>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatNumber(value) {
  return new Intl.NumberFormat("zh-Hant-TW").format(value);
}

function formatRoleName(item) {
  const hasEnglish = /[A-Za-z]/.test(item.act);
  const zhName = item.act_zh?.trim();
  if (hasEnglish && zhName && zhName !== item.act) {
    return `${item.act}（${zhName}）`;
  }
  return zhName || item.act;
}

function currentCategoryList() {
  const all = {
    id: "ALL",
    zh: "全部分類",
    en: "All",
    color: "#52d6d2",
    count: state.data.total,
  };
  return [all, ...state.data.categories];
}

function filteredPrompts(options = {}) {
  const query = state.query.trim().toLowerCase();
  return state.data.prompts.filter((item) => {
    const matchesCategory =
      options.ignoreCategory || state.category === "ALL" || item.category === state.category;
    const matchesType = state.type === "ALL" || item.type === state.type;
    const matchesQuery =
      !query ||
      `${item.act} ${item.act_zh} ${item.prompt} ${item.contributor}`
        .toLowerCase()
        .includes(query);

    return matchesCategory && matchesType && matchesQuery;
  });
}

function renderCategories() {
  const selectedPrompts = filteredPrompts({ ignoreCategory: true });
  const categoryCounts = new Map();
  for (const item of selectedPrompts) {
    categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1);
  }

  els.categoryList.innerHTML = currentCategoryList()
    .map((category) => {
      const count =
        category.id === "ALL" ? selectedPrompts.length : categoryCounts.get(category.id) ?? 0;
      return `
        <button class="category-button ${state.category === category.id ? "is-active" : ""}"
          style="--category-color: ${category.color}"
          data-category="${category.id}"
          type="button">
          <span class="category-dot" aria-hidden="true"></span>
          <span class="category-name">${escapeHtml(category.zh)}</span>
          <span class="category-count">${formatNumber(count)}</span>
        </button>
      `;
    })
    .join("");
}

function renderRoles() {
  const prompts = filteredPrompts();
  els.resultCount.textContent = `${formatNumber(prompts.length)} 筆`;

  if (!prompts.length) {
    els.roleList.innerHTML = `
      <div class="empty-state">
        <h2>沒有符合條件的角色</h2>
        <p>試著清除搜尋或切換分類。</p>
      </div>
    `;
    return;
  }

  if (!prompts.some((item) => item.id === state.selectedId)) {
    state.selectedId = prompts[0].id;
  }

  els.roleList.innerHTML = prompts
    .map((item) => {
      const category = state.data.categories.find((entry) => entry.id === item.category);
      const displayName = formatRoleName(item);
      return `
        <button class="role-card ${state.selectedId === item.id ? "is-active" : ""}"
          data-role="${item.id}"
          role="option"
          aria-selected="${state.selectedId === item.id}"
          type="button">
          <span class="role-card-title">${escapeHtml(displayName)}</span>
          <span class="role-card-subtitle">${escapeHtml(category?.zh ?? "未分類")} · ${escapeHtml(item.type)}</span>
          <span class="role-meta">
            <span class="badge">${escapeHtml(category?.zh ?? "未分類")}</span>
            <span class="badge">${escapeHtml(item.type)}</span>
            ${item.for_devs ? '<span class="badge">DEV</span>' : ""}
          </span>
        </button>
      `;
    })
    .join("");
}

function renderDetail() {
  const item = state.data.prompts.find((entry) => entry.id === state.selectedId);
  if (!item) return;

  const category = state.data.categories.find((entry) => entry.id === item.category);
  const contributor = item.contributor ? `貢獻者：${item.contributor}` : "貢獻者：未標示";
  const displayName = formatRoleName(item);

  els.detailPanel.innerHTML = `
    <article>
      <header class="detail-header">
        <div class="detail-title">
          <p class="eyebrow">${escapeHtml(category?.zh ?? "未分類")} / ${escapeHtml(item.type)}</p>
          <h2>${escapeHtml(displayName)}</h2>
          <p>${escapeHtml(contributor)}${item.for_devs ? " · 開發者適用" : ""}</p>
        </div>
        <div class="detail-actions">
          <button class="icon-button" data-copy="en" type="button">${icon("copy")}複製英文</button>
        </div>
      </header>

      <div class="prompt-grid">
        <section class="prompt-panel">
          <header>
            <h3>原始英文提示詞</h3>
            <span class="badge">${formatNumber(item.prompt.length)} chars</span>
          </header>
          <pre>${escapeHtml(item.prompt)}</pre>
        </section>
      </div>
    </article>
  `;
}

function renderMetrics() {
  const imageCount = state.data.prompts.filter((item) => item.type === "IMAGE").length;
  els.totalCount.textContent = `${formatNumber(state.data.total)} 角色`;
  els.metricTotal.textContent = formatNumber(state.data.total);
  els.metricCategories.textContent = formatNumber(state.data.categories.length);
  els.metricImages.textContent = formatNumber(imageCount);
}

function render() {
  renderCategories();
  renderRoles();
  renderDetail();
}

function selectRole(id) {
  state.selectedId = id;
  window.history.replaceState(null, "", `#role-${id}`);
  renderRoles();
  renderDetail();
  if (window.matchMedia("(min-width: 981px)").matches) {
    els.content.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    els.detailPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    els.toast.classList.remove("is-visible");
  }, 1600);
}

function roleHeightLimits() {
  const sidebar = document.querySelector(".sidebar");
  const sidebarHeight = sidebar?.clientHeight ?? window.innerHeight;
  const isSplitLayout = window.matchMedia("(min-width: 981px)").matches;
  return {
    min: 170,
    max: isSplitLayout
      ? Math.max(220, sidebarHeight - 340)
      : Math.max(320, Math.round(window.innerHeight * 0.9)),
  };
}

function setRolePanelHeight(height) {
  const { min, max } = roleHeightLimits();
  const nextHeight = Math.min(max, Math.max(min, height));
  document.documentElement.style.setProperty("--role-panel-height", `${Math.round(nextHeight)}px`);
  localStorage.setItem("promptAtlasRolePanelHeight", String(Math.round(nextHeight)));
}

function initRoleResizer() {
  const savedHeight = Number(localStorage.getItem("promptAtlasRolePanelHeight"));
  if (Number.isFinite(savedHeight) && savedHeight > 0) {
    setRolePanelHeight(savedHeight);
  }

  els.roleResizeHandle.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = els.roleBlock.getBoundingClientRect().height;
    document.body.classList.add("is-resizing-role");
    els.roleResizeHandle.setPointerCapture(event.pointerId);

    const onMove = (moveEvent) => {
      setRolePanelHeight(startHeight - (moveEvent.clientY - startY));
    };

    const onEnd = () => {
      document.body.classList.remove("is-resizing-role");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
  });

  els.roleResizeHandle.addEventListener("keydown", (event) => {
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const current = els.roleBlock.getBoundingClientRect().height;
    const { min, max } = roleHeightLimits();
    if (event.key === "ArrowUp") setRolePanelHeight(current + 24);
    if (event.key === "ArrowDown") setRolePanelHeight(current - 24);
    if (event.key === "Home") setRolePanelHeight(min);
    if (event.key === "End") setRolePanelHeight(max);
  });
}

async function copyText(kind) {
  const item = state.data.prompts.find((entry) => entry.id === state.selectedId);
  if (!item) return;
  await navigator.clipboard.writeText(item.prompt);
  showToast("已複製英文提示詞");
}

function bindEvents() {
  initRoleResizer();

  els.search.addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });

  els.categoryList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    state.category = button.dataset.category;
    render();
  });

  els.roleList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-role]");
    if (!button) return;
    selectRole(Number(button.dataset.role));
  });

  els.typeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.type = button.dataset.type;
      els.typeButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      render();
    });
  });

  els.detailPanel.addEventListener("click", (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    copyText(button.dataset.copy).catch(() => showToast("複製失敗，請再試一次"));
  });
}

async function init() {
  try {
    const response = await fetch("./data/prompts.json");
    state.data = await response.json();
    const initialId = Number(window.location.hash.match(/role-(\d+)/)?.[1]);
    state.selectedId = state.data.prompts.some((item) => item.id === initialId)
      ? initialId
      : state.data.prompts[0]?.id;
    renderMetrics();
    bindEvents();
    render();
  } catch (error) {
    els.detailPanel.innerHTML = `
      <div class="empty-state">
        <h2>資料載入失敗</h2>
        <p>請確認 data/prompts.json 已存在，並透過本機伺服器或 GitHub Pages 開啟。</p>
      </div>
    `;
    console.error(error);
  }
}

init();
