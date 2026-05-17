import { motion } from 'motion/react';
import { useLocation } from 'react-router-dom';

export default function Legal() {
  const location = useLocation();
  const isPrivacy = location.pathname === '/privacy';
  
  const title = isPrivacy ? 'Privacy Protocol' : 'Terms of Service';
  const subtitle = isPrivacy ? 'Data Encryption & Protection' : 'Operational Guidelines';

  return (
    <div className="pt-32 pb-24 bg-black text-white min-h-screen">
      <div className="max-w-screen-md mx-auto px-6">
        <header className="mb-24 text-center">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] uppercase tracking-[0.4em] text-brand-yellow font-black mb-4 block"
          >
            Legal Documents
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic leading-none"
          >
            {title.split(' ')[0]}<br/>
            <span className="text-zinc-800">{title.split(' ')[1]}.</span>
          </motion.h1>
          <p className="mt-8 text-xs uppercase tracking-[0.3em] font-bold text-zinc-500">{subtitle}</p>
        </header>

        <div className="prose prose-invert max-w-none space-y-12 text-zinc-400">
          <section className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-tight text-white border-l-4 border-brand-yellow pl-6 italic">1. Introduction</h2>
            <p className="leading-relaxed">
              Welcome to the HATTRIX digital vault. By accessing our logistics network, you acknowledge and agree to the protocols outlined in this document. These terms govern your use of our services and any transactions conducted within our secure environment.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-tight text-white border-l-4 border-brand-yellow pl-6 italic">2. Data Acquisition</h2>
            <p className="leading-relaxed">
              We collect minimal operational data necessary for deployment of physical assets. This includes your communication links (email), delivery vectors (address), and secure transaction identifiers. Your data is encrypted at rest and in transit using bank-level protocols.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-tight text-white border-l-4 border-brand-yellow pl-6 italic">3. Operational Integrity</h2>
            <p className="leading-relaxed">
              HATTRIX reserves the right to terminate any session or cancel any deployment signal if structural integrity or security benchmarks are compromised. We maintain absolute control over our inventory levels and pricing strategies.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-tight text-white border-l-4 border-brand-yellow pl-6 italic">4. Intellectual Domain</h2>
            <p className="leading-relaxed">
              All visual assets, design patterns, and proprietary code within this environment are the exclusive property of HATTRIX. Unauthorized cloning or extraction of our creative assets is strictly prohibited and will be met with legal counter-measures.
            </p>
          </section>
        </div>

        <div className="mt-24 p-12 bg-zinc-900 border border-white/5 text-center">
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">
            Last Synchronized: May 2024<br/>
            Revision Vector: v2.4.0
          </p>
        </div>
      </div>
    </div>
  );
}
