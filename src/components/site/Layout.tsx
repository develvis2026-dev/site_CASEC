import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function PageHeader({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 -right-20 size-[400px] rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute top-20 -left-20 size-[300px] rounded-full bg-primary-glow/10 blur-3xl" />
      </div>
      <div className="container-x mx-auto max-w-7xl py-24 md:py-32">
        {eyebrow && <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold mb-4">{eyebrow}</div>}
        <h1 className="font-display text-4xl md:text-6xl font-bold max-w-4xl leading-[1.05]">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">{lead}</p>}
      </div>
    </section>
  );
}
