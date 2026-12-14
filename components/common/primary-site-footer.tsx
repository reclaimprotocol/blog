import { siteConfig } from "@/config/site";

const { links } = siteConfig;

const PrimarySiteFooter = () => {
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} Reclaim Protocol</span>
      <nav aria-label="Footer">
        <a href={links.home}>Home</a>
        <a href={links.build}>Build</a>
        <a href={links.whitepaper}>Whitepaper</a>
        <a href={links.github} rel="noopener noreferrer">GitHub</a>
        <a href={links.contact}>Contact us</a>
      </nav>
    </footer>
  );
};

export default PrimarySiteFooter;
