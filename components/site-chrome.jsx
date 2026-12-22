import Link from "next/link";
import { Brand } from "./common";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return <header className="bar"><div className="wrap site-nav">
    <Brand />
    <nav aria-label="Public website">
      <Link href="/">Home</Link>
      <Link href="/venues">Explore venues</Link>
      <Link href="/#how-to-book">How to book</Link>
    </nav>
    <ThemeToggle />
  </div></header>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="wrap">
    <span>Sports Management</span><Link href="/venues">Explore venues</Link>
  </div></footer>;
}
