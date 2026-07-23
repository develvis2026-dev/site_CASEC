import { useEffect, useRef, useState, type ComponentType } from "react";

type StatCardVariant = "hero" | "card" | "dark";

type StatCardProps = {
  value: number;
  label: string;
  suffix?: string;
  icon?: ComponentType<{ className?: string }>;
  variant?: StatCardVariant;
};

// Formatage explicite (pas de toLocaleString() sans locale, ambigu selon l'environnement
// d'exécution SSR) — reproduit le séparateur "6 000" déjà utilisé partout sur le site.
function formatNumber(n: number) {
  return n.toLocaleString("fr-FR");
}

function useCounter(target: number, active: boolean, duration = 1800) {
  const [val, setVal] = useState(active ? 0 : target);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          setVal(Math.floor(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, duration, active]);
  return { val, ref };
}

// Une seule source pour les 3 traitements visuels déjà en place sur le site (hero animé de
// l'accueil, carte claire d'impact, carte sombre de partenaires) — même design pixel pour
// pixel qu'avant, juste factorisé pour ne plus dupliquer le JSX sur chaque page.
export function StatCard({ value, label, suffix = "+", icon: Icon, variant = "card" }: StatCardProps) {
  const animate = variant === "hero";
  const { val, ref } = useCounter(value, animate);
  const display = formatNumber(animate ? val : value);

  if (variant === "hero") {
    return (
      <div className="border-l-2 border-primary pl-5 py-2">
        <div className="font-display text-4xl md:text-5xl font-bold tracking-tight">
          <span ref={ref}>{display}</span>
          <span className="text-primary">{suffix}</span>
        </div>
        <div className="mt-1 text-sm text-muted-foreground uppercase tracking-wider">{label}</div>
      </div>
    );
  }

  if (variant === "dark") {
    return (
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
        {Icon && <Icon className="size-5 text-primary mb-2" />}
        <div className="font-display text-3xl font-bold text-primary">
          {display}
          {suffix}
        </div>
        <div className="mt-1 text-xs uppercase tracking-wider text-white/70">{label}</div>
      </div>
    );
  }

  return (
    <div className="p-8 rounded-3xl border border-border bg-card">
      {Icon && <Icon className="size-5 text-primary mb-2" />}
      <div className="font-display text-5xl font-bold text-gradient">
        {display}
        {suffix}
      </div>
      <div className="mt-2 text-sm uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
