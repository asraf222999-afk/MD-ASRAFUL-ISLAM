import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-black border-t border-white/10 pt-24 pb-12">
      <div className="max-w-screen-xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
          {/* Logo & Manifesto */}
          <div className="md:col-span-2 space-y-8">
            <Link to="/" className="text-2xl font-black tracking-tighter uppercase italic text-white flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-yellow flex items-center justify-center p-1">
                <img 
                  referrerPolicy="no-referrer"
                  src="https://img.freepik.com/free-vector/shield-with-arrows-logo-template_23-2148943717.jpg" 
                  alt="" 
                  className="w-full h-full object-contain brightness-0"
                />
              </div>
              HATTRIX
            </Link>
            <p className="text-xs uppercase tracking-[0.2em] font-medium text-white/30 leading-relaxed max-w-sm italic">
              By Bangladesh, For the World.<br/>
              Crafting high-end urban headwear for the modern pioneer.
            </p>
            <div className="flex gap-6">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 border border-white/5 flex items-center justify-center hover:bg-white hover:text-black transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-[10px] uppercase tracking-[0.4em] font-black text-white mb-8 border-b border-brand-yellow pb-2 inline-block">Direct Access</h4>
            <ul className="space-y-4">
              {[
                { name: 'Shop All', path: '/shop' },
                { name: 'Collections', path: '/shop' },
                { name: 'About Vault', path: '/about' },
                { name: 'Contact Link', path: '/contact' },
              ].map((link) => (
                <li key={link.name}>
                  <Link to={link.path} className="text-[10px] uppercase tracking-widest text-white/40 hover:text-brand-yellow flex items-center gap-2 group">
                    {link.name} <ArrowUpRight className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-[10px] uppercase tracking-[0.4em] font-black text-white mb-8 border-b border-brand-yellow pb-2 inline-block">Protocols</h4>
            <ul className="space-y-4">
              {[
                { name: 'FAQ / Help', path: '/faq' },
                { name: 'Shipment Tracking', path: '#' },
                { name: 'Returns Intel', path: '/faq' },
                { name: 'Privacy Policy', path: '/privacy' },
                { name: 'Terms of Service', path: '/terms' },
              ].map((link) => (
                <li key={link.name}>
                  <Link to={link.path} className="text-[10px] uppercase tracking-widest text-white/40 hover:text-brand-yellow flex items-center gap-2 group">
                    {link.name} <ArrowUpRight className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-[9px] uppercase tracking-[0.4em] font-bold text-white/20">
            © 2024 HATTRIX — ALL LOGISTICS SECURED
          </div>
          <div className="flex gap-12 text-[9px] uppercase tracking-[0.2em] font-bold text-white/10">
            <span>ISO-9001 CERTIFIED</span>
            <span>ENCRYPTED_VAULT_v2.4</span>
            <span>LOC: NY_HQ_42</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
