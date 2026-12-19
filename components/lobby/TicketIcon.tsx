/**
 * Boleto del sorteo dibujado, no el emoji 🎟️: cada teléfono pinta ese emoji a
 * su manera (en algunos sale como una línea negra) y aquí el boleto es parte
 * del diseño. Hereda el color con `currentColor`.
 *
 * `ghost` es el hueco de un boleto que todavía no se tiene: contorno punteado.
 */
export default function TicketIcon({
  ghost = false,
  className,
}: {
  ghost?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 22 15"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2 1h18a1 1 0 0 1 1 1v3.2a2.3 2.3 0 0 0 0 4.6V13a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V9.8a2.3 2.3 0 0 0 0-4.6V2a1 1 0 0 1 1-1z"
        fill={ghost ? "none" : "currentColor"}
        stroke="currentColor"
        strokeWidth={ghost ? 1.6 : 0}
        strokeDasharray={ghost ? "2 2" : undefined}
      />
      {!ghost && (
        <path
          d="M14.5 3v9"
          stroke="var(--ink)"
          strokeWidth="1.3"
          strokeDasharray="1.6 1.6"
          opacity="0.6"
        />
      )}
    </svg>
  );
}
