"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "@/lib/i18n/client";

interface ProofRange {
  alias: string | null;
  txHash: string;
  tickets: number;
  from: number;
  to: number;
}

interface Proof {
  round: string;
  deck: number;
  seedSource: "block" | "fallback" | "none";
  blockNumber: string | null;
  blockHash: string | null;
  seed: string | null;
  totalTickets: number;
  winningTicket: number | null;
  winnerAlias: string | null;
  winnerTxHash: string | null;
  ranges: ProofRange[];
}

async function fetchProof(round: string, deck: number): Promise<Proof> {
  const res = await fetch(`/api/draw?deck=${deck}&round=${round}`);
  if (!res.ok) throw new Error("draw_proof_failed");
  return (await res.json()) as Proof;
}

const short = (hex: string): string => `${hex.slice(0, 10)}…${hex.slice(-6)}`;

/**
 * "¿Cómo se sorteó?" en una tarjeta del historial. Plegado por defecto y sin
 * pedir nada hasta que se abre: la mayoría no lo mira, y quien lo mira quiere
 * poder recomputarlo — bloque, semilla, boleto ganador y cada rango.
 *
 * Los rangos van con alias y el txHash de la partida, nunca con direcciones
 * (MiniPay prohíbe mostrarlas).
 */
export default function DrawProof({ round, deck }: { round: string; deck: number }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { data, status } = useQuery({
    queryKey: ["draw-proof", round, deck],
    queryFn: () => fetchProof(round, deck),
    enabled: open,
    staleTime: Infinity,
  });

  return (
    <div className="draw-proof">
      <button
        type="button"
        className="draw-proof-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? t("hist.draw.hide") : t("hist.draw.show")}
      </button>

      {open && status === "pending" && (
        <p className="draw-proof-note">{t("hist.loading")}</p>
      )}
      {open && status === "error" && (
        <p className="draw-proof-note">{t("hist.draw.error")}</p>
      )}
      {open && status === "success" && data && (
        <div className="draw-proof-body">
          <p className="draw-proof-note">
            {data.seedSource === "block"
              ? t("hist.draw.how_block")
              : data.seedSource === "fallback"
                ? t("hist.draw.how_fallback")
                : t("hist.draw.how_none")}
          </p>
          <dl className="draw-proof-facts">
            {data.blockNumber && (
              <>
                <dt>{t("hist.draw.block")}</dt>
                <dd>
                  <a
                    href={`https://celoscan.io/block/${data.blockNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    #{data.blockNumber} ↗
                  </a>
                </dd>
              </>
            )}
            {data.seed && (
              <>
                <dt>{t("hist.draw.seed")}</dt>
                <dd className="draw-proof-mono" title={data.seed}>
                  {short(data.seed)}
                </dd>
              </>
            )}
            <dt>{t("hist.draw.tickets")}</dt>
            <dd>{data.totalTickets}</dd>
            {data.winningTicket !== null && (
              <>
                <dt>{t("hist.draw.winning")}</dt>
                <dd>
                  {t("hist.draw.winning_value", {
                    n: data.winningTicket,
                    total: data.totalTickets,
                  })}
                </dd>
              </>
            )}
          </dl>
          {data.ranges.length > 0 && (
            <ol className="draw-proof-ranges">
              {data.ranges.map((r) => (
                <li
                  key={r.txHash}
                  className={r.txHash === data.winnerTxHash ? "won" : undefined}
                >
                  <span>{r.alias ?? t("hist.unnamed")}</span>
                  <span className="draw-proof-mono">
                    {r.tickets === 1
                      ? t("hist.draw.range_one", { from: r.from })
                      : t("hist.draw.range", { from: r.from, to: r.to - 1 })}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
