const BLOBS = 4;
const SPARKLES = 12;

/**
 * The design package's ambient background (`.rc-ambient`): two corner glows,
 * slow-drifting violet blobs with faded edges, and occasional sparkles. CSS
 * only and decorative; still under `prefers-reduced-motion`.
 */
export function AmbientBackground() {
  return (
    <div className="rc-ambient" aria-hidden="true">
      {Array.from({ length: BLOBS }, (_, index) => (
        <span key={`blob-${index}`} className="rc-ambient__blob" />
      ))}
      {Array.from({ length: SPARKLES }, (_, index) => (
        <i key={`sparkle-${index}`} className="rc-ambient__sparkle" />
      ))}
    </div>
  );
}
