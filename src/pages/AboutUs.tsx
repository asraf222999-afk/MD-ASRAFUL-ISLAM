import { motion } from 'motion/react';

export default function AboutUs() {
  return (
    <div className="pt-32 pb-24 bg-black text-white min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6">
        <header className="mb-24">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] uppercase tracking-[0.4em] text-brand-yellow font-black mb-4 block"
          >
            Origin Story
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-8xl font-black tracking-tighter uppercase italic leading-[0.85]"
          >
            Beyond the<br/>
            <span className="text-zinc-800">Horizon.</span>
          </motion.h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-24 items-start">
          <div className="space-y-12">
            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-tight italic border-b border-brand-yellow pb-4 inline-block">The Vision</h3>
              <p className="text-zinc-400 leading-relaxed text-lg italic">
                HATTRIX was founded on a singular principle: that headwear is the most critical component of the modern silhouette. We don't just sell caps; we provide the final layer of identity for the urban pioneer.
              </p>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-tight italic border-b border-brand-yellow pb-4 inline-block">Craftsmanship</h3>
              <p className="text-zinc-400 leading-relaxed">
                Every stitch is cataloged. Every fabric is stress-tested. Our manufacturing process combines high-tech precision with artisan finishing, ensuring that every piece that leaves our vault is a testament to durability and uncompromising style.
              </p>
            </div>

            <div className="pt-12 grid grid-cols-2 gap-12">
              <div>
                <div className="text-4xl font-black text-white mb-2">24/7</div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Operation Pulse</div>
              </div>
              <div>
                <div className="text-4xl font-black text-white mb-2">12K+</div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Secure Deployments</div>
              </div>
            </div>
          </div>

          <div className="relative aspect-square bg-zinc-900 border border-white/5 overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=1024&auto=format&fit=crop" 
              alt="Studio" 
              className="w-full h-full object-cover grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-1000"
            />
            <div className="absolute inset-0 border-[24px] border-black/50 pointer-events-none"></div>
          </div>
        </div>

        {/* Global Impact Section */}
        <section className="mt-48 py-32 border-y border-white/5 relative overflow-hidden">
          <div className="absolute right-0 top-0 text-[20vw] font-black text-white/5 select-none leading-none -tracking-[0.1em] pointer-events-none">HX</div>
          <div className="max-w-3xl relative z-10">
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic mb-12">Global Logistics. Local Heritage.</h2>
            <p className="text-zinc-500 text-lg leading-relaxed italic mb-12">
              While our vision is global, our roots remain in the artisan tradition. We bridge the gap between high-fashion modularity and street-level utility, shipping from centralized hubs to over 50 countries worldwide.
            </p>
            <div className="flex flex-wrap gap-12">
              <div className="px-8 py-4 bg-zinc-900 border border-white/5">
                <span className="text-[10px] uppercase tracking-[0.3em] font-black text-brand-yellow">Protocol: Sustainable</span>
              </div>
              <div className="px-8 py-4 bg-zinc-900 border border-white/5">
                <span className="text-[10px] uppercase tracking-[0.3em] font-black text-brand-yellow">Protocol: Ethical</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
