"use client";

import { useEffect } from "react";
import { initReclaimBehaviors } from "@reclaimprotocol/design/behaviors";

/**
 * Starts the @reclaimprotocol/design browser behaviors once for the document:
 * pointer-tracked glow and press feedback, dialogs, copy buttons, expansions,
 * and the scroll-linked guilloche, which repaints itself when the theme changes.
 *
 * The package's theme controller is off: next-themes owns the theme (it sets
 * `data-theme` and the `dark` class on <html> before paint, so there's no flash).
 */
export function ReclaimBehaviors() {
  useEffect(() => initReclaimBehaviors(document, { theme: false }).destroy, []);
  return null;
}
