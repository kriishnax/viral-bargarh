import { prisma } from "@/lib/prisma";
import Link from "next/link";
export default async function AdminDashboard() {
  let counts = { articles: 0, published: 0, drafts: 0, users: 0 };
  let recent: any[] = [];
  try {
    const [articles, published, drafts, users] = await Promise.all([
  prisma.article.count(),
  prisma.article.count({ where: { status: 'PUBLISHED' } }),
  prisma.article.count({ where: { status: 'DRAFT' } }),
  prisma.user.count(),
]);

counts = { articles, published, drafts, users };
    recent = await prisma.article.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { category: true },
    });
  } catch {}
  return (
    <>
      <div className="admin-top">
        <div>
          <p className="kicker">NEWSROOM CONTROL CENTER</p>
          <h1>Dashboard</h1>
        </div>
        <Link className="admin-primary" href="/admin/articles/new">
          + New article
        </Link>
      </div>
      <div className="stats">
        <div>
          <span>Total articles</span>
          <b>{counts.articles}</b>
        </div>
        <div>
          <span>Published</span>
          <b>{counts.published}</b>
        </div>
        <div>
          <span>Drafts</span>
          <b>{counts.drafts}</b>
        </div>
        <div>
          <span>Users</span>
          <b>{counts.users}</b>
        </div>
      </div>
      <section className="admin-panel">
        <div className="panel-head">
          <h2>Recent articles</h2>
          <Link href="/admin/articles">View all →</Link>
        </div>
        <div className="admin-table">
          {recent.map((a) => (
            <div className="table-row" key={a.id}>
              <div>
                <b>{a.titleEn}</b>
                <small>{a.category.nameEn}</small>
              </div>
              <span className={`status ${a.status.toLowerCase()}`}>
                {a.status}
              </span>
              <Link href={`/admin/articles/${a.id}`}>Edit</Link>
            </div>
          ))}
          {!recent.length && (
            <p className="empty">
              No articles yet. Run the seed command or create your first
              article.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
