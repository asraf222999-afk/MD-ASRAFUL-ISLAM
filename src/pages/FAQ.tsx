import { motion } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

const FAQS = [
  {
    q: "What is the typical deployment window after ordering?",
    a: "Orders are processed within 24-48 operational hours. Standard global transit typically takes 7-14 business days depending on your sector's logistics infrastructure."
  },
  {
    q: "How can I verify the authenticity of my product?",
    a: "Every HATTRIX piece comes with a unique digital identifier in the label. You can link this to our global ledger via your user profile to verify origin and authenticity."
  },
  {
    q: "Do you offer international recon (returns)?",
    a: "Yes. Return protocols must be initiated within 14 days of successful deployment. Items must be in original vault condition with all security tags intact."
  },
  {
    q: "Can I cancel my order once it's in transit?",
    a: "Once an order signal has been transmitted to our warehouse (typically 2 hours after payment), external cancellation is not possible. You must wait for deployment and initiate a return."
  },
  {
    q: "What payment systems do you accept?",
    a: "We accept all major credit/debit networks, encrypted mobile wallets, and select regional payment protocols. All transactions are processed through 256-bit bank-level encryption."
  }
];

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="pt-32 pb-24 bg-black text-white min-h-screen">
      <div className="max-w-screen-md mx-auto px-6">
        <header className="mb-24 text-center">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] uppercase tracking-[0.4em] text-brand-yellow font-black mb-4 block"
          >
            Knowledge Base
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic leading-none"
          >
            Technical<br/>
            <span className="text-zinc-800">Assistance.</span>
          </motion.h1>
        </header>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div 
              key={idx} 
              className={cn(
                "border border-white/5 transition-all",
                openIdx === idx ? "bg-zinc-900 border-white/10" : "bg-zinc-950 hover:bg-zinc-900"
              )}
            >
              <button 
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full flex items-center justify-between p-8 text-left group"
              >
                <span className="text-xs uppercase tracking-[0.2em] font-black group-hover:text-brand-yellow transition-colors italic">
                  {faq.q}
                </span>
                {openIdx === idx ? (
                  <Minus className="w-4 h-4 text-brand-yellow" />
                ) : (
                  <Plus className="w-4 h-4 text-white/20 group-hover:text-white transition-colors" />
                )}
              </button>
              
              {openIdx === idx && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="px-8 pb-8"
                >
                  <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                    {faq.a}
                  </p>
                </motion.div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-24 p-12 bg-brand-yellow text-black text-center">
          <h3 className="text-xl font-black uppercase italic tracking-tight mb-4">Still Encountering Blocks?</h3>
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold mb-8 opacity-70">Our support operators are standing by for live intel.</p>
          <button className="bg-black text-white px-10 py-4 text-[10px] uppercase font-black tracking-[0.4em] hover:bg-zinc-900 transition-colors">
            Access Support Hub
          </button>
        </div>
      </div>
    </div>
  );
}
