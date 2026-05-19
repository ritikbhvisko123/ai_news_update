// Date and time: 2026-05-19 23:54 IST - Start website behavior update
const newsGrid = document.querySelector("#news-grid");
const newsForm = document.querySelector("#news-form");
const topicInput = document.querySelector("#topic-input");
const statusLine = document.querySelector("#status-line");
const updatedAt = document.querySelector("#updated-at");
const storyCount = document.querySelector("#story-count");
const topTopic = document.querySelector("#top-topic");
const leadTitle = document.querySelector("#lead-title");
const leadSummary = document.querySelector("#lead-summary");
const filterButtons = document.querySelectorAll(".filter-btn");

const fallbackImages = [
  "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1677756119517-756a188d2d94?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80"
];

const fallbackStories = [
  {
    title: "AI companies race to ship more capable workplace assistants",
    description:
      "Enterprise AI tools are moving from simple chat interfaces toward agents that can search files, complete tasks, and connect across business systems.",
    url: "https://news.google.com/search?q=artificial%20intelligence",
    source: "AI Daily Signal",
    publishedAt: new Date().toISOString(),
    image: fallbackImages[0],
    category: "business"
  },
  {
    title: "Researchers focus on smaller models with stronger reasoning",
    description:
      "A major trend in AI research is improving efficiency so advanced capabilities can run with lower cost, faster inference, and fewer hardware requirements.",
    url: "https://news.google.com/search?q=AI%20research",
    source: "AI Daily Signal",
    publishedAt: new Date().toISOString(),
    image: fallbackImages[1],
    category: "research"
  },
  {
    title: "Governments tighten attention on AI safety and transparency",
    description:
      "Policy teams continue to examine model risk, disclosure requirements, copyright, election safety, and accountability for automated decisions.",
    url: "https://news.google.com/search?q=AI%20regulation",
    source: "AI Daily Signal",
    publishedAt: new Date().toISOString(),
    image: fallbackImages[2],
    category: "policy"
  },
  {
    title: "New AI tools reshape creative, coding, and analytics workflows",
    description:
      "Daily product launches now span video generation, developer copilots, meeting assistants, research search, and no-code automation.",
    url: "https://news.google.com/search?q=AI%20tools",
    source: "AI Daily Signal",
    publishedAt: new Date().toISOString(),
    image: fallbackImages[3],
    category: "tools"
  },
  {
    title: "Chip demand remains a defining force in AI infrastructure",
    description:
      "Data center capacity, GPU availability, custom silicon, and energy usage remain central to how quickly AI products can scale.",
    url: "https://news.google.com/search?q=AI%20chips",
    source: "AI Daily Signal",
    publishedAt: new Date().toISOString(),
    image: fallbackImages[4],
    category: "chips"
  },
  {
    title: "AI adoption expands across healthcare, finance, and education",
    description:
      "Organizations are testing AI assistants for knowledge retrieval, customer support, diagnostics, fraud review, tutoring, and internal operations.",
    url: "https://news.google.com/search?q=AI%20adoption",
    source: "AI Daily Signal",
    publishedAt: new Date().toISOString(),
    image: fallbackImages[5],
    category: "business"
  }
];

let allStories = [];
let activeFilter = "all";
const cacheKeyPrefix = "ai-daily-signal";

function buildApiUrl(topic) {
  const query = encodeURIComponent(`${topic} AI OR "artificial intelligence"`);
  return `https://api.gdeltproject.org/api/v2/doc/doc?query=${query}&mode=artlist&format=json&maxrecords=24&sort=HybridRel`;
}

function getTodayKey(topic) {
  const dateKey = new Date().toISOString().slice(0, 10);
  return `${cacheKeyPrefix}:${dateKey}:${topic.toLowerCase()}`;
}

function readCachedStories(topic) {
  try {
    const cached = localStorage.getItem(getTodayKey(topic));
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    return null;
  }
}

function saveCachedStories(topic, stories) {
  try {
    localStorage.setItem(getTodayKey(topic), JSON.stringify(stories));
  } catch (error) {
    return null;
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    return "Today";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function inferCategory(story) {
  const text = `${story.title || ""} ${story.description || ""}`.toLowerCase();
  const checks = [
    ["policy", ["regulation", "law", "policy", "copyright", "safety", "government"]],
    ["research", ["research", "paper", "model", "benchmark", "scientist", "study"]],
    ["chips", ["chip", "gpu", "nvidia", "semiconductor", "data center", "server"]],
    ["tools", ["tool", "assistant", "agent", "app", "copilot", "workflow"]],
    ["business", ["funding", "startup", "enterprise", "market", "company", "deal"]]
  ];
  const match = checks.find(([, words]) => words.some((word) => text.includes(word)));
  return match ? match[0] : "business";
}

function normalizeStories(items) {
  return items
    .filter((item) => item.title && item.url)
    .map((item, index) => ({
      title: item.title,
      description:
        item.seendate || item.domain
          ? `Coverage from ${item.domain || "a global publisher"} surfaced by the live news index.`
          : item.description,
      url: item.url,
      source: item.domain || "Live source",
      publishedAt: item.seendate || new Date().toISOString(),
      image: item.socialimage || fallbackImages[index % fallbackImages.length],
      category: inferCategory(item)
    }));
}

function renderStories() {
  const visibleStories =
    activeFilter === "all"
      ? allStories
      : allStories.filter((story) => story.category === activeFilter);

  if (!visibleStories.length) {
    newsGrid.innerHTML = "";
    statusLine.textContent = "No stories found for this filter. Try another category.";
    return;
  }

  statusLine.textContent = `Showing ${visibleStories.length} ${activeFilter === "all" ? "latest" : activeFilter} stories.`;
  newsGrid.innerHTML = visibleStories
    .map(
      (story) => `
        <article class="news-card">
          <a href="${escapeHtml(story.url)}" target="_blank" rel="noopener noreferrer">
            <div class="card-image">
              <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.title)}" loading="lazy" />
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span class="tag ${escapeHtml(story.category)}">${escapeHtml(story.category)}</span>
                <span>${escapeHtml(formatDate(story.publishedAt))}</span>
              </div>
              <h3>${escapeHtml(story.title)}</h3>
              <p>${escapeHtml(story.description)}</p>
              <span class="card-source">${escapeHtml(story.source)} -></span>
            </div>
          </a>
        </article>
      `
    )
    .join("");
}

function updateBriefing(stories, isFallback = false) {
  const firstStory = stories[0] || fallbackStories[0];
  const categoryTotals = stories.reduce((totals, story) => {
    totals[story.category] = (totals[story.category] || 0) + 1;
    return totals;
  }, {});
  const strongestCategory =
    Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || "AI";

  leadTitle.textContent = firstStory.title;
  leadSummary.textContent = firstStory.description;
  storyCount.textContent = stories.length;
  topTopic.textContent = strongestCategory;
  updatedAt.textContent = `${isFallback ? "Fallback briefing" : "Live briefing"} updated ${formatDate(new Date())}`;
}

async function loadNews(topic = "artificial intelligence") {
  statusLine.textContent = "Loading latest stories...";
  const cachedStories = readCachedStories(topic);

  if (cachedStories?.length) {
    allStories = cachedStories;
    updateBriefing(allStories, false);
    statusLine.textContent = "Showing today's saved live briefing.";
    renderStories();
    return;
  }

  try {
    const response = await fetch(buildApiUrl(topic));
    if (!response.ok) {
      throw new Error("News service unavailable");
    }

    const data = await response.json();
    const liveStories = normalizeStories(data.articles || []);
    allStories = liveStories.length ? liveStories : fallbackStories;
    if (liveStories.length) {
      saveCachedStories(topic, liveStories);
    }
    updateBriefing(allStories, !liveStories.length);
  } catch (error) {
    allStories = fallbackStories;
    updateBriefing(allStories, true);
    statusLine.textContent = "Live feed could not be reached, so fallback AI stories are shown.";
  }

  renderStories();
}

newsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  activeFilter = "all";
  filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
  loadNews(topicInput.value.trim() || "artificial intelligence");
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderStories();
  });
});

loadNews();
// Date and time: 2026-05-19 23:54 IST - End website behavior update
