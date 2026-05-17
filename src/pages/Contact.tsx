import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export default function Contact() {
  return (
    <div className="pt-32 pb-24 bg-black text-white min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6">
        <header className="mb-24">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] uppercase tracking-[0.4em] text-brand-yellow font-black mb-4 block"
          >
            Communication Link
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-8xl font-black tracking-tighter uppercase italic leading-[0.85]"
          >
            Direct Contact<br/>
            <span className="text-zinc-800">Established.</span>
          </motion.h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
          {/* Information */}
          <div className="space-y-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-zinc-900 flex items-center justify-center border border-white/5">
                  <Mail className="w-5 h-5 text-brand-yellow" />
                </div>
                <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-white/40">Secure Mail</h3>
                <p className="text-sm font-bold tracking-widest font-mono">ops@voguevest.com</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-zinc-900 flex items-center justify-center border border-white/5">
                  <Phone className="w-5 h-5 text-brand-yellow" />
                </div>
                <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-white/40">Voice Intel</h3>
                <p className="text-sm font-bold tracking-widest font-mono">+1 (888) HATTRIX-HQ</p>
              </div>
              <div className="space-y-4 md:col-span-2">
                <div className="w-12 h-12 bg-zinc-900 flex items-center justify-center border border-white/5">
                  <MapPin className="w-5 h-5 text-brand-yellow" />
                </div>
                <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-white/40">Central Hub</h3>
                <p className="text-sm font-bold tracking-widest font-mono leading-relaxed">
                  UNIT 42, THE INDUSTRIAL COMPLEX<br/>
                  7TH SECTOR, NEON DISTRICT<br/>
                  NY 10001
                </p>
              </div>
            </div>

            <div className="p-12 bg-zinc-950 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                <Send className="w-24 h-24" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tight italic mb-4">Urgent Inquiries?</h3>
              <p className="text-xs text-zinc-500 leading-relaxed uppercase tracking-[0.1em] font-medium">
                Our support protocols are active 24/7. Response throughput typically occurs within 4-6 operational hours.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="bg-zinc-900 p-12 border border-white/10">
            <h2 className="text-2xl font-black uppercase italic tracking-tight mb-12">Initialize Protocol</h2>
            <form className="space-y-10" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-2">
                <label className="text-[9px] uppercase tracking-[0.4em] font-black text-white/30">Operator Name</label>
                <input 
                  type="text" 
                  className="w-full bg-black/40 border-b border-white/10 focus:border-brand-yellow py-4 text-xs font-bold uppercase tracking-widest outline-none transition-colors"
                  placeholder="EX: JOHN DOE"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] uppercase tracking-[0.4em] font-black text-white/30">Comm Link (Email)</label>
                <input 
                  type="email" 
                  className="w-full bg-black/40 border-b border-white/10 focus:border-brand-yellow py-4 text-xs font-bold uppercase tracking-widest outline-none transition-colors"
                  placeholder="EX: DOE@LINK.COM"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] uppercase tracking-[0.4em] font-black text-white/30">Encryption Type (Subject)</label>
                <select className="w-full bg-black/40 border-b border-white/10 focus:border-brand-yellow py-4 text-xs font-bold uppercase tracking-widest outline-none transition-colors appearance-none">
                  <option>ORDER_QUERY</option>
                  <option>LOGISTICS_SUPPORT</option>
                  <option>BRAND_COLLABORATION</option>
                  <option>GENERAL_INTEL</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] uppercase tracking-[0.4em] font-black text-white/30">Data Payload (Message)</label>
                <textarea 
                  rows={4}
                  className="w-full bg-black/40 border border-white/10 focus:border-brand-yellow p-4 text-xs font-bold uppercase tracking-widest outline-none transition-colors resize-none"
                  placeholder="INPUT MESSAGE DATA..."
                />
              </div>
              <button className="w-full bg-brand-yellow text-black font-black py-5 text-[10px] uppercase tracking-[0.5em] hover:bg-white transition-all transform active:scale-95 flex items-center justify-center gap-3">
                <Send className="w-4 h-4" /> Transmit Signal
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
