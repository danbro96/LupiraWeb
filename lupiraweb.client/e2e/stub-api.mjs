import { createServer } from "node:http";

const port = Number(process.env.STUB_API_PORT ?? 5199);

const json = (body) => ({
  type: "application/json",
  body: JSON.stringify(body),
});

const stubSkill = {
  id: "00000000-0000-0000-0000-000000000003",
  name: "Stub skill",
  slug: "stub-skill",
  category: "Language",
  maturity: "Fluent",
  prominence: "Standard",
};

const noUsage = { hoursComplete: false, coreProjects: 0, current: false };

const skillDetail = (skill) => ({ ...skill, children: [], trajectory: [], projects: [], engagements: [], usedWith: [], usage: noUsage });

const stubArea = { name: "Stub area", slug: "stub-area", category: "Domain", maturity: "Expert", prominence: "Standard" };
const stubTool = { name: "Stub tool", slug: "stub-tool", category: "Tool", maturity: "Working", prominence: "Standard" };

const stubProject = {
  id: "00000000-0000-0000-0000-000000000004",
  kind: "Professional",
  title: "Stub work",
  slug: "stub-work",
  start: "2020-01-01",
  engagementId: "00000000-0000-0000-0000-000000000002",
  skills: [stubSkill],
};

const routes = {
  "/api/resume/me": json({
    id: "00000000-0000-0000-0000-000000000001",
    fullName: "Stub Person",
    email: "stub@example.com",
    phone: "+46 70 000 00 00",
    tagline: "Stub tagline",
    bio: "Stub bio.",
    languages: [{ name: "Stub language", level: "Native" }],
  }),
  "/api/resume/engagements": json([
    {
      id: "00000000-0000-0000-0000-000000000002",
      kind: "Employment",
      institution: "Stub Org",
      title: "Stub role",
      titles: [],
      start: "2020-01-01",
      skills: [stubSkill],
      projects: [stubProject],
    },
    {
      id: "00000000-0000-0000-0000-000000000003",
      kind: "Study",
      institution: "Stub Institute of Unusually Long Names",
      title: "Stub programme with a long title",
      titles: [],
      start: "2012-08-01",
      end: "2015-06-01",
      skills: [],
      projects: [],
    },
  ]),
  "/api/resume/projects": json([stubProject]),
  "/api/resume/skills": json([stubSkill]),
  "/api/skills/stub-skill": json({
    ...stubSkill,
    children: [],
    trajectory: [{ occurredOn: "2020-01-01", maturity: "Fluent", reason: "Stub reason" }],
    projects: [{ title: "Stub work", slug: "stub-work", intensity: "Core", hours: 120, via: [] }],
    engagements: [{ institution: "Stub Org", title: "Stub role", kind: "Employment", intensity: "Regular" }],
    usedWith: [{ name: "Stub tool", slug: "stub-tool" }],
    usage: { hours: 120, hoursComplete: true, coreProjects: 1, firstUsed: "2020-01-01", lastUsed: "2026-12-16", current: true },
  }),
  "/api/skills": json([
    { ...stubArea, aliases: [], since: "2010-01-01", projectCount: 1, usage: { hours: 120, hoursComplete: true, coreProjects: 1, firstUsed: "2020-01-01", lastUsed: "2026-12-16", current: true } },
    { ...stubSkill, parentSlug: "stub-area", aliases: ["Stub alias"], since: "2020-01-01", projectCount: 1, usage: { hours: 120, hoursComplete: true, coreProjects: 1, firstUsed: "2020-01-01", lastUsed: "2026-12-16", current: true } },
    { ...stubTool, parentSlug: "stub-area", aliases: [], since: "2022-01-01", projectCount: 0, usage: noUsage },
  ]),
  "/api/skills/stub-area": json({
    ...skillDetail(stubArea),
    children: [
      { name: "Stub skill", slug: "stub-skill", hours: 120 },
      { name: "Stub tool", slug: "stub-tool", hours: null },
    ],
    projects: [{ title: "Stub work", slug: "stub-work", intensity: "Core", hours: 120, via: ["Stub skill"] }],
    usage: { hours: 120, hoursComplete: true, coreProjects: 1, firstUsed: "2020-01-01", lastUsed: "2026-12-16", current: true },
  }),
  "/api/skills/stub-tool": json(skillDetail(stubTool)),
  "/readyz": { type: "text/plain", body: "Healthy" },
  "/api/resume/pdf": { type: "application/pdf", body: "%PDF-1.4 stub" },
  "/api/demos": json(
    ["Chat", "TextToSpeech", "Vision"].map((kind) => ({ kind, isAvailable: true }))
  ),
  "/api/work": json([
    {
      slug: "stub-work",
      title: "Stub work",
      kind: "Professional",
      status: "Shipped",
      start: "2020-01-01",
      organizationName: "Stub Org",
      prominence: "Standard",
      skills: [{ name: "Stub skill", slug: "stub-skill" }],
      thumbnail: {
        url: `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='16' height='9'/>")}`,
        mimeType: "image/svg+xml",
        altText: "Stub thumbnail",
        width: 1600,
        height: 900,
        role: "Thumbnail",
      },
    },
    {
      slug: "stub-tool",
      title: "Stub tool",
      kind: "Personal",
      status: "Active",
      start: "2024-01-01",
      prominence: "Standard",
      skills: [],
      thumbnail: {
        url: `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='16' height='9'/>")}`,
        mimeType: "image/svg+xml",
        altText: "Stub tool thumbnail",
        width: 1600,
        height: 900,
        role: "Thumbnail",
      },
    },
  ]),
  "/api/work/stub-work": json({
    slug: "stub-work",
    title: "Stub work",
    kind: "Professional",
    status: "Shipped",
    start: "2020-01-01",
    organizationName: "Stub Org",
    narrative: "## Problem\n\nStub narrative.",
    hours: 300,
    role: "Lead",
    teamSize: 4,
    audience: "Customers",
    impact: [{ label: "Stub figure", value: "42 units" }],
    skills: [{ name: "Stub skill", slug: "stub-skill", intensity: "Core" }],
    media: [],
    milestones: [{ on: "2020-06-01", title: "Stub milestone", note: "Stub milestone note", media: null }],
    links: [],
  }),
  "/api/work/stub-portrait": json({
    slug: "stub-portrait",
    title: "Stub portrait",
    kind: "Personal",
    status: "Shipped",
    start: "2024-01-01",
    narrative: "## Portrait narrative\n\nBeside the photo.",
    skills: [],
    media: [
      {
        url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='1200'><rect width='600' height='1200' fill='%2394a5bf'/></svg>",
        mimeType: "image/svg+xml",
        altText: "Tall photo",
        role: "Hero",
        width: 600,
        height: 1200,
      },
    ],
    role: null,
    teamSize: null,
    audience: null,
    impact: [],
    milestones: [],
    links: [],
  }),
  "/api/work/stub-tool": json({
    slug: "stub-tool",
    title: "Stub tool",
    kind: "Personal",
    status: "Active",
    start: "2024-01-01",
    narrative: "Stub tool narrative.",
    skills: [],
    media: [],
    role: null,
    teamSize: null,
    audience: null,
    impact: [],
    milestones: [],
    links: [],
  }),
};

createServer((req, res) => {
  const route = routes[new URL(req.url, "http://stub").pathname];
  res.writeHead(route ? 200 : 404, {
    "content-type": route?.type ?? "application/json",
  });
  res.end(route?.body ?? JSON.stringify({ title: "Not Found" }));
}).listen(port, () => console.log(`stub api on ${port}`));
