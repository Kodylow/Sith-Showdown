import { Link } from "wouter";
import { motion } from "framer-motion";

const DuelCard = ({ title, subtitle, color, link, delay }: { title: string, subtitle: string, color: string, link: string, delay: number }) => (
  <Link href={link}>
    <motion.div 
      className="relative group cursor-pointer overflow-hidden rounded-lg border border-white/10 bg-white/5 p-8 md:p-12 hover:bg-white/10 transition-all duration-500"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.8 }}
      whileHover={{ scale: 1.02 }}
    >
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-br ${color}`} />
      
      <h2 className="font-cinzel text-2xl md:text-4xl text-white mb-2 relative z-10">{title}</h2>
      <p className="text-white/60 font-cinzel text-sm md:text-base tracking-widest uppercase relative z-10">{subtitle}</p>
      
      <div className="mt-8 flex items-center gap-2 text-white/40 group-hover:text-white transition-colors relative z-10">
        <span className="text-xs uppercase tracking-[0.2em]">Watch Sequence</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>
    </motion.div>
  </Link>
);

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-black flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-900/10 to-red-900/10 pointer-events-none" />

      <motion.div 
        className="text-center mb-16 z-10"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
      >
        <h1 className="font-cinzel text-4xl md:text-7xl text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 mb-4 tracking-tight">
          GALACTIC ARCHIVES
        </h1>
        <p className="text-white/40 uppercase tracking-[0.3em] text-xs md:text-sm">Select a historic duel to replay</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full z-10">
        <DuelCard 
          title="DUEL OF THE FATES" 
          subtitle="Naboo Reactor Core • 32 BBY" 
          color="from-red-600 to-purple-900"
          link="/naboo"
          delay={0.2}
        />
        
        <DuelCard 
          title="INVISIBLE HAND" 
          subtitle="Coruscant Orbit • 19 BBY" 
          color="from-blue-600 to-red-900"
          link="/dooku"
          delay={0.3}
        />

        <DuelCard 
          title="BATTLE OF HEROES" 
          subtitle="Mustafar System • 19 BBY" 
          color="from-orange-600 to-red-900"
          link="/mustafar"
          delay={0.4}
        />

        <DuelCard 
          title="BOONTA EVE CLASSIC" 
          subtitle="Tatooine • 32 BBY" 
          color="from-yellow-600 to-orange-800"
          link="/podracing"
          delay={0.5}
        />

        <DuelCard 
          title="GENERAL GRIEVOUS" 
          subtitle="Utapau • 19 BBY" 
          color="from-teal-600 to-gray-800"
          link="/utapau"
          delay={0.6}
        />

        <DuelCard 
          title="ARREST OF THE CHANCELLOR" 
          subtitle="Coruscant • 19 BBY" 
          color="from-purple-600 to-indigo-900"
          link="/office"
          delay={0.7}
        />
      </div>

      <motion.div 
        className="absolute bottom-8 text-white/20 text-[10px] uppercase tracking-widest"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        Interactive Animation System v1.1
      </motion.div>

    </div>
  );
}