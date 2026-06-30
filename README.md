# GitHub Stats Dashboard 📊

> A clean, GitHub-styled static dashboard that fetches and visualizes your GitHub profile stats, repository list, and language breakdown — all powered by the public GitHub REST API. No backend, no auth, no build step.

**Live Demo:** [sneha-chandra.github.io/github-stats-dashboard](https://sneha-chandra.github.io/github-stats-dashboard)

---

## Features

- **Profile overview** — avatar, bio, location, company, follower/following counts
- **Aggregated stats** — total stars, forks, and public repo count across all repos
- **Language breakdown** — stacked bar chart + legend showing language distribution
- **Full repo browser** — all public repos displayed as cards with description, stars, forks, last updated
- **Search & filter** — real-time search by name/description/topic, filter by language, sort by stars/updated/name
- **Zero dependencies** — pure HTML/CSS/JavaScript, no npm, no build tools
- **GitHub Pages ready** — deploy directly as a static site

---

## Project Structure

```
github-stats-dashboard/
├── index.html    # Dashboard UI (profile, stats, language chart, repo grid)
├── app.js        # GitHub API data fetching, rendering, filter logic
├── style.css     # GitHub-inspired dark theme
└── README.md
```

---

## Setup

### Option 1 — View Locally

```bash
git clone https://github.com/sneha-chandra/github-stats-dashboard.git
cd github-stats-dashboard

# Serve with any static server (required — file:// won't work due to API CORS)
python3 -m http.server 8080
# Open http://localhost:8080
```

### Option 2 — Deploy to GitHub Pages

1. Fork this repo
2. Open `app.js` and change line 7:
   ```javascript
   const GITHUB_USERNAME = "your-github-username";
   ```
3. Push to your repo
4. Go to **Settings → Pages → Source: main branch**
5. Your dashboard will be live at `https://your-username.github.io/github-stats-dashboard`

### Customize Username

To point the dashboard at any GitHub user, edit line 7 in `app.js`:
```javascript
const GITHUB_USERNAME = "Sneha-chandra"; // ← change this
```

---

## How It Works

### Data Flow
```
Page Load
  → fetch /users/{username}           (profile info + counts)
  → fetch /users/{username}/repos     (all public repos, paginated)
  → Compute: total stars, forks, language breakdown
  → Render: profile section, stats grid, language chart, repo cards
```

### GitHub API Endpoints Used
| Endpoint | Data |
|---|---|
| `GET /users/{username}` | Name, bio, location, followers, public_repos |
| `GET /users/{username}/repos?per_page=100&page=N` | All public repositories (paginated) |

### Rate Limiting
The GitHub API allows **60 unauthenticated requests/hour** per IP. The dashboard makes ~2-5 requests on load (depending on repo count). If you see a 403 error, wait an hour or add a personal access token:

```javascript
// In app.js, update fetchJSON():
headers: {
  "Accept": "application/vnd.github.v3+json",
  "Authorization": "token YOUR_PAT_HERE"   // add this line
}
```

---

## Screenshots

**Profile & Stats Section**
- Profile card with avatar, bio, location
- Stats bar: repos, stars, forks, followers, following

**Language Chart**
- Stacked bar with color-coded segments per language
- Legend with language names and percentages

**Repo Browser**
- Cards with: repo name (linked), description, language, stars, forks, last updated, topics
- Real-time search (name/description/topic), language filter, sort controls

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI | HTML5, CSS3 (GitHub-inspired dark theme) |
| Logic | Vanilla JavaScript (ES2020) |
| Data | GitHub REST API v3 (public, no auth) |
| Hosting | GitHub Pages (static) |

---

## Author

**Sneha Chandra** — TPM Intern @ NVIDIA | Frontend Developer | Researcher  
[LinkedIn](https://linkedin.com/in/sneha-chandra-euphoria) · [GitHub](https://github.com/sneha-chandra) · [Portfolio](https://sneha-chandra.github.io/portfolio)
