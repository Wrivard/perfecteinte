import { Link } from "wouter";
import { Facebook } from "lucide-react";
import logo from "@/assets/perfecteinte-logo.png";

export function Footer() {
  return (
    <footer className="bg-[#1b1b1b] pt-12 md:pt-16 pb-6 md:pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 mb-10 md:mb-12">
          <div className="space-y-4">
            <img loading="lazy" decoding="async" src={logo} alt="Perfecteinte — Vitres teintées et pare-pierre" className="w-[230px] md:w-[290px] h-auto" />
            <div>
              <h4 className="text-sm font-semibold text-white mb-1">Adresse</h4>
              <p className="text-sm text-gray-300 leading-relaxed">1950 Boulevard St-Jude,<br />Alma, QC</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-1">Contact</h4>
              <p className="text-sm text-gray-300">(418) 450-3990</p>
              <a href="mailto:Perfecteinte@hotmail.ca" className="text-sm text-gray-300 hover:text-accent">
                Perfecteinte@hotmail.ca
              </a>
            </div>
            <div className="flex gap-4 pt-2">
              <a href="https://www.facebook.com/fredperfecteinte" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-gray-400 hover:text-accent transition-colors"><Facebook className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4 uppercase">Navigation</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-sm text-gray-300 hover:text-accent transition-colors">Accueil</Link></li>
              <li><a href="/#a-propos" className="text-sm text-gray-300 hover:text-accent transition-colors">À Propos</a></li>
              <li><a href="/#services" className="text-sm text-gray-300 hover:text-accent transition-colors">Services</a></li>
              <li><a href="/#galerie" className="text-sm text-gray-300 hover:text-accent transition-colors">Galerie</a></li>
              <li><Link href="/rendez-vous" className="text-sm text-gray-300 hover:text-accent transition-colors">Obtenir une soumission</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 md:pt-8 border-t border-white/10 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center justify-items-center md:justify-items-stretch gap-4">
          <p className="text-xs md:text-sm text-gray-400 text-center md:text-left md:justify-self-start">
            &copy; {new Date().getFullYear()} Perfecteinte. Tous droits réservés
          </p>
          <a
            href="https://kua.quebec"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-0 items-center justify-center gap-1.5 text-[11px] leading-5 text-gray-400 transition-colors hover:text-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span>Fait localement par</span>
            <img src="/kua-logo.png" alt="KUA" className="h-4 w-auto max-w-full object-contain" />
          </a>
          <div className="text-xs md:text-sm text-gray-400 text-center md:text-right md:justify-self-end">
            <Link href="/politique-de-confidentialite" className="hover:text-accent transition-colors">Politique de confidentialité</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
