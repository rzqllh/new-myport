import { createServer } from "node:http";

// Public-content fixture only. Never used by a deployed application or a write path.
const projects = [
  {
    id: "fixture-yomirra",
    slug: "fixture-reader",
    title: "Yomirra",
    description: "A mobile-first reading app with multi-source search, saved titles, reading history and offline downloads.\n\nThe reader tracks title and chapter identity so progress stays tied to its source. The catalogue supports source and genre filters, and the reader offers vertical and paged layouts.",
    role: "Full-stack developer",
    category: "web-dev",
    tech_stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Firebase", "Redis"],
    featured: true,
    sort_order: 1,
    demo_url: null,
    github_url: null,
    cover_url: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "fixture-lumina",
    slug: "fixture-workspace",
    title: "Lumina",
    description: "A project workspace connecting briefs, production stages, deliverables and payment tracking.\n\nAn introduction before the authored sections.\n\n## Configure a project\n\nA project brief organizes configurable sections and fields.\n\n## Configure a project\n\nDeliverables include revisions and deadlines.\n\n## Café & symbols!\n\nLiteral <b>markup</b> and [a link](https://example.test) stay as text.\n\n## Empty trailing heading",
    role: "Full-stack developer",
    category: "web-dev",
    tech_stack: ["React", "TypeScript", "Vite", "Supabase"],
    featured: true,
    sort_order: 2,
    cover_url: null,
  },
  {
    id: "fixture-tool",
    slug: "fixture-tool",
    title: "Arcwrit",
    description: "A skills package for project discovery and development planning.",
    role: "Creator and developer",
    category: "tools",
    tech_stack: ["Node.js", "JavaScript"],
    featured: false,
    sort_order: 3,
    cover_url: "/work-evidence/arcwrit-cli-1440.webp",
  },
];

function fixtureImage(label, fill, width, height) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${fill}"/><text x="50%" y="50%" text-anchor="middle" fill="#ffffff" font-size="36">${label}</text></svg>`;
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}

const tables = {
  projects,
  project_images: [
    { id: "fixture-image-1", project_id: "fixture-lumina", url: fixtureImage("Fixture project cover", "#28443e", 1200, 720), alt_text: "Fixture project cover", sort_order: 0 },
    { id: "fixture-image-2", project_id: "fixture-lumina", url: fixtureImage("Fixture workspace overview", "#51374b", 1200, 720), alt_text: "Fixture workspace overview", sort_order: 1 },
    { id: "fixture-image-3", project_id: "fixture-lumina", url: fixtureImage("Fixture deliverable view", "#514735", 900, 1200), alt_text: "Fixture deliverable view", sort_order: 2 },
  ],
  blog_posts: [
    {
      id: "fixture-insight",
      slug: "fixture-insight",
      title: "Evaluating mobile banking interfaces with UCD and A/B testing",
      content: "<p>Start with an observable user task.</p><h2>Compare alternatives</h2><p>Define the evaluation method before comparing interface alternatives.</p>",
      excerpt: "Connecting interface design to an evaluation method.",
      tags: ["Research", "UI/UX"],
      published_at: "2026-01-01T00:00:00Z",
    },
  ],
  about: [{ bio: "I coordinate IT and network infrastructure projects and build web products.\n\nI studied Informatics and conducted academic UX research.", philosophy: "Clarify requirements, then verify the solution.", hobbies: null, photo_url: null }],
  experiences: [{ id: "fixture-experience", company: "Example technical organization", role: "Project Management Officer", description: "Track milestones, dependencies, and technical progress.", start_date: "2024-03-01", end_date: null, is_current: true }],
  skills: [{ id: "fixture-skill", name: "Grafana", category: "tools", sort_order: 1 }, { id: "fixture-skill-2", name: "TypeScript", category: "frontend", sort_order: 2 }],
  site_settings: [{ key: "general", value: { tagline: "Project delivery · Web engineering · UI/UX" } }, { key: "social", value: { email: "portfolio@example.test" } }],
};

createServer((req, res) => {
  const path = new URL(req.url, "http://127.0.0.1").pathname;
  res.setHeader("content-type", "application/json");
  if (path === "/health") { res.end('{"status":"ok"}'); return; }
  if (req.method !== "GET") { res.writeHead(405).end('{"message":"Fixture is read only"}'); return; }
  const table = path.match(/^\/rest\/v1\/([a-z_]+)$/)?.[1];
  if (!table || !(table in tables)) {
    res.writeHead(404).end(JSON.stringify({ code: "42P01", message: "Fixture has no v2 table" }));
    return;
  }
  const projectFilter = new URL(req.url, "http://127.0.0.1").searchParams.get("project_id");
  const rows = table === "project_images" && projectFilter?.startsWith("eq.")
    ? tables[table].filter(row => row.project_id === projectFilter.slice(3))
    : tables[table];
  res.end(JSON.stringify(req.headers.accept?.includes("vnd.pgrst.object") ? rows[0] ?? null : rows));
}).listen(3001, "127.0.0.1");
