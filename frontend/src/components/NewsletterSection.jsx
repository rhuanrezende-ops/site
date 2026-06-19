import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    toast.success('Assinatura confirmada! Você receberá o boletim às 6h.');
    setEmail('');
  };

  return (
    <section id="newsletter" className="relative py-24">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            Receba o boletim do agro toda manhã,{' '}
            <span className="text-white/60">antes do mercado abrir.</span>
          </h2>
          <p className="mt-4 text-white/40">
            Cotações, clima e análises — direto no seu e-mail às 6h.
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          onSubmit={handleSubmit}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 justify-center"
        >
          <div className="relative w-full max-w-md">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full bg-transparent border-b border-white/25 py-3 text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors text-sm"
            />
          </div>
          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition whitespace-nowrap"
          >
            Assinar
          </motion.button>
        </motion.form>
      </div>
    </section>
  );
}