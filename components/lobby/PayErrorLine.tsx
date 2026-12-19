"use client";

import Link from "next/link";
import { FEE_AMOUNT } from "@/lib/contracts";
import { fmtUsdt } from "@/lib/round";
import { useIsMiniPay } from "@/lib/minipay";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n";

/** Deeplink oficial de MiniPay para recargar USDT sin salir de la app. */
const MINIPAY_ADD_CASH = "https://link.minipay.xyz/add_cash?tokens=USDT";

/** Errores que se arreglan recargando: los únicos que ofrecen el enlace. */
const FUNDS_ERRORS: MessageKey[] = [
  "pay.error.insufficient",
  "pay.error.fee_usdt",
  "pay.error.fee_celo",
];

/**
 * El error de una jugada, pegado al botón de la boleta (inicio y resultado).
 *
 * Si lo que faltó fue plata, el camino de recarga va en la misma línea: dentro
 * de MiniPay es su pantalla nativa; fuera, la cartera del perfil, que es donde
 * están el CELO y el USDT con sus enlaces. Antes solo el inicio lo ofrecía, y
 * "Jugar otra" sin saldo terminaba en un texto sin salida.
 */
export default function PayErrorLine({ error }: { error: MessageKey }) {
  const t = useT();
  const inMiniPay = useIsMiniPay();
  return (
    <p className="ticket-error" aria-live="polite">
      {t(error, { fee: fmtUsdt(FEE_AMOUNT) })}
      {FUNDS_ERRORS.includes(error) && (
        <>
          {" "}
          {inMiniPay ? (
            <a className="ticket-addcash" href={MINIPAY_ADD_CASH}>
              {t("lobby.addcash")}
            </a>
          ) : (
            <Link className="ticket-addcash" href="/perfil">
              {t("lobby.addfunds")}
            </Link>
          )}
        </>
      )}
    </p>
  );
}
