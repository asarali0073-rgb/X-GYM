import type { ReactNode } from "react";
import SiteNav from "./SiteNav";

export default function Page({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <main className="page">
        <h1>{title}</h1>
        <p className="intro">{intro}</p>
        {children}
      </main>
      <footer className="foot">X GYM. Stronger starts here.</footer>
    </>
  );
}
