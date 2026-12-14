"use client";

import { useEffect, useState } from "react";

import type { TocEntry } from "@/lib/toc";

/**
 * The article's heading rail: a sticky "On this page" list on wide screens
 * (hidden on narrow ones). The section being read is marked
 * `aria-current="location"`.
 */
export function ArticleToc({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = entries
      .map((entry) => document.getElementById(entry.id))
      .filter((element): element is HTMLElement => element !== null);
    if (!headings.length) return;

    // The active section is the last heading above the top quarter of the viewport.
    const update = () => {
      const line = window.innerHeight * 0.25;
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
        else break;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [entries]);

  return (
    <aside className="article-toc" aria-label="On this page">
      <p className="rc-eyebrow">On this page</p>
      <nav>
        {entries.map((entry) => (
          <a
            key={entry.id}
            className="article-toc__link"
            data-depth={entry.depth}
            href={`#${entry.id}`}
            aria-current={active === entry.id ? "location" : undefined}
          >
            {entry.title}
          </a>
        ))}
      </nav>
    </aside>
  );
}
