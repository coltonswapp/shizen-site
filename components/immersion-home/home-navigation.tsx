"use client";

import Link from "next/link";
import { useRef } from "react";
import styles from "./immersion-home.module.css";

const sections = [
  ["#method", "How it works"],
  ["#lessons", "Stats"],
  ["#feed", "Feed"],
  ["#breakdown", "Breakdown"],
] as const;

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {sections.map(([href, label]) => (
        <a key={href} href={href} onClick={onNavigate}>{label}</a>
      ))}
      <Link className="nav-destination" href="/scenes" onClick={onNavigate}>Free scenes</Link>
    </>
  );
}

export function HomeNavigation() {
  const menu = useRef<HTMLElement>(null);

  return (
    <>
      <nav className={`nav ${styles.desktopNavigation}`} aria-label="Main">
        <NavigationLinks />
      </nav>
      <button className={styles.mobileMenuButton} type="button" aria-label="Navigation menu"
        popoverTarget="home-navigation">
        <span aria-hidden="true" />
      </button>
      <nav id="home-navigation" ref={menu} className={styles.mobileMenu} popover="auto" aria-label="Main">
        <NavigationLinks onNavigate={() => menu.current?.hidePopover()} />
      </nav>
    </>
  );
}
