import Link from "next/link";
import markBlue from "@reclaimprotocol/design/assets/brand/identity/mark-blue-transparent.png";
import markWhite from "@reclaimprotocol/design/assets/brand/identity/mark-white-transparent.png";
import { siteConfig } from "@/config/site";
import { RcIcon } from "@/components/design/rc-icon";
import { ThemeToggle } from "@/components/design/theme-toggle";

const { links } = siteConfig;

/** Site app bar from @reclaimprotocol/design ("Site pages" pattern). */
const PrimarySiteNav = () => {
  return (
    <header className="rc-app-bar site-app-bar">
      <a className="rc-app-bar__brand" href={links.home} aria-label="Reclaim home">
        {/* CSS shows one mark per theme (see .site-brand-mark in globals.css). */}
        <img className="site-brand-mark" data-for-theme="light" src={markBlue.src} alt="" width={32} height={32} />
        <img className="site-brand-mark" data-for-theme="dark" src={markWhite.src} alt="" width={32} height={32} />
      </a>
      <nav className="rc-app-bar__nav" aria-label="Site">
        <Link className="rc-nav-link" href="/posts" aria-current="page">
          <span>Blog</span>
        </Link>
        <a className="rc-nav-link" href={links.whitepaper}>
          <span>Whitepaper</span>
        </a>
        <a className="rc-nav-link" href={links.contact}>
          <span>Contact us</span>
        </a>
      </nav>
      <div className="rc-app-bar__actions">
        <ThemeToggle />
        <a
          className="rc-button"
          data-variant="primary"
          data-size="xl"
          href={links.build}
        >
          For developers
          <RcIcon name="arrowRight" />
        </a>
      </div>
    </header>
  );
};

export default PrimarySiteNav;
