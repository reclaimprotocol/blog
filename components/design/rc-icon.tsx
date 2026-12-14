import { icon, type ReclaimIconName } from "@reclaimprotocol/design/icons";

const VIEW_BOX = /viewBox="([^"]+)"/;
const BODY = /^<svg[^>]*>([\s\S]*)<\/svg>$/;

/**
 * Renders a @reclaimprotocol/design icon as a real <svg> element, so the
 * package's direct-child selectors (`.rc-button > svg`, `.rc-nav-link > svg`)
 * still match. The SVG bodies are static strings shipped with the package.
 */
export function RcIcon({
  name,
  label,
  className,
}: {
  name: ReclaimIconName;
  label?: string;
  className?: string;
}) {
  const source = icon(name);
  return (
    <svg
      className={className}
      viewBox={VIEW_BOX.exec(source)?.[1] ?? "0 0 24 24"}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      focusable="false"
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      dangerouslySetInnerHTML={{ __html: BODY.exec(source)?.[1] ?? "" }}
    />
  );
}
