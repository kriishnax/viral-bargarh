import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};
import {
  LayoutDashboard,
  Newspaper,
  FolderOpen,
  Users,
  Image as ImageIcon,
  Radio,
  LogOut,
  PlaySquare,
} from "lucide-react";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src="/brand/logo.jpg" alt="" />
          <div>
            <b>VIRAL</b> BARGARH<small>ADMIN CMS</small>
          </div>
        </div>
        <nav>
          <Link href="/admin">
            <LayoutDashboard size={17} /> Dashboard
          </Link>
          <Link href="/admin/articles">
            <Newspaper size={17} /> Articles
          </Link>
          <Link href="/admin/breaking">
            <Radio size={17} /> Breaking News
          </Link>
          <Link href="/admin/categories">
            <FolderOpen size={17} /> Categories
          </Link>
          <Link href="/admin/authors">
            <Users size={17} /> Authors
          </Link>
          <Link href="/admin/media">
            <ImageIcon size={17} /> Media
          </Link>
          <Link href="/admin/videos">
            <PlaySquare size={17} /> Videos
          </Link>
        </nav>
        <form action="/api/auth/logout" method="post">
          <button>
            <LogOut size={17} /> Logout
          </button>
        </form>
      </aside>
      <section className="admin-main">{children}</section>
    </div>
  );
}
