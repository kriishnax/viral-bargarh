import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Play,
  Search,
  ChevronRight,
  MapPin,
  Newspaper,
  GraduationCap,
  Trophy,
  BriefcaseBusiness,
  CalendarDays,
  Youtube,
} from "lucide-react";
import { Locale, pick } from "@/lib/news";
import { demoArticles } from "@/lib/seed-data";

function fmt(date: any) {
  return date
    ? new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(date))
    : "Just now";
}
function img(x: any) {
  return x?.featuredImage || x?.thumbnailUrl || "";
}
const bg = (x: any) => (img(x) ? { backgroundImage: `url(${img(x)})` } : {});

export default function Home({ locale, data }: { locale: Locale; data: any }) {
  const odia = locale === "or";
  const articles = data.latest?.length ? data.latest : demoArticles;
  const featured = data.featured?.length ? data.featured : articles.slice(0, 4);
  const hero = featured[0] || articles[0];
  const trending = data.trending?.length ? data.trending : articles.slice(0, 5);
  const cats = data.categories?.length
    ? data.categories
    : [
        { slug: "bargarh", nameEn: "Bargarh", nameOr: "ବରଗଡ଼" },
        { slug: "odisha", nameEn: "Odisha", nameOr: "ଓଡ଼ିଶା" },
        { slug: "india", nameEn: "India", nameOr: "ଭାରତ" },
        { slug: "business", nameEn: "Business", nameOr: "ବ୍ୟବସାୟ" },
        { slug: "education", nameEn: "Education", nameOr: "ଶିକ୍ଷା" },
        { slug: "sports", nameEn: "Sports", nameOr: "କ୍ରୀଡ଼ା" },
      ];
  const quick = [
    { href: `/${locale}/category/bargarh`, icon: MapPin, en: "Bargarh", or: "ବରଗଡ଼" },
    { href: `/${locale}/category/odisha`, icon: Newspaper, en: "Odisha", or: "ଓଡ଼ିଶା" },
    { href: `/${locale}/category/education`, icon: GraduationCap, en: "Education", or: "ଶିକ୍ଷା" },
    { href: `/${locale}/category/business`, icon: BriefcaseBusiness, en: "Business", or: "ବ୍ୟବସାୟ" },
    { href: `/${locale}/events`, icon: CalendarDays, en: "Events", or: "ଇଭେଣ୍ଟ" },
    { href: `/${locale}/videos`, icon: Play, en: "Videos", or: "ଭିଡିଓ" },
    { href: `/${locale}/category/sports`, icon: Trophy, en: "Sports", or: "କ୍ରୀଡ଼ା" },
  ];

  return (
    <main className="site">
      <div className="breaking">
        <div className="breaking-inner">
          <b>
            <span /> {odia ? "ବ୍ରେକିଂ" : "BREAKING"}
          </b>
          <div className="ticker">
            {(data.breaking?.length ? data.breaking : articles.slice(0, 3)).map(
              (x: any) => (
                <Link key={x.id} href={`/${locale}/news/${x.slug}`}>
                  {pick(x, locale).title}
                </Link>
              ),
            )}
          </div>
          <div className="ticker-links">
            <span>Local first</span>
            <span>Independent</span>
          </div>
        </div>
      </div>

      <header className="header">
        <Link href={`/${locale}`} className="brand">
          <img src="/brand/logo.jpg" alt="Viral Bargarh" />
          <span>
            <strong>VIRAL</strong> BARGARH
            <small>{odia ? "ଖବର • କାହାଣୀ • ସ୍ୱର" : "News, stories, voices"}</small>
          </span>
        </Link>
        <nav aria-label="Sections">
          {cats.slice(0, 8).map((c: any) => (
            <Link key={c.slug} href={`/${locale}/category/${c.slug}`}>
              {odia ? c.nameOr : c.nameEn}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="lang" href={`/${locale === "en" ? "or" : "en"}`}>
            {locale === "en" ? "ଓଡ଼ିଆ" : "English"}
          </Link>
          <Link href={`/${locale}/search`} className="search" aria-label="Search">
            <Search size={18} />
          </Link>
        </div>
      </header>

      <section className="hero-wrap">
        <div className="hero2">
          <article className="hero2-lead" style={bg(hero)}>
            <span className="location">
              <MapPin size={13} /> Bargarh, Odisha
            </span>
            <div className="hero2-text">
              <span className="hero2-tag">{odia ? "ଆଜିର ପ୍ରମୁଖ ଖବର" : "Top story"}</span>
              <h1>
                {hero
                  ? pick(hero, locale).title
                  : odia
                    ? "ବରଗଡ଼ର ଆଜିର ପ୍ରମୁଖ ଖବର"
                    : "Today’s biggest story from Bargarh"}
              </h1>
              <p>
                {hero
                  ? pick(hero, locale).excerpt
                  : "Ground-level reporting, local voices and verified updates from Bargarh and Odisha."}
              </p>
              <Link
                className="primary-button"
                href={hero ? `/${locale}/news/${hero.slug}` : `/${locale}`}
              >
                {odia ? "ସମ୍ପୂର୍ଣ୍ଣ ଖବର ପଢ଼ନ୍ତୁ" : "Read full story"} <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>

          <aside className="hero2-side">
            <h2>{odia ? "ଟ୍ରେଣ୍ଡିଂ" : "Trending now"}</h2>
            {trending.slice(0, 4).map((x: any) => (
              <Link key={x.id} href={`/${locale}/news/${x.slug}`}>
                {pick(x, locale).title}
                <small>
                  {odia ? x.category?.nameOr : x.category?.nameEn}
                </small>
              </Link>
            ))}
          </aside>
        </div>

        <nav className="quick-pills" aria-label="Quick links">
          {quick.map(({ href, icon: Icon, en, or }) => (
            <Link key={href} href={href}>
              <Icon size={17} />
              {odia ? or : en}
            </Link>
          ))}
        </nav>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{odia ? "ସର୍ବଶେଷ ଖବର" : "Latest news"}</h2>
          <Link href={`/${locale}/category/bargarh`}>
            View all <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="latest-layout">
          <article className="featured-news">
            <Link
              href={`/${locale}/news/${articles[0]?.slug}`}
              className="featured-thumb"
              style={bg(articles[0])}
            >
              <span>
                {odia ? articles[0]?.category?.nameOr : articles[0]?.category?.nameEn}
              </span>
            </Link>
            <div>
              <small>
                <Clock3 size={13} /> {fmt(articles[0]?.publishedAt)}
              </small>
              <h3>
                <Link href={`/${locale}/news/${articles[0]?.slug}`}>
                  {pick(articles[0], locale).title}
                </Link>
              </h3>
              <p>{pick(articles[0], locale).excerpt}</p>
            </div>
          </article>
          <div className="news-list">
            {articles.slice(1, 6).map((x: any) => (
              <article key={x.id}>
                <Link
                  className="news-list-thumb"
                  href={`/${locale}/news/${x.slug}`}
                  style={bg(x)}
                  aria-label={pick(x, locale).title}
                />
                <div>
                  <small>
                    {odia ? x.category?.nameOr : x.category?.nameEn} · {fmt(x.publishedAt)}
                  </small>
                  <h3>
                    <Link href={`/${locale}/news/${x.slug}`}>{pick(x, locale).title}</Link>
                  </h3>
                </div>
                <ChevronRight size={17} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dark-section">
        <div className="section dark-inner">
          <div className="section-head">
            <h2>{odia ? "ବରଗଡ଼ ନାଓ" : "Bargarh now"}</h2>
            <span className="live-pill">● Live updates</span>
          </div>
          <div className="now-grid">
            <div className="now-feature">
              <h3>
                {odia
                  ? "ଆପଣଙ୍କ ସହର, ଆପଣଙ୍କ ସ୍ୱର, ଆପଣଙ୍କ ଖବର।"
                  : "Your town, your voices, your news."}
              </h3>
              <p>
                {odia
                  ? "ସ୍ଥାନୀୟ ଅପଡେଟ୍, ନାଗରିକ ସମସ୍ୟା, ଇଭେଣ୍ଟ ଓ ଜନସ୍ୱର।"
                  : "Local news, civic updates, events, public voices and stories from every corner of the district."}
              </p>
              <Link className="dark-button" href={`/${locale}/category/bargarh`}>
                Explore Bargarh <ArrowRight size={15} />
              </Link>
            </div>
            <div className="live-list">
              {(data.liveUpdates?.length ? data.liveUpdates : []).map((x: any) => (
                <div key={x.id}>
                  <time>{fmt(x.createdAt)}</time>
                  <span />
                  <p>{odia ? x.textOr : x.textEn}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{odia ? "ଭାଇରାଲ ଭିଡିଓ" : "Viral videos"}</h2>
          <Link href={`/${locale}/videos`}>
            View videos <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="video-grid">
          {(data.videos?.length ? data.videos : [1, 2, 3]).slice(0, 3).map((x: any, i: number) => (
            <article className="video-card" key={x.id || i}>
              <Link
                href={x.videoUrl || `/${locale}/videos`}
                className="video-thumb"
                style={x.thumbnailUrl ? { backgroundImage: `url(${x.thumbnailUrl})` } : {}}
                aria-label="Play video"
              >
                <span>
                  <Play fill="white" size={20} />
                </span>
              </Link>
              <h3>
                {x.titleEn ? (odia ? x.titleOr : x.titleEn) : `Viral Bargarh video report #${i + 1}`}
              </h3>
              <small>
                <Youtube size={14} /> Watch report
              </small>
            </article>
          ))}
        </div>
      </section>

      {/* Replace your whole <footer> in Home.tsx with this */}
<footer className="footer">
  <div className="footer-main">
    <div className="footer-brand-col">
      <Link className="footer-brand" href={`/${locale}`}>
        <img src="/brand/logo.jpg" alt="" />
        <span>
          <strong>VIRAL</strong> BARGARH
        </span>
      </Link>
      <p>
        {odia
          ? "ବରଗଡ଼ର ସ୍ୱର। ଖବର ବାହାରର କାହାଣୀ।"
          : "Bargarh’s voice. Beyond the headlines."}
      </p>
      <div className="socials">
        {/* replace # with your real profile links */}
        <a href="#" aria-label="Viral Bargarh on YouTube">YouTube</a>
        <a href="#" aria-label="Viral Bargarh on Facebook">Facebook</a>
        <a href="#" aria-label="Viral Bargarh on Instagram">Instagram</a>
      </div>
    </div>

    <nav className="footer-col" aria-label="Explore">
      <h3>{odia ? "ଅନ୍ୱେଷଣ" : "Explore"}</h3>
      <Link href={`/${locale}/category/bargarh`}>Bargarh</Link>
      <Link href={`/${locale}/category/odisha`}>Odisha</Link>
      <Link href={`/${locale}/category/business`}>Business</Link>
      <Link href={`/${locale}/category/sports`}>Sports</Link>
      <Link href={`/${locale}/videos`}>Videos</Link>
    </nav>

    <nav className="footer-col" aria-label="Company">
      <h3>{odia ? "କମ୍ପାନୀ" : "Company"}</h3>
      <Link href="#about">About</Link>
      <Link href="#contact">Contact</Link>
      <Link href="#advertise">Advertise</Link>
    </nav>

    <nav className="footer-col" aria-label="Language">
      <h3>{odia ? "ଭାଷା" : "Language"}</h3>
      <Link href="/en">English</Link>
      <Link href="/or">ଓଡ଼ିଆ</Link>
    </nav>
  </div>

  <div className="footer-bottom">
    <span>© {new Date().getFullYear()} Viral Bargarh</span>
    <span>Local stories • Real people • Stronger Bargarh</span>
  </div>
</footer>

    </main>
  );
}
