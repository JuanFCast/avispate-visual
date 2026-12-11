"use client";

/**
 * La hora del cierre de la ronda (00:00 UTC) en el reloj del teléfono.
 *
 * Antes la app decía "7 p. m. (Colombia)", que no le dice nada a quien juega
 * en Nairobi o Lagos — y casi todo MiniPay está allí. Aquí se formatea el
 * mismo instante universal en la zona horaria del dispositivo: en Nairobi sale
 * "3:00 a. m.", en Lagos "1:00 a. m.", en Bogotá "7:00 p. m.".
 *
 * En el servidor no se conoce la zona del jugador, así que el primer pintado
 * (y cualquier SSR) devuelve `null` y la pantalla pone "00:00 UTC"; al
 * hidratar, React cambia a la hora local sin aviso de desajuste. Módulo aparte
 * y sin dependencias pesadas para que el perfil pueda usarlo sin arrastrar
 * wagmi.
 */

import { useSyncExternalStore } from "react";
import { roundClosesAt } from "./round-time";
import { localeFor, type Lang } from "./i18n";

const UTC_FALLBACK = "00:00 UTC";

function noopSubscribe(): () => void {
  return () => {};
}

/** "3:00 a. m." / "3:00 AM": el próximo cierre, en hora local. */
export function formatLocalClose(lang: Lang, now: number = Date.now()): string {
  try {
    return new Intl.DateTimeFormat(localeFor(lang), {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(roundClosesAt(now)));
  } catch {
    return UTC_FALLBACK;
  }
}

/**
 * Hora local del cierre, o "00:00 UTC" mientras no hay navegador. El valor
 * cambia solo si cambia la zona del teléfono, así que no hace falta suscribirse
 * a nada: se relee en cada render.
 */
export function useLocalCloseTime(lang: Lang): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => formatLocalClose(lang),
    () => UTC_FALLBACK
  );
}
