import { useState, useEffect, useRef } from "react";
import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- SVG ASSETS & COMPONENTS ---

const LavaRiver = () => {
  return (
    <div className="absolute bottom-0 left-0 w-full h-[40vh] z-0 overflow-hidden pointer-events-none">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-lava-dark via-lava to-transparent opacity-80" />
      
      {/* Flowing Lava Layers */}
      <motion.div 
        className="absolute bottom-[-50px] left-[-50%] w-[200%] h-full opacity-70"
        animate={{ x: ["-10%", "0%"] }}
        transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
      >
         <svg viewBox="0 0 1200 300" className="w-full h-full fill-lava-light mix-blend-screen filter blur-sm">
           <path d="M0,200 C150,150 300,250 450,200 C600,150 750,250 900,200 C1050,150 1200,250 1350,200 L1350,300 L0,300 Z" />
         </svg>
      </motion.div>

      <motion.div 
        className="absolute bottom-[-20px] left-[-20%] w-[200%] h-full opacity-60"
        animate={{ x: ["0%", "-10%"] }}
        transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
      >
         <svg viewBox="0 0 1200 300" className="w-full h-full fill-lava mix-blend-overlay">
           <path d="M0,220 C200,280 400,180 600,220 C800,260 1000,180 1200,220 L1200,300 L0,300 Z" />
         </svg>
      </motion.div>
      
      {/* Floating Debris */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-16 h-8 bg-black/80 rounded-full blur-[1px]"
          initial={{ x: -100, y: 250 + Math.random() * 50, rotate: 0 }}
          animate={{ 
            x: "120vw", 
            rotate: 360,
            y: [250 + Math.random() * 50, 240 + Math.random() * 50, 250 + Math.random() * 50]
          }}
          transition={{ 
            duration: 10 + Math.random() * 10, 
            repeat: Infinity, 
            delay: Math.random() * 10,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
};

const Sparks = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-orange-200 rounded-full glow-lava mix-blend-screen"
          initial={{ opacity: 0, y: "100vh", x: Math.random() * 100 + "%" }}
          animate={{ 
            opacity: [0, 1, 0], 
            y: "0vh", 
            x: (Math.random() * 100) + (Math.random() > 0.5 ? 20 : -20) + "%",
            scale: [0.5, 1.5, 0]
          }}
          transition={{ 
            duration: 2 + Math.random() * 4, 
            repeat: Infinity, 
            delay: Math.random() * 5,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  );
};

const Character = ({ type, state, position }: { type: 'obi' | 'ani', state: string, position: {x: number, y: number} }) => {
  const color = type === 'obi' ? 'var(--color-saber-blue)' : 'var(--color-saber-red)';
  const glowClass = type === 'obi' ? 'glow-blue' : 'glow-red';
  
  // Refined Silhouette Paths
  // Robes are flowing trapezoids
  
  return (
    <motion.g
      animate={state}
      variants={{
        idle: { x: position.x, y: position.y },
        clash: { x: position.x + (type === 'obi' ? 30 : -30), y: position.y },
        jump: { x: position.x + (type === 'ani' ? 100 : 0), y: position.y - 250, rotate: type === 'ani' ? -360 : 0 },
        land: { x: position.x, y: position.y },
        defeated: { x: position.x, y: position.y + 60, rotate: 80, opacity: 0.8 },
        highGround: { x: position.x, y: position.y - 120 }
      }}
      transition={{ type: "spring", stiffness: 60, damping: 15 }}
    >
      {/* Legs / Robe Bottom */}
      <path 
        d="M-20,0 L20,0 L15,-50 L-15,-50 Z" 
        fill="#050505" 
      />
      
      {/* Torso / Tunic */}
      <path 
        d="M-15,-50 L15,-50 L20,-90 L-20,-90 Z" 
        fill="#050505" 
      />

      {/* Head */}
      <circle cx="0" cy="-95" r="10" fill="#050505" />
      
      {/* Flowing Cape/Outer Robe */}
      <motion.path
        d="M-15,-90 Q-40,-60 -25,0"
        stroke="#050505"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        animate={{ d: ["M-15,-90 Q-45,-60 -30,0", "M-15,-90 Q-35,-60 -20,0"] }}
        transition={{ repeat: Infinity, repeatType: "mirror", duration: 1.5 + Math.random() }}
      />

      {/* Arms & Lightsaber */}
      <motion.g
        animate={state}
        variants={{
          idle: { rotate: type === 'obi' ? -45 : 45, x: type === 'obi' ? 10 : -10, y: -70 },
          clash: { rotate: type === 'obi' ? 20 : -20, x: type === 'obi' ? 30 : -30, y: -75 },
          jump: { rotate: 180, y: -80 },
          defeated: { rotate: 120, opacity: 0 }
        }}
        transition={{ type: "spring", stiffness: 200, damping: 10 }}
      >
        {/* Arm */}
        <rect x="-3" y="-5" width="6" height="20" fill="#050505" rx="3" />
        
        {/* Hilt */}
        <rect x="-2" y="-15" width="4" height="15" fill="#555" /> 
        
        {/* Blade */}
        <motion.rect 
          x="-3" y="-135" width="6" height="120" 
          fill={color} 
          className={glowClass}
          rx="3"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.3 }}
        />
      </motion.g>
    </motion.g>
  );
};

const ClashEffect = ({ x, y, active }: { x: number, y: number, active: boolean }) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.g
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 2 }}
          exit={{ opacity: 0, scale: 0 }}
          className="pointer-events-none mix-blend-screen"
        >
          <circle cx={x} cy={y} r="40" fill="white" className="blur-xl opacity-50" />
          <circle cx={x} cy={y} r="15" fill="#fff" />
          {/* Starburst */}
          {[0, 45, 90, 135].map(angle => (
            <motion.line 
              key={angle}
              x1={x-60} y1={y} x2={x+60} y2={y} 
              stroke="white" 
              strokeWidth="4" 
              animate={{ rotate: angle + 180, opacity: [1, 0] }}
              transition={{ duration: 0.2 }}
            />
          ))}
        </motion.g>
      )}
    </AnimatePresence>
  );
};

const DialogueOverlay = ({ text, active }: { text: string, active: boolean }) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.5 }}
          className="absolute top-32 left-0 right-0 flex justify-center z-50 pointer-events-none"
        >
          <div className="relative">
             <h2 className="font-cinzel text-2xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 tracking-[0.2em] uppercase drop-shadow-[0_0_15px_rgba(255,100,0,0.5)] text-center px-8 py-4">
               {text}
             </h2>
             {/* Subtitle Glow */}
             <div className="absolute -inset-4 bg-black/40 blur-xl -z-10 rounded-full" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function MustafarScene() {
  const [scenePhase, setScenePhase] = useState(0); // 0: Intro, 1: Clash, 2: High Ground Speech, 3: Jump, 4: Tragedy
  const [aniState, setAniState] = useState('idle');
  const [obiState, setObiState] = useState('idle');
  const [clashActive, setClashActive] = useState(false);
  
  useEffect(() => {
    const timeline = async () => {
      // PHASE 0: Intro (Dramatic Pause)
      await new Promise(r => setTimeout(r, 1500));
      
      // PHASE 1: The Duel (Intense Clashing)
      setScenePhase(1);
      for (let i = 0; i < 4; i++) {
        // Strike
        setObiState('clash');
        setAniState('clash');
        setClashActive(true);
        await new Promise(r => setTimeout(r, 150));
        
        // Recoil
        setClashActive(false);
        setObiState('idle');
        setAniState('idle');
        await new Promise(r => setTimeout(r, 400));
      }

      // PHASE 2: The High Ground (Obi Wan Ascends)
      setScenePhase(2);
      setObiState('highGround'); 
      setAniState('idle');
      await new Promise(r => setTimeout(r, 3500)); // Dialogue time
      
      // PHASE 3: The Jump (Anakin's Hubris)
      setScenePhase(3);
      setAniState('jump'); 
      
      // Mid-air intersection
      await new Promise(r => setTimeout(r, 800));
      setClashActive(true); // The slice
      await new Promise(r => setTimeout(r, 100));
      setClashActive(false);
      
      // PHASE 4: The Fall
      setScenePhase(4);
      setAniState('defeated');
      await new Promise(r => setTimeout(r, 2000));
    };

    timeline();
  }, []);

  const getDialogue = () => {
    if (scenePhase === 2) return "It's over Anakin! I have the high ground!";
    if (scenePhase === 3) return "You underestimate my power!";
    if (scenePhase === 4) return "You were the chosen one!";
    return "";
  };

  return (
    <div className="w-full h-screen bg-background relative overflow-hidden flex items-center justify-center select-none font-cinzel">
      {/* Cinematic Letterbox Bars */}
      <div className="absolute top-0 left-0 w-full h-[10vh] bg-black z-50 border-b border-white/5" />
      <div className="absolute bottom-0 left-0 w-full h-[10vh] bg-black z-50 flex items-center justify-center border-t border-white/5">
         <button 
            onClick={() => window.location.reload()} 
            className="text-white/30 hover:text-white text-sm uppercase tracking-[0.3em] transition-all duration-500 hover:scale-110"
         >
            Replay The Duel
         </button>
      </div>

      <DialogueOverlay text={getDialogue()} active={!!getDialogue()} />

      {/* Main Scene SVG Container */}
      <svg className="w-full h-full max-w-[1920px]" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        
        {/* Background: Smoky Sky & Volcanoes */}
        <defs>
          <linearGradient id="skyGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1a0500" />
            <stop offset="50%" stopColor="#4a0f00" />
            <stop offset="100%" stopColor="#ff4d00" />
          </linearGradient>
          
          <radialGradient id="sunGlow" cx="0.5" cy="0.8" r="0.5">
             <stop offset="0%" stopColor="#ffaa00" stopOpacity="0.4" />
             <stop offset="100%" stopColor="#ff0000" stopOpacity="0" />
          </radialGradient>

          <filter id="heatMap">
            <feTurbulence type="turbulence" baseFrequency="0.01" numOctaves="3" seed="2">
                <animate attributeName="baseFrequency" dur="10s" values="0.01; 0.005; 0.01" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale="20" />
          </filter>
        </defs>
        
        {/* Sky & Glow */}
        <rect width="1200" height="800" fill="url(#skyGradient)" />
        <circle cx="600" cy="800" r="500" fill="url(#sunGlow)" />

        {/* Distant Volcanoes (Parallax layers could go here but keeping it SVG simple) */}
        <path d="M100,600 L300,200 L500,600 Z" fill="#0a0200" opacity="0.8" />
        <path d="M700,600 L950,250 L1150,600 Z" fill="#0f0400" opacity="0.8" />

        {/* Foreground Terrain (The High Ground) */}
        <motion.path 
          d="M-100,800 L-100,500 L350,450 L500,550 L1300,550 L1300,800 Z" 
          fill="#050100"
        />
        
        {/* The actual High Ground Platform (Obi's spot) */}
        {/* A jagged rock formation rising from the lava */}
        <motion.path
          d="M750,550 L850,350 L1050,350 L1150,550 Z"
          fill="#030000"
        />

        {/* Characters */}
        {/* Obi-Wan starts on the right (High ground area) */}
        <Character type="obi" state={obiState} position={{ x: 900, y: 350 }} />
        
        {/* Anakin starts on the left (Low ground) */}
        <Character type="ani" state={aniState} position={{ x: 400, y: 500 }} />

        {/* Clash Flash */}
        {/* Position needs to be dynamic based on where they meet, roughly middle */}
        <ClashEffect x={650} y={400} active={clashActive} />

      </svg>

      {/* Overlay Elements */}
      <LavaRiver />
      <Sparks />
      
      {/* Vignette & Heat Haze Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] pointer-events-none z-10" />
      <div className="absolute inset-0 backdrop-blur-[1px] opacity-20 pointer-events-none mix-blend-overlay bg-orange-900/20 z-20" />
    </div>
  );
}
