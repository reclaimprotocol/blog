import { iconParts, type ReclaimIconName } from "@reclaimprotocol/design/icons";

/**
 * Renders a @reclaimprotocol/design icon as a real <svg> element, so the
 * package's direct-child selectors (`.rc-button > svg`, `.rc-nav-link > svg`)
 * match. The SVG bodies are static strings shipped with the package.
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
  const { viewBox, body, attributes } = iconParts(name);
  const { "aria-hidden": _hidden, ...presentation } = attributes;
  return (
    <svg
      {...presentation}
      className={className}
      viewBox={viewBox}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
