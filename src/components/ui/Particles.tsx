const DOTS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 9) % 97}%`,
  top: `${(i * 53 + 17) % 91}%`,
  size: 2 + (i % 3),
  delay: -(i * 1.3),
  duration: 9 + (i % 5) * 2,
}));

export function Particles() {
  return (
    <div className="particles" aria-hidden="true">
      {DOTS.map((d, i) => (
        <i key={i} style={{ left: d.left, top: d.top, width: d.size, height: d.size, animationDelay: `${d.delay}s`, animationDuration: `${d.duration}s` }} />
      ))}
    </div>
  );
}
