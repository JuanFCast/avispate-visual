"use client";

import { useEffect } from "react";
import { isChristmas } from "@/lib/season";

/**
 * Red de seguridad del modo navidad. El atributo `data-season` lo pone el
 * script del `<head>` antes de pintar, pero si React tuviera que rehacer el
 * árbol al hidratar (cualquier desajuste entre servidor y cliente), volvería a
 * escribir `<html>` con sus props y el atributo se perdería: la Navidad se
 * apagaría sola sin que nadie la tocara. Esto lo vuelve a poner al montar.
 */
export default function SeasonSync() {
  useEffect(() => {
    if (isChristmas()) document.documentElement.dataset.season = "navidad";
  }, []);
  return null;
}
