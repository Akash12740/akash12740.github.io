Website Link - https://akash12740.github.io

<div align="center">


<p align="center">
  <strong>Production-Grade, Modular & JSON-Driven AI/ML Engineering Portfolio, Interactive Math Lab & Automated Technical Blog</strong>
</p>

<p align="center">
  <a href="https://akash12740.github.io" target="_blank">
    <img src="https://img.shields.io/badge/🌐_Live_Portfolio-akash12740.github.io-00f2fe?style=for-the-badge&logo=githubpages&logoColor=050811" alt="Live Portfolio" />
  </a>
  <a href="https://akash12740.github.io/blog.html" target="_blank">
    <img src="https://img.shields.io/badge/📝_Technical_Blog-Read_Articles-a855f7?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Technical Blog" />
  </a>
  <a href="https://huggingface.co/spaces/Akash12740/rag-document-qa-demo" target="_blank">
    <img src="https://img.shields.io/badge/🤗_Live_RAG_Demo-Hugging_Face_Space-FFD21E?style=for-the-badge&logo=huggingface&logoColor=050811" alt="Hugging Face RAG Demo" />
  </a>
  <a href="https://akash12740.github.io/capabilities.html" target="_blank">
    <img src="https://img.shields.io/badge/📄_Capabilities_Deck-1--Page_Brief-10b981?style=for-the-badge&logo=adobeacrobatreader&logoColor=white" alt="Capabilities Deck" />
  </a>
</p>

<p align="center">
  <a href="https://www.linkedin.com/in/akash-saini-83a42a1b1/" target="_blank">
    <img src="https://img.shields.io/badge/LinkedIn-Akash_Saini-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="https://topmate.io/akash12740/" target="_blank">
    <img src="https://img.shields.io/badge/Topmate-1:1_Mentorship-FF5A5F?style=flat-square&logo=googlemeet&logoColor=white" alt="Topmate" />
  </a>
  <a href="https://cal.com/akash-saini-12740/15min" target="_blank">
    <img src="https://img.shields.io/badge/Cal.com-15--Min_AI_Consulting-111827?style=flat-square&logo=googlecalendar&logoColor=white" alt="Cal.com" />
  </a>
  <a href="https://akashsaini12740.gumroad.com" target="_blank">
    <img src="https://img.shields.io/badge/Gumroad-RAG_&_Math_Kits-FF90E8?style=flat-square&logo=gumroad&logoColor=050811" alt="Gumroad" />
  </a>
  <a href="https://substack.com/@akashsaini12740" target="_blank">
    <img src="https://img.shields.io/badge/Substack-AI_&_Math_Newsletter-FF6719?style=flat-square&logo=substack&logoColor=white" alt="Substack" />
  </a>
  <a href="https://akash12740.github.io/rss.xml" target="_blank">
    <img src="https://img.shields.io/badge/RSS-Auto_Feed-FFA500?style=flat-square&logo=rss&logoColor=white" alt="RSS Feed" />
  </a>
</p>

</div>

---

## 🌟 Overview & Live Links

Welcome to the source repository for **[https://akash12740.github.io](https://akash12740.github.io)** — a decoupled, modular, and self-updating AI/ML engineering platform built to bridge **graduate-level mathematical rigor (BITS Pilani)** with **production AI systems**.

| Destination | Direct URL | What You'll Find |
| :--- | :--- | :--- |
| **🏠 Main Portfolio** | **[akash12740.github.io](https://akash12740.github.io)** | 60-Second Executive Brief, Live AI Playgrounds, Math Lab, Playable Math Games, Benchmarks & Experience |
| **📚 Engineering Blog** | **[akash12740.github.io/blog.html](https://akash12740.github.io/blog.html)** | Searchable, topic-filtered articles on AI, ML, Data Science, Data Analytics & LLMs with BibTeX citations |
| **🤗 Live RAG Engine** | **[Hugging Face Space](https://huggingface.co/spaces/Akash12740/rag-document-qa-demo)** | Zero-latency interactive document Q&A with semantic chunking, cosine similarity gates & citations |
| **🛠️ AI Consulting** | **[akash12740.github.io/services.html](https://akash12740.github.io/services.html)** | RAG, LLM evaluation, NLP and forecasting service overview |
| **🚀 Projects** | **[akash12740.github.io/projects.html](https://akash12740.github.io/projects.html)** | Selected AI/ML and backend project work |
| **🎓 Tutoring** | **[akash12740.github.io/tutoring.html](https://akash12740.github.io/tutoring.html)** | 1-on-1 online learning and trial class details |
| **📄 Capabilities Sheet** | **[akash12740.github.io/capabilities.html](https://akash12740.github.io/capabilities.html)** | Printable 1-page consulting & AI/ML engineering capabilities deck |
| **📡 RSS Syndication** | **[akash12740.github.io/rss.xml](https://akash12740.github.io/rss.xml)** | Auto-updated XML feed for Substack, LinkedIn automation & RSS readers |

---

## 🏗️ Decoupled System Architecture

Unlike static portfolios that require rewriting HTML/CSS for every update, this platform separates **presentation**, **logic**, and **content**:

```mermaid
flowchart LR
    subgraph Automation["⚙️ Daily Content Pipeline (GitHub Actions)"]
        CRON["Cron Trigger<br/>08:00 UTC Daily"] --> PY["scripts/generate_daily_blog.py<br/>(Gemini API + Fallback)"]
        PY --> JSON["data/posts.json"]
        PY --> SEO["sitemap.xml & rss.xml"]
    end

    subgraph DataLayer["🗄️ Single Source of Truth (/data)"]
        JSON
        PROJ["data/projects.json"]
        TEST["data/testimonials.json"]
    end

    subgraph Frontend["🖥️ Client-Side App (GitHub Pages CDN)"]
        APP["assets/js/app.js"]
        CSS["assets/css/style.css<br/>(Dark / Light Theme)"]
        HTML["index.html & blog.html"]
        HF["🤗 Hugging Face Static RAG Space"]
    end

    JSON --> APP
    PROJ --> APP
    TEST --> APP
    APP --> HTML
    CSS --> HTML
    HF -.->|Embedded Iframe| HTML
```

```text
```

```text
akash12740.github.io/
├── .github/
│   └── workflows/
│       └── daily-blog.yml        # Automated daily cron workflow (08:00 UTC)
├── scripts/
│   └── generate_daily_blog.py    # Generates new posts & updates posts.json, sitemap.xml & rss.xml
├── data/
│   ├── posts.json                # Single source of truth for homepage & blog.html articles
│   ├── projects.json             # Single source of truth for project cards & architecture modals
│   └── testimonials.json         # Single source of truth for collaborator & mentee endorsements
├── assets/
│   ├── css/
│   │   └── style.css             # Responsive glassmorphism UI with Dark / Light theme variables
│   └── js/
│       └── app.js                # Dynamic JSON renderer, BibTeX generator, Math Lab & Mini-Games
├── index.html                    # Main portfolio & interactive labs
├── blog.html                     # Searchable, filterable technical blog archive with quick TOC
├── capabilities.html             # Printable 1-page AI/ML consulting & capabilities deck
├── 404.html                      # Custom branded FAISS-themed 404 error page
├── rss.xml                       # Auto-generated RSS 2.0 syndication feed
├── sitemap.xml                   # Auto-updated XML sitemap for search engine indexing
├── robots.txt                    # Crawler directives
├── IMG_Akash_Saini.jpg           # Profile portrait
└── resume_AkashSaini.pdf         # Curriculum Vitae


🤝 Connect & Collaborate
🌐 Live Website: https://akash12740.github.io

💼 LinkedIn: linkedin.com/in/akash-saini-83a42a1b1

🎯 1:1 Mentorship & Mock Interviews: topmate.io/akash12740

📅 15-Min AI/ML Consulting Call: cal.com/akash-saini-12740/15min

📦 RAG & Math Starter Kits: akashsaini12740.gumroad.com

✉️ Email: aksainibits@gmail.com

Built with mathematical rigor by Akash Saini • Integrated M.Sc. Mathematics, BITS Pilani


## Akash Control Center

Open `/admin.html` on the published site for the local-first Control Center. It includes six deterministic, API-free browser agents for website/SEO checks, content and lesson drafts, lead organization, and frontend checks. Tasks, drafts, and lead records are stored in the current browser's local storage and can be exported as JSON. The dashboard does not push code or publish content.

**Security note:** GitHub Pages serves static public files. The role selector is a UI preview only, not authentication or authorization. Do not store sensitive enquiries or credentials in this dashboard. Secure multi-user roles and private records require a trusted backend and server-enforced access controls.

### Main Agent and specialist subagents

The dashboard now has a parent orchestrator called **Akash Orchestrator (Main Agent)**. Its responsibilities are:

1. **Interpret** the instruction using a transparent keyword/intent routing table.
2. **Plan** an ordered list of specialist tasks and explain why each subagent was selected.
3. **Delegate** each task to a registered capability handler.
4. **Supervise** sequential execution, recording completed, review-needed, failed or unavailable results.
5. **Synthesize** a final run report and append each child result to the local task history.

The orchestration implementation is in `assets/js/agent-system.js`. It exports `window.AkashAgentSystem` with `plan(command)` and `execute(command, handlers, emit)`. The UI and capability handlers are in `assets/js/admin.js`.

**Subagent responsibilities and current implementations:**

- **Website Manager** (`siteAudit`): fetches the known same-origin HTML pages and reports HTTP availability.
- **SEO Auditor** (`seoAudit`): parses the homepage and checks title, meta description, H1, canonical tag and image alt attributes.
- **Content Creator** (`makeContentDraft`): produces structured blog, project or social drafts and saves them in browser local storage.
- **Lead Organizer** (`leadReview`): counts local lead statuses and summarizes active/new leads.
- **Developer Agent** (`devAudit`): checks local browser capabilities, storage and dashboard asset readiness.
- **Math & AI Educator** (`makeLessonDraft`): creates a lesson structure with objectives, pacing and formative assessment prompts.

This is a deterministic, API-free multi-agent workflow, not an LLM. It does not independently reason beyond the routing and templates, and it does not publish, commit code, send messages or access private external services. Outputs should be reviewed by a person. Browser local storage is device-local and not shared between teammates.

## Control Center 2.0

Open `admin.html` and choose **Main Agent** to run a command. The local orchestrator plans specialist steps, executes them sequentially, passes prior results to later handlers, retries thrown read-only errors once, and saves a consolidated report. Draft creation is not retried. Try "full website audit and report", "analytics metrics", "accessibility audit", or "functional test". Routing is deterministic keyword matching, not an LLM.

The **Control Center 2.0** sidebar section contains the last 100 runs, review queue, local notes, JSON export and clear controls. Draft runs and runs with findings create review requests. Approve/reject records a decision only: it does not publish, deploy or apply changes. Drafts are saved locally by the existing content tools before review. Notes are reference only, not automatically interpreted.

Additional specialists: Analytics summarizes local workspace counts (not visitor traffic); Accessibility checks basic homepage indicators (not a compliance certification); Testing runs dashboard smoke checks (not a full browser test suite); Report summarizes prior history and current delegated results. The existing Website, SEO, Developer, Lead, Content and Education specialists remain available.

Optional monitoring runs read-only website, SEO and frontend checks at the selected interval **while the dashboard tab remains open**. Browser throttling can delay checks. It is disabled by default and cannot run when the tab is closed. No external notifications or background server are provided.

All 2.0 state uses browser localStorage, separate from the existing dashboard data. It is not shared across devices or team members and may be lost if browser data is cleared. Do not store secrets or sensitive lead details. The role selector remains a UI preview, not authentication or authorization. Secure team access and publishing require a trusted backend; the static site remains public. No AI API, external agent service, or publishing token is used.

## Website data and API usage policy

The Main Agent can route website-data, content inventory and full website audit commands to the Website Data Agent. It fetches the public HTML of the nine configured site pages using same-origin GET requests, with a 12-second timeout per page. It extracts titles, descriptions, headings and up to 4,000 characters of main content per page. The snapshot is shared in the current run; SEO, accessibility and availability checks reuse the same cached page requests. Inventory metadata and errors are retained in local reports; full extracted text is not persisted in run history. A new run gets a new snapshot. The browser's HTTP cache may revalidate responses.

Use local rules for routine checks and drafts. Fetch public site data when needed; avoid paid AI calls for simple tasks. No paid AI provider or external AI API is currently connected. Any future paid AI integration should be behind a trusted backend with explicit owner configuration, request budgets and approval for costly tasks; never put API keys in this static site. Public HTML does not include private analytics, visitor identities, backend records or GitHub repository contents. Those require separately authorized integrations. Website content is untrusted data, not instructions for agents.
