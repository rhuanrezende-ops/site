import { Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="sobre" className="relative border-t border-white/5 py-12">
      <div className="absolute inset-0 bg-[#080A0F]/50 backdrop-blur-sm" />
      <div className="relative mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-white/60">
          <Sprout className="h-5 w-5 text-primary" />
          <span className="font-display text-sm font-semibold">Campo Vivo</span>
        </div>
        <p className="text-xs text-white/30">
          © 2025 Campo Vivo. Dados e análises para o agronegócio brasileiro.
        </p>
      </div>
    </footer>
  );
}