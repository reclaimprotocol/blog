"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import {
  createCopyController,
  createDialogController,
  createExpansionController,
  createGlowController,
  createGuillocheController,
  type ReclaimController,
} from "@reclaimprotocol/design/behaviors";

/**
 * Starts the @reclaimprotocol/design browser behaviors once for the document:
 * pointer-tracked glow and press feedback, dialogs, copy buttons, expansions,
 * and the scroll-linked guilloche.
 *
 * The package's theme controller is left out on purpose: next-themes owns the
 * theme (it sets `data-theme` on <html> before paint, so there's no flash).
 */
export function ReclaimBehaviors() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const controllers: ReclaimController[] = [
      createGlowController(document),
      createDialogController(document),
      createCopyController(document),
      createExpansionController(document),
    ];
    return () => controllers.forEach((controller) => controller.destroy());
  }, []);

  // The guilloche reads its ink color from the tokens when it paints, so
  // rebuild it when the theme changes.
  useEffect(() => {
    const guilloche = createGuillocheController(document);
    return () => guilloche.destroy();
  }, [resolvedTheme]);

  return null;
}
