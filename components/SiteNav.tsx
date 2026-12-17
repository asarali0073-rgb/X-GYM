"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type MouseEvent } from "react";

const slug = (s: string) => s.toLowerCase().replace(/ /g, "-");

const MENU: [string, string[]][] = [
  ["Home", []],
  ["Training", ["Strength", "Conditioning", "Beginner start", "Personal training"]],
  ["Zones", ["Strength Zone", "Cardio Deck", "Free Weights", "Recovery Corner"]],
  ["Coaches", []],
  ["Membership", ["Core", "Pro", "Elite"]],
  ["Visit", ["Opening hours", "Address", "Book a visit"]],
];

const INDEX = MENU.flatMap(([page, subs]) => {
  const base = page === "Home" ? "/" : `/${slug(page)}`;
  return [[page, base], ...subs.map((s) => [s, `${base}#${slug(s)}`])];
});

export default function SiteNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const close = (e: MouseEvent<HTMLElement>) => {
    e.currentTarget.blur();
    setOpen(false);
    setSearch(false);
    setQ("");
  };
  const found = INDEX.filter(([n]) => n.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <header className="nav" onKeyDown={(e) => e.key === "Escape" && (setSearch(false), setOpen(false))}>
      <Link className="logo" href="/" aria-label="X GYM home">
        <span>X</span>
        <span className="gym">Gym</span>
      </Link>
      <nav id="menu" className={open ? "links open" : "links"} aria-label="Main">
        {MENU.map(([page, subs]) => {
          const href = page === "Home" ? "/" : `/${slug(page)}`;
          return (
            <div className="item" key={page}>
              <Link href={href} aria-current={path === href ? "page" : undefined} onClick={(e) => { close(e); if (path === "/" && href === "/") window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                {page}
                {subs.length > 0 && <span className="caret" aria-hidden="true" />}
              </Link>
              {subs.length > 0 && (
                <div className="drop">
                  {subs.map((s) => (
                    <Link key={s} href={`${href}#${slug(s)}`} onClick={close}>{s}</Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <Link className="mlogin" href="/login" onClick={close}>Login</Link>
      </nav>
      <div className="navright">
        <Link className="login" href="/login">Login</Link>
        <button type="button" className="find" aria-expanded={search} onClick={() => setSearch(!search)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7" />
            <path d="M15.8 15.8 21 21" />
          </svg>
          <span className="sr">Search</span>
        </button>
        <Link className="trial" href="/visit#book-a-visit">Start Free Trial</Link>
        <button type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {search && (
        <div className="searchbox">
          <input autoFocus type="search" aria-label="Search the site" placeholder="Search training, zones, plans" value={q} onChange={(e) => setQ(e.target.value)} />
          {found.length === 0 && <p>No match. Try “strength” or “Pro”.</p>}
          {found.slice(0, 7).map(([n, h]) => (
            <Link key={h} href={h} onClick={close}>{n}</Link>
          ))}
        </div>
      )}
    </header>
  );
}
