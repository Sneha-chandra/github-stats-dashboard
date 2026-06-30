/**
 * GitHub Stats Dashboard — Fetches and displays GitHub profile stats
 * using the public GitHub REST API v3. No authentication required.
 */

const GITHUB_USERNAME = "Sneha-chandra";
const API_BASE = "https://api.github.com";

// ── State ─────────────────────────────────────────────────────────────────────

let allRepos = [];

// ── API Helpers ───────────────────────────────────────────────────────────────

async function fetchJSON(url) {
  const res = await fetch(url, {
    headers: { "Accept": "application/vnd.github.v3+json" }
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`);
  return res.json();
}

async function fetchAllRepos(username) {
  let page = 1;
  const repos = [];
  while (true) {
    const batch = await fetchJSON(
      `${API_BASE}/users/${username}/repos?per_page=100&page=${page}&sort=updated`
    );
    if (!batch.length) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page++;
  }
  return repos;
}

// ── Render Helpers ────────────────────────────────────────────────────────────

function formatNumber(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return n.toString();
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function languageColor(lang) {
  const colors = {
    "Python": "#3572A5", "JavaScript": "#f1e05a", "TypeScript": "#2b7489",
    "Solidity": "#AA6746", "HTML": "#e34c26", "CSS": "#563d7c",
    "Java": "#b07219", "C#": "#178600", "C++": "#f34b7d",
    "C": "#555555", "Shell": "#89e051", "Jupyter Notebook": "#DA5B0B"
  };
  return colors[lang] || "#8b5cf6";
}

// ── Load Profile ──────────────────────────────────────────────────────────────

async function loadProfile() {
  const user = await fetchJSON(`${API_BASE}/users/${GITHUB_USERNAME}`);

  document.getElementById("avatar").src = user.avatar_url;
  document.getElementById("user-name").textContent = user.name || user.login;
  document.getElementById("user-login").textContent = `@${user.login}`;
  document.getElementById("user-bio").textContent = user.bio || "Developer · Researcher · Builder";
  document.getElementById("user-location").textContent = user.location || "";
  document.getElementById("user-company").textContent = user.company || "";

  document.getElementById("stat-repos").textContent     = formatNumber(user.public_repos);
  document.getElementById("stat-followers").textContent = formatNumber(user.followers);
  document.getElementById("stat-following").textContent = formatNumber(user.following);

  document.getElementById("profile-link").href = user.html_url;
}

// ── Load Repos & Compute Stats ────────────────────────────────────────────────

async function loadRepos() {
  allRepos = await fetchAllRepos(GITHUB_USERNAME);

  // Total stars
  const totalStars = allRepos.reduce((sum, r) => sum + r.stargazers_count, 0);
  document.getElementById("stat-stars").textContent = formatNumber(totalStars);

  // Total forks
  const totalForks = allRepos.reduce((sum, r) => sum + r.forks_count, 0);
  document.getElementById("stat-forks").textContent = formatNumber(totalForks);

  // Language breakdown
  const langCount = {};
  allRepos.forEach(r => {
    if (r.language) langCount[r.language] = (langCount[r.language] || 0) + 1;
  });
  renderLanguageChart(langCount);

  // Render top repos sorted by stars + updated
  const sorted = [...allRepos].sort((a, b) =>
    (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at))
  );
  renderRepoGrid(sorted);

  // Populate filter dropdown
  populateFilterDropdown(langCount);
}

// ── Language Chart ────────────────────────────────────────────────────────────

function renderLanguageChart(langCount) {
  const total = Object.values(langCount).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(langCount).sort((a, b) => b[1] - a[1]).slice(0, 8);

  const barContainer = document.getElementById("lang-bars");
  const legendContainer = document.getElementById("lang-legend");
  barContainer.innerHTML = "";
  legendContainer.innerHTML = "";

  // Stacked bar
  sorted.forEach(([lang, count]) => {
    const pct = ((count / total) * 100).toFixed(1);
    const seg = document.createElement("div");
    seg.className = "lang-segment";
    seg.style.cssText = `width:${pct}%; background:${languageColor(lang)};`;
    seg.title = `${lang}: ${pct}%`;
    barContainer.appendChild(seg);
  });

  // Legend
  sorted.forEach(([lang, count]) => {
    const pct = ((count / total) * 100).toFixed(1);
    const item = document.createElement("div");
    item.className = "lang-item";
    item.innerHTML = `
      <span class="lang-dot" style="background:${languageColor(lang)}"></span>
      <span class="lang-name">${lang}</span>
      <span class="lang-pct">${pct}%</span>
    `;
    legendContainer.appendChild(item);
  });
}

// ── Repo Grid ─────────────────────────────────────────────────────────────────

function renderRepoGrid(repos) {
  const grid = document.getElementById("repo-grid");
  grid.innerHTML = "";

  if (!repos.length) {
    grid.innerHTML = '<p class="no-results">No repositories found.</p>';
    return;
  }

  repos.forEach(repo => {
    const card = document.createElement("div");
    card.className = "repo-card";
    card.innerHTML = `
      <div class="repo-header">
        <a class="repo-name" href="${repo.html_url}" target="_blank" rel="noopener">
          <span class="repo-icon">📁</span>${repo.name}
        </a>
        ${repo.fork ? '<span class="badge-fork">fork</span>' : ''}
        ${repo.archived ? '<span class="badge-archived">archived</span>' : ''}
      </div>
      <p class="repo-desc">${repo.description || '<span class="no-desc">No description</span>'}</p>
      <div class="repo-meta">
        ${repo.language ? `
          <span class="repo-lang">
            <span class="lang-dot-sm" style="background:${languageColor(repo.language)}"></span>
            ${repo.language}
          </span>` : ''}
        ${repo.stargazers_count > 0 ? `<span class="repo-stat">⭐ ${repo.stargazers_count}</span>` : ''}
        ${repo.forks_count > 0 ? `<span class="repo-stat">🍴 ${repo.forks_count}</span>` : ''}
        <span class="repo-updated">Updated ${timeAgo(repo.updated_at)}</span>
      </div>
      ${repo.topics && repo.topics.length ? `
        <div class="repo-topics">
          ${repo.topics.slice(0, 4).map(t => `<span class="topic">${t}</span>`).join('')}
        </div>` : ''}
    `;
    grid.appendChild(card);
  });
}

// ── Filter & Search ───────────────────────────────────────────────────────────

function populateFilterDropdown(langCount) {
  const select = document.getElementById("lang-filter");
  Object.keys(langCount).sort().forEach(lang => {
    const option = document.createElement("option");
    option.value = lang;
    option.textContent = lang;
    select.appendChild(option);
  });
}

function applyFilters() {
  const query = document.getElementById("search-input").value.toLowerCase();
  const lang  = document.getElementById("lang-filter").value;
  const sort  = document.getElementById("sort-select").value;

  let filtered = allRepos.filter(r => {
    const matchQuery = !query ||
      r.name.toLowerCase().includes(query) ||
      (r.description || "").toLowerCase().includes(query) ||
      (r.topics || []).some(t => t.includes(query));
    const matchLang  = !lang || r.language === lang;
    return matchQuery && matchLang;
  });

  if (sort === "stars")   filtered.sort((a, b) => b.stargazers_count - a.stargazers_count);
  if (sort === "updated") filtered.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  if (sort === "name")    filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderRepoGrid(filtered);
}

// ── Init ──────────────────────────────────────────────────────────────────────

async function init() {
  try {
    document.getElementById("loading").style.display = "flex";
    document.getElementById("content").style.display = "none";

    await Promise.all([loadProfile(), loadRepos()]);

    document.getElementById("loading").style.display = "none";
    document.getElementById("content").style.display = "block";
  } catch (err) {
    document.getElementById("loading").innerHTML =
      `<div class="error">Failed to load data: ${err.message}<br>
       Check your username in app.js or GitHub API rate limits.</div>`;
    console.error(err);
  }
}

// ── Event Listeners ───────────────────────────────────────────────────────────

document.getElementById("search-input").addEventListener("input", applyFilters);
document.getElementById("lang-filter").addEventListener("change", applyFilters);
document.getElementById("sort-select").addEventListener("change", applyFilters);

init();
