import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- TYPES ---

type CharacterType = 'obi' | 'grievous';
type AnimationState = 
  | 'idle' 
  | 'drop_in'
  | 'ready' 
  | 'walk' 
  | 'cape_idle'
  | 'remove_cape'
  | 'arms_split'
  | 'spin_propeller'
  | 'attack_multi'
  | 'block'
  | 'force_push'
  | 'stumble'
  | 'run';

interface Position {
  x: number;
  y: number;
  facing: 1 | -1;
}

// --- ASSETS ---

const DialogueBox = ({ text, character }: { text: string, character: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="absolute top-[15%] w-full text-center z-50 flex flex-col items-center pointer-events-none"
  >
    <span className="text-xs font-bold uppercase tracking-widest mb-2 text-white/70">{character}</span>
    <p className="font-cinzel text-2xl md:text-4xl text-white drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] max-w-[900px] px-4">"{text}"</p>
  </motion.div>
);

const ClashFlash = ({ x, y }: { x: number, y: number }) => (
  <motion.g
    initial={{ opacity: 1, scale: 0.5 }}
    animate={{ opacity: 0, scale: 2.5, rotate: Math.random() * 180 }}
    transition={{ duration: 0.2 }}
    className="pointer-events-none mix-blend-screen"
  >
    <circle cx={x} cy={y} r="40" fill="white" className="blur-xl" />
    <path d={`M${x-60},${y} L${x+60},${y} M${x},${y-60} L${x},${y+60}`} stroke="white" strokeWidth="5" />
  </motion.g>
);

const Grievous = ({ state, pos }: { state: AnimationState, pos: Position }) => {
  const isCapeOn = ['cape_idle', 'idle', 'walk'].includes(state);
  const isFourArms = ['arms_split', 'spin_propeller', 'attack_multi', 'block', 'stumble'].includes(state);
  
  return (
    <motion.g
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 60, damping: 15 }}
    >
      <motion.g animate={{ scaleX: pos.facing }}>
        
        {/* Body/Armor */}
        <motion.g 
            animate={{ 
                y: state === 'stumble' ? 20 : 0, 
                rotate: state === 'stumble' ? -15 : 0 
            }}
        >
            {/* Legs */}
            <path d="M-15,0 L-20,60 L-35,60" stroke="#e5e7eb" strokeWidth="8" fill="none" />
            <path d="M15,0 L20,60 L35,60" stroke="#e5e7eb" strokeWidth="8" fill="none" />
            <path d="M-15,0 L-25,30 M15,0 L25,30" stroke="#4b5563" strokeWidth="4" /> {/* Joints */}

            {/* Torso */}
            <path d="M-20,-60 L20,-60 L15,0 L-15,0 Z" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="2" />
            <path d="M-10,-50 L10,-50 M-12,-40 L12,-40 M-14,-30 L14,-30" stroke="#4b5563" strokeWidth="2" /> {/* Ribs */}
            
            {/* CAPE */}
            <AnimatePresence>
                {isCapeOn && state !== 'remove_cape' && (
                    <motion.path
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, y: 50 }}
                        d="M-25,-70 Q-40,-20 -35,50 L35,50 Q40,-20 25,-70 Z"
                        fill="#374151"
                        stroke="#1f2937"
                        strokeWidth="2"
                    />
                )}
            </AnimatePresence>
             {/* Cape Drop Animation */}
             {state === 'remove_cape' && (
                 <motion.path
                    initial={{ y: 0, opacity: 1 }}
                    animate={{ y: 100, opacity: 0, scaleY: 0.5 }}
                    transition={{ duration: 0.8 }}
                    d="M-25,-70 Q-40,-20 -35,50 L35,50 Q40,-20 25,-70 Z"
                    fill="#374151"
                 />
             )}

            {/* Head */}
            <g transform="translate(0, -75)">
                <path d="M-12,-15 L12,-15 L10,10 L-10,10 Z" fill="#e5e7eb" /> {/* Mask */}
                <path d="M-15,-10 Q0,-25 15,-10" fill="none" stroke="#e5e7eb" strokeWidth="4" /> {/* Brow */}
                <circle cx="-5" cy="-5" r="2" fill="#f59e0b" /> {/* Eyes */}
                <circle cx="5" cy="-5" r="2" fill="#f59e0b" />
                <path d="M-4,5 L4,5" stroke="#4b5563" strokeWidth="2" /> {/* Mouth Vent */}
                {/* Ears */}
                <path d="M-12,-5 L-18,0 L-12,5" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <path d="M12,-5 L18,0 L12,5" fill="none" stroke="#e5e7eb" strokeWidth="3" />
            </g>

            {/* ARMS */}
            <motion.g animate={{ y: -60 }}>
                {!isFourArms ? (
                    // Two Arms (Folded or Normal)
                    <g>
                         <motion.path 
                            d="M-20,0 Q-40,20 -30,40" 
                            stroke="#e5e7eb" strokeWidth="8" fill="none" 
                            animate={{ d: state === 'remove_cape' ? "M-20,0 Q-50,-20 -40,10" : "M-20,0 Q-40,20 -30,40" }}
                        />
                         <motion.path 
                            d="M20,0 Q40,20 30,40" 
                            stroke="#e5e7eb" strokeWidth="8" fill="none" 
                            animate={{ d: state === 'remove_cape' ? "M20,0 Q50,-20 40,10" : "M20,0 Q40,20 30,40" }}
                         />
                    </g>
                ) : (
                    // FOUR ARMS
                    <g>
                        {/* Top Arms */}
                        <motion.g
                             animate={state === 'spin_propeller' ? { rotate: 360 } : { rotate: -45 }}
                             transition={state === 'spin_propeller' ? { repeat: Infinity, duration: 0.2, ease: "linear" } : {}}
                             style={{ originX: "0px", originY: "0px" }}
                        >
                            <rect x="-40" y="-5" width="40" height="10" fill="#e5e7eb" rx="5" />
                            {/* Saber 1 (Blue) */}
                            <rect x="-50" y="-10" width="15" height="4" fill="#ccc" />
                            <rect x="-140" y="-10" width="90" height="4" fill="#0088ff" className="glow-blue" rx="2" />
                        </motion.g>

                        <motion.g
                             animate={state === 'spin_propeller' ? { rotate: -360 } : { rotate: 45 }}
                             transition={state === 'spin_propeller' ? { repeat: Infinity, duration: 0.2, ease: "linear" } : {}}
                             style={{ originX: "0px", originY: "0px" }}
                        >
                             <rect x="0" y="-5" width="40" height="10" fill="#e5e7eb" rx="5" />
                             {/* Saber 2 (Green) */}
                             <rect x="35" y="-10" width="15" height="4" fill="#ccc" />
                             <rect x="50" y="-10" width="90" height="4" fill="#00ff00" className="glow-green" rx="2" />
                        </motion.g>

                        {/* Bottom Arms */}
                         <motion.g
                             animate={state === 'spin_propeller' ? { rotate: 360 } : { rotate: -20 }}
                             transition={state === 'spin_propeller' ? { repeat: Infinity, duration: 0.3, ease: "linear", delay: 0.1 } : {}}
                             style={{ originX: "0px", originY: "0px" }}
                        >
                             <rect x="-35" y="10" width="35" height="8" fill="#d1d5db" rx="4" />
                             {/* Saber 3 (Green) */}
                             <rect x="-45" y="12" width="15" height="4" fill="#ccc" />
                             <rect x="-135" y="12" width="90" height="4" fill="#00ff00" className="glow-green" rx="2" />
                        </motion.g>

                        <motion.g
                             animate={state === 'spin_propeller' ? { rotate: -360 } : { rotate: 20 }}
                             transition={state === 'spin_propeller' ? { repeat: Infinity, duration: 0.3, ease: "linear", delay: 0.1 } : {}}
                             style={{ originX: "0px", originY: "0px" }}
                        >
                             <rect x="0" y="10" width="35" height="8" fill="#d1d5db" rx="4" />
                             {/* Saber 4 (Blue) */}
                             <rect x="35" y="12" width="15" height="4" fill="#ccc" />
                             <rect x="50" y="12" width="90" height="4" fill="#0088ff" className="glow-blue" rx="2" />
                        </motion.g>
                    </g>
                )}
            </motion.g>

        </motion.g>
      </motion.g>
    </motion.g>
  );
};

const ObiWan = ({ state, pos }: { state: AnimationState, pos: Position }) => {
  const isRobed = state === 'drop_in' || state === 'idle' || state === 'ready';
  
  return (
    <motion.g
      animate={{ x: pos.x, y: pos.y }}
      transition={state === 'drop_in' ? { type: "tween", ease: "easeIn", duration: 0.5 } : { type: "spring", stiffness: 80 }}
    >
      <motion.g animate={{ scaleX: pos.facing }}>
        {/* Robe / Tunic */}
        <path 
            d={isRobed ? "M-20,-80 Q-50,-40 -35,60 L-20,60" : "M-15,-80 Q-35,-40 -25,60 L-15,60"} 
            stroke="#78350f" strokeWidth={isRobed ? "16" : "12"} fill="none" strokeLinecap="round" 
        />
        
        {/* Head */}
        <circle cx="0" cy="-95" r="12" fill="#ffdbac" />
        <path d="M-12,-95 Q0,-115 12,-95 L12,-90 L-12,-90" fill="#92400e" /> {/* Hair */}
        <path d="M-8,-88 Q0,-82 8,-88" stroke="#92400e" strokeWidth="2" fill="none" /> {/* Beard */}

        {/* Arms */}
        <motion.g 
            initial={{ rotate: -45 }}
            animate={{ 
                rotate: state === 'ready' || state === 'block' ? -135 : (state === 'drop_in' ? -90 : -45),
                x: 5, y: -80
            }}
        >
            <rect x="-5" y="-5" width="10" height="30" fill="#92400e" rx="5" />
            {/* Saber */}
            <motion.g animate={{ rotate: state === 'ready' ? 90 : 0 }}>
                <rect x="-4" y="20" width="8" height="20" fill="#ccc" />
                {(state === 'ready' || state === 'block' || state === 'force_push') && (
                    <rect x="-5" y="40" width="10" height="100" fill="#0088ff" className="glow-blue" rx="4" />
                )}
            </motion.g>
        </motion.g>
        
        {/* Force Push Hand */}
        {state === 'force_push' && (
             <motion.g animate={{ x: 20, y: -90 }}>
                 <rect x="0" y="0" width="20" height="8" fill="#ffdbac" rx="4" />
             </motion.g>
        )}

      </motion.g>
    </motion.g>
  );
};


// --- MAIN SCENE ---

export default function Utapau() {
  const [obi, setObi] = useState<{pos: Position, state: AnimationState}>({ 
    pos: { x: 600, y: -200, facing: 1 }, state: 'drop_in' 
  });
  const [grievous, setGrievous] = useState<{pos: Position, state: AnimationState}>({ 
    pos: { x: 600, y: 400, facing: -1 }, state: 'cape_idle' 
  });
  
  const [dialogue, setDialogue] = useState<{text: string, character: string} | null>(null);
  const [clashes, setClashes] = useState<{id: number, x: number, y: number}[]>([]);
  const [cameraY, setCameraY] = useState(0);

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    const script = async () => {
        await wait(1000);

        // --- SCENE START: HELLO THERE ---
        // Obi drops
        setObi(p => ({ ...p, pos: { ...p.pos, y: 400 }, state: 'idle' }));
        setCameraY(100); // Camera follows drop slightly
        await wait(1000);
        setCameraY(0);

        // Obi Stands up
        if(!isMounted.current) return;
        setDialogue({ character: "Obi-Wan", text: "Hello there." });
        await wait(2000);
        setDialogue(null);

        // Grievous Turns
        setGrievous(p => ({ ...p, pos: { ...p.pos, facing: 1 } })); // Face Obi
        await wait(500);
        
        setDialogue({ character: "General Grievous", text: "General Kenobi!" });
        await wait(2000);
        setDialogue({ character: "General Grievous", text: "You are a bold one." });
        await wait(2500);
        setDialogue(null);

        // "Back away" gesture (simulated by slight move)
        setGrievous(p => ({ ...p, state: 'walk', pos: { ...p.pos, x: 550 } }));
        setDialogue({ character: "General Grievous", text: "Back away! I will deal with this Jedi slime myself." });
        await wait(3000);
        setDialogue(null);

        // Obi Ready
        setObi(p => ({ ...p, state: 'ready' })); // Ignites
        setDialogue({ character: "Obi-Wan", text: "Your move." });
        await wait(2000);
        setDialogue(null);

        // Grievous Monologue
        setDialogue({ character: "General Grievous", text: "You fool. I have been trained in your Jedi arts by Count Dooku." });
        await wait(4000);
        setDialogue(null);

        // --- THE REVEAL ---
        setGrievous(p => ({ ...p, state: 'remove_cape' }));
        await wait(1000);
        
        setGrievous(p => ({ ...p, state: 'arms_split' })); // 4 Arms out
        await wait(1000);
        
        setDialogue({ character: "General Grievous", text: "Attack, Kenobi." });
        
        // PROPELLER SPIN
        setGrievous(p => ({ ...p, state: 'spin_propeller' }));
        await wait(2000);
        setDialogue(null);
        
        // --- COMBAT ---
        setGrievous(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 650 } })); // Charge
        setObi(p => ({ ...p, pos: { ...p.pos, facing: -1 } })); // Face Grievous
        
        // Clash 1
        await wait(500);
        setObi(p => ({ ...p, state: 'block' }));
        setGrievous(p => ({ ...p, state: 'attack_multi' }));
        setClashes(prev => [...prev, { id: Date.now(), x: 625, y: 380 }]);
        await wait(500);

        // Clash 2 (Push Back)
        setObi(p => ({ ...p, pos: { ...p.pos, x: 550 } }));
        setGrievous(p => ({ ...p, pos: { ...p.pos, x: 600 } }));
        setClashes(prev => [...prev, { id: Date.now(), x: 575, y: 380 }]);
        await wait(500);

        // Force Push
        setObi(p => ({ ...p, state: 'force_push' }));
        await wait(300);
        setGrievous(p => ({ ...p, state: 'stumble', pos: { ...p.pos, x: 750 } })); // Blasted back
        
        await wait(2000);
        
        // Grievous Recovers
        setGrievous(p => ({ ...p, state: 'idle' })); // Back to normal stance (still 4 arms)
        setDialogue({ character: "General Grievous", text: "Army or not, you must realize, you are doomed." });
        await wait(3000);
        
        setDialogue({ character: "Obi-Wan", text: "Oh, I don't think so." });
        await wait(2000);
        setDialogue(null);
    };

    script();
    return () => { isMounted.current = false; };
  }, []);

  return (
    <div className="w-full h-screen bg-[#1f2937] relative overflow-hidden flex items-center justify-center select-none font-cinzel">
        {/* UI Overlay */}
        <div className="absolute top-6 left-6 z-50">
            <Link href="/">
            <button className="text-white/50 hover:text-white uppercase tracking-widest text-sm flex items-center gap-2 transition-colors">
                <span className="text-lg">←</span> Back to Selection
            </button>
            </Link>
        </div>

        <AnimatePresence mode="wait">
            {dialogue && <DialogueBox text={dialogue.text} character={dialogue.character} />}
        </AnimatePresence>

        <svg className="w-full h-full max-w-[1920px]" viewBox="0 0 1200 800">
            <defs>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>

            {/* BACKGROUND - UTAPAU LANDING PLATFORM */}
            <g transform={`translate(0, ${cameraY})`}>
                {/* Sky */}
                <rect width="100%" height="100%" fill="#111827" />
                <circle cx="200" cy="100" r="50" fill="#374151" opacity="0.5" /> {/* Dim Sun */}
                
                {/* Distant Levels */}
                <path d="M0,300 L1200,300 L1200,800 L0,800" fill="#1f2937" />
                <rect x="100" y="300" width="50" height="500" fill="#374151" />
                <rect x="1050" y="300" width="50" height="500" fill="#374151" />
                
                {/* Platform Floor */}
                <path d="M150,450 L1050,450 L1000,800 L200,800 Z" fill="#4b5563" stroke="#9ca3af" strokeWidth="2" />
                <line x1="150" y1="450" x2="1050" y2="450" stroke="#e5e7eb" strokeWidth="4" /> {/* Edge */}

                {/* Characters */}
                <Grievous state={grievous.state} pos={grievous.pos} />
                <ObiWan state={obi.state} pos={obi.pos} />
            </g>
            
            {/* VFX */}
            {clashes.map(c => <ClashFlash key={c.id} x={c.x} y={c.y} />)}

        </svg>
    </div>
  );
}