/**
 * Símbolo: estrela de oito pontas lapidada. Cada ponta tem uma face clara e
 * outra em sombra, como as facetas de uma pedra. Usa as cores do tema, por
 * isso funciona em fundos claros e escuros.
 */
const tips = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4 - Math.PI / 2;
  const long = i % 2 === 0 ? 48 : 27;
  const point = (angle: number, r: number) => `${(50 + Math.cos(angle) * r).toFixed(2)},${(50 + Math.sin(angle) * r).toFixed(2)}`;
  return {
    light: `M50,50 L${point(a - Math.PI / 8, 11)} L${point(a, long)} Z`,
    dark: `M50,50 L${point(a, long)} L${point(a + Math.PI / 8, 11)} Z`,
  };
});

export function Symbol({ size = 28 }: { size?: number }) {
  return (
    <svg className="symbol" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {tips.map((t, i) => (
        <g key={i}>
          <path d={t.light} fill="var(--gold-soft)" />
          <path d={t.dark} fill="var(--gold)" />
        </g>
      ))}
    </svg>
  );
}

export function Logo({ stacked = false }: { stacked?: boolean }) {
  return (
    <span className={stacked ? 'logo logo--stacked' : 'logo'}>
      <Symbol size={stacked ? 48 : 22} />
      <span className="logo__word">
        Luce <i>e</i> Lusso
      </span>
    </span>
  );
}
