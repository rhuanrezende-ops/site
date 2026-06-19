import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const RhuanPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsOpen(true);
      setTimeout(() => setIsVisible(true), 50);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => setIsOpen(false), 300);
  };

  if (!isOpen) return null;

  return (
    <div
      data-testid="rhuan-popup-overlay"
      onClick={handleClose}
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        data-testid="rhuan-popup-content"
        onClick={(e) => e.stopPropagation()}
        className={`relative mx-4 max-w-md w-full rounded-2xl bg-gradient-to-br from-emerald-600 via-green-700 to-emerald-800 p-8 shadow-2xl ring-1 ring-white/20 transition-all duration-300 ${
          isVisible ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'
        }`}
      >
        <button
          data-testid="rhuan-popup-close-btn"
          onClick={handleClose}
          aria-label="Fechar popup"
          className="absolute top-3 right-3 rounded-full p-2 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-white/15 ring-2 ring-white/30 flex items-center justify-center">
            <span className="text-3xl">🌾</span>
          </div>

          <h2
            data-testid="rhuan-popup-title"
            className="text-2xl md:text-3xl font-bold text-white tracking-tight"
          >
            Feito por Rhuan — 1°B
          </h2>

          <p className="text-white/85 text-sm md:text-base leading-relaxed">
            Bem-vindo ao site! Este projeto foi desenvolvido por
            <span className="font-semibold text-white"> Rhuan </span>
            da turma <span className="font-semibold text-white">1°B</span>.
          </p>

          <button
            data-testid="rhuan-popup-ok-btn"
            onClick={handleClose}
            className="mt-2 w-full rounded-full bg-white text-emerald-800 font-semibold py-2.5 hover:bg-emerald-50 transition-colors shadow-lg"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};

export default RhuanPopup;
