const COLORS = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--chart-1)", "var(--chart-2)"];
const BUBBLES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100, size: 30 + ((i * 53) % 90), delay: -((i * 7) % 18), dur: 14 + ((i * 11) % 12), color: COLORS[i % COLORS.length],
}));

export function BackgroundBubbles() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {BUBBLES.map((b, i) => (
        <span key={i} className="bg-bubble absolute top-0 rounded-full opacity-40"
          style={{ left: `${b.left}%`, width: b.size, height: b.size, animation: `float-up ${b.dur}s linear ${b.delay}s infinite`,
            background: `radial-gradient(circle at 30% 30%, oklch(1 0 0 / 70%), ${b.color} 45%, transparent 75%)` }} />
      ))}
    </div>
  );
}
