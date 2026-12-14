const BLOBS = 4;
const SPARKLES = 12;

/**
 * Decorative page atmosphere behind the guilloche: the two corner glows from
 * the previous blog, a few slow-drifting purple blobs with fully faded edges,
 * and occasional sparkles. CSS only (see "Ambient background" in globals.css); it is
 * static under `prefers-reduced-motion`.
 */
export function AmbientBackground() {
  return (
    <div className="site-ambient" aria-hidden="true">
      <div className="site-ambient__glow" data-corner="start" />
      <div className="site-ambient__glow" data-corner="end" />
      {Array.from({ length: BLOBS }, (_, index) => (
        <div key={`blob-${index}`} className="site-ambient__blob" />
      ))}
      {Array.from({ length: SPARKLES }, (_, index) => (
        <span key={`sparkle-${index}`} className="site-ambient__sparkle" />
      ))}
    </div>
  );
}
