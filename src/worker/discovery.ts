export interface DiscoveredRepo { slug: string; name: string; website: string; githubUrl: string; description: string; topic: string; stars: number; license: string; sourceUpdatedAt: string; }
export async function listDiscoveredTools(db: D1Database | undefined, limit = 18): Promise<DiscoveredRepo[]> {
  if (!db) return [];
  const res = await db.prepare(`SELECT slug, name, website, github_url AS githubUrl, description, topic, stars, license, source_updated_at AS sourceUpdatedAt FROM discovered_rental_tools WHERE status = 'active' ORDER BY stars DESC LIMIT ?1`).bind(limit).all();
  return (res.results || []) as unknown as DiscoveredRepo[];
}
export async function runDiscoverySync(db: D1Database | undefined): Promise<{ inserted: number }> {
  if (!db) return { inserted: 0 };
  const queries = [["asset+management+inventory+stars:>100+archived:false", "oss-rental"], ["equipment+rental+booking+stars:>20+archived:false", "oss-rental"]];
  const now = new Date().toISOString(); let inserted = 0;
  for (const [q, topic] of queries) {
    try {
      const resp = await fetch(`https://api.github.com/search/repositories?q=${q}&sort=updated&order=desc&per_page=10`, { headers: { "User-Agent": "gear-grouse-dir/1.0", Accept: "application/vnd.github+json" } });
      if (!resp.ok) continue;
      const data = (await resp.json()) as { items?: Array<Record<string, unknown>> };
      for (const item of data.items || []) {
        const fn = String(item.full_name || ""); const lic = String(((item.license as Record<string, unknown> | null)?.spdx_id) || "");
        if (!fn || !lic || lic === "NOASSERTION") continue;
        const slug = fn.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 64);
        await db.prepare(`INSERT INTO discovered_rental_tools (slug, name, website, github_url, description, topic, stars, license, source_updated_at, status, discovered_at, refreshed_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 'pending', ?10, ?10) ON CONFLICT(slug) DO UPDATE SET stars=excluded.stars, source_updated_at=excluded.source_updated_at, refreshed_at=excluded.refreshed_at`).bind(slug, String(item.name || fn), String(item.homepage || item.html_url || ""), String(item.html_url || ""), String(item.description || "").slice(0, 220), topic, Number(item.stargazers_count || 0), lic, String(item.pushed_at || now), now).run();
        inserted++;
      }
    } catch { /* skip */ }
  }
  return { inserted };
}
