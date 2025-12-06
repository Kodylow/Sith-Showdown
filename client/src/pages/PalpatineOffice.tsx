import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- TYPES ---

type CharacterType = 'mace' | 'palpatine' | 'anakin';
type AnimationState = 
  | 'idle' 
  | 'ready' 
  | 'run' 
  | 'attack' 
  | 'block' 
  | 'cornered' // Palpatine on floor
  | 'lightning'
  | 'blocking_lightning'
  | 'swing_high' // Mace final strike
  | 'cut_hand' // Mace loses hand
  | 'shocked' // Mace being electrocuted
  | 'fall_window'
  | 'kneel' // Anakin aftermath
  | 'stand_triumph' // Palpatine aftermath
  | 'enter';

interface Position {
  x: number;
  y: number;
  facing: 1 | -1;
}

// --- COMPONENTS ---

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

const Lightning = ({ x1, y1, x2, y2, intensity = 1 }: { x1: number, y1: number, x2: number, y2: number, intensity?: number }) => {
  const points = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    points.push(`${x1 + (x2 - x1) * t + (Math.random() - 0.5) * 30},${y1 + (y2 - y1) * t + (Math.random() - 0.5) * 30}`);
  }

  return (
    <motion.polyline
      points={points.join(" ")}
      fill="none"
      stroke="#6366f1" // Indigo/Blue lightning
      strokeWidth={3 * intensity}
      className="blur-sm glow-blue"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 0.1, repeat: Infinity }}
    />
  );
};

const ShatteredWindow = () => (
  <g>
     {/* Broken Glass Shards */}
     {Array.from({ length: 12 }).map((_, i) => (
        <motion.path
           key={i}
           d={`M0,0 L${Math.random()*50},${Math.random()*50} L${Math.random()*50},0 Z`}
           fill="#88ccff"
           opacity="0.3"
           initial={{ x: 600, y: 300, scale: 0 }}
           animate={{ 
             x: 600 + (Math.random() - 0.5) * 800, 
             y: 300 + Math.random() * 800, 
             rotate: Math.random() * 360,
             scale: 1 
           }}
           transition={{ duration: 1.5, ease: "easeOut" }}
        />
     ))}
  </g>
);

const Character = ({ type, state, pos }: { type: CharacterType, state: AnimationState, pos: Position }) => {
  const isMace = type === 'mace';
  const isPalp = type === 'palpatine';
  const isAnakin = type === 'anakin';

  return (
    <motion.g
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 60, damping: 15 }}
    >
      <motion.g animate={{ scaleX: pos.facing }}>
        
        {/* Body */}
        <motion.g 
            animate={{ 
                y: state === 'cornered' || state === 'kneel' ? 30 : 0, 
                rotate: state === 'cornered' ? -20 : (state === 'fall_window' ? -90 : 0),
                opacity: state === 'fall_window' ? 0 : 1
            }}
            transition={state === 'fall_window' ? { duration: 1, delay: 0.2 } : {}}
        >
            {/* Robes */}
            <path 
                d="M-20,-80 Q-40,-40 -30,60 L-10,60" 
                stroke={isPalp ? "#111" : (isAnakin ? "#1f1f1f" : "#3f2e18")} // Palp black, Anakin dark, Mace brown
                strokeWidth="14" 
                fill="none" 
                strokeLinecap="round" 
            />
            
            {/* Head */}
            <g transform="translate(0, -95)">
               {isMace && <circle cx="0" cy="0" r="11" fill="#5c4033" />} {/* Mace Head */}
               {isAnakin && (
                   <g>
                       <circle cx="0" cy="0" r="11" fill="#ffdbac" />
                       <path d="M-12,0 Q0,-15 12,0 L12,5 L-12,5" fill="#4a3220" /> {/* Hair */}
                   </g>
               )}
               {isPalp && (
                   <g>
                       <circle cx="0" cy="0" r="11" fill="#e5e7eb" /> {/* Pale face */}
                       <path d="M-12,-5 Q0,-15 12,-5" fill="none" stroke="#ccc" strokeWidth="2" /> {/* Grey hair/hood gone */}
                   </g>
               )}
            </g>

            {/* Arms & Saber */}
            <motion.g 
                animate={{ 
                    rotate: state === 'lightning' ? -90 : (state === 'blocking_lightning' ? -45 : (state === 'swing_high' ? -135 : (state === 'cornered' ? -120 : -45))),
                    opacity: state === 'cut_hand' ? 0 : 1
                }}
            >
                <rect x="-5" y="-85" width="10" height="30" fill={isPalp ? "#111" : "#3f2e18"} rx="5" />
                
                {/* Saber Blade */}
                {state !== 'cornered' && state !== 'lightning' && state !== 'kneel' && state !== 'stand_triumph' && state !== 'cut_hand' && state !== 'shocked' && (
                    <g>
                        <rect x="-4" y="-80" width="8" height="20" fill="#ccc" /> {/* Hilt */}
                        <rect 
                            x="-5" y="-200" width="10" height="120" 
                            fill={isMace ? "#a855f7" : (isPalp ? "#ef4444" : "#3b82f6")} 
                            className={isMace ? "glow-purple" : (isPalp ? "glow-red" : "glow-blue")}
                            rx="4" 
                        />
                    </g>
                )}

                {/* Palpatine Lightning Hands */}
                {isPalp && state === 'lightning' && (
                    <g transform="translate(0, -80)">
                       {/* Lightning effect is handled in parent */}
                    </g>
                )}
            </motion.g>
        </motion.g>
      </motion.g>
    </motion.g>
  );
};

// --- MAIN SCENE ---

export default function PalpatineOffice() {
  const [mace, setMace] = useState<{pos: Position, state: AnimationState}>({ 
    pos: { x: 500, y: 400, facing: 1 }, state: 'attack' 
  });
  const [palp, setPalp] = useState<{pos: Position, state: AnimationState}>({ 
    pos: { x: 650, y: 400, facing: -1 }, state: 'block' 
  });
  const [anakin, setAnakin] = useState<{pos: Position, state: AnimationState}>({ 
    pos: { x: 200, y: 400, facing: 1 }, state: 'idle' 
  }); // Off screen initially

  const [dialogue, setDialogue] = useState<{text: string, character: string} | null>(null);
  const [clashes, setClashes] = useState<{id: number, x: number, y: number}[]>([]);
  const [lightningActive, setLightningActive] = useState(false);
  const [windowBroken, setWindowBroken] = useState(false);
  const [cameraShake, setCameraShake] = useState(0);

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  const isMounted = useRef(true);

  const triggerClash = (x: number, y: number) => {
     setClashes(prev => [...prev, { id: Date.now(), x, y }]);
     setTimeout(() => setClashes(prev => prev.slice(1)), 200);
  };

  useEffect(() => {
    isMounted.current = true;
    const script = async () => {
        await wait(1000);

        // --- PHASE 1: THE DUEL ---
        // Quick clash sequence
        for(let i=0; i<3; i++) {
           if(!isMounted.current) return;
           setMace(p => ({ ...p, state: i%2===0?'attack':'block' }));
           setPalp(p => ({ ...p, state: i%2===0?'block':'attack' }));
           triggerClash(575, 380);
           await wait(300);
        }

        // Mace Disarms Palpatine
        setMace(p => ({ ...p, state: 'attack', pos: { ...p.pos, x: 600 } }));
        setPalp(p => ({ ...p, state: 'cornered', pos: { ...p.pos, x: 750 } })); // Falls back
        triggerClash(650, 380); // Saber fly away visual not strictly needed but implied
        await wait(1000);

        // --- PHASE 2: ANAKIN ENTERS ---
        setAnakin(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 400 } }));
        await wait(1000);
        setAnakin(p => ({ ...p, state: 'idle' }));

        setDialogue({ character: "Palpatine", text: "I told you it would come to this! The Jedi are taking over!" });
        await wait(3000);
        
        setDialogue({ character: "Mace Windu", text: "The oppression of the Sith will never return! You have lost." });
        await wait(3000);
        
        setDialogue({ character: "Palpatine", text: "No... no... YOU WILL DIE!" });
        await wait(2000);
        setDialogue(null);

        // --- PHASE 3: LIGHTNING ---
        setLightningActive(true);
        setPalp(p => ({ ...p, state: 'lightning' }));
        setMace(p => ({ ...p, state: 'blocking_lightning' }));
        setCameraShake(5); // Shake effect
        await wait(3000);

        // "I'm too weak"
        setLightningActive(false);
        setCameraShake(0);
        setPalp(p => ({ ...p, state: 'cornered' })); // Weak
        
        setDialogue({ character: "Palpatine", text: "I can't hold it any longer... I'm too weak..." });
        await wait(3000);
        
        setDialogue({ character: "Mace Windu", text: "I am going to end this once and for all!" });
        setMace(p => ({ ...p, state: 'swing_high' })); // Prepares strike
        await wait(2000);

        setDialogue({ character: "Anakin", text: "You can't! He must stand trial!" });
        await wait(2000);
        
        setDialogue({ character: "Mace Windu", text: "He's too dangerous to be left alive!" });
        await wait(2000);
        
        setDialogue({ character: "Anakin", text: "I NEED HIM!" });
        await wait(1500);
        setDialogue(null);

        // --- PHASE 4: THE BETRAYAL ---
        // Mace Swings
        setMace(p => ({ ...p, state: 'attack' })); // Downward swing
        await wait(100);
        
        // Anakin Intercepts
        setAnakin(p => ({ ...p, state: 'attack', pos: { ...p.pos, x: 550 } }));
        triggerClash(580, 350); // Slice
        
        // Mace loses hand
        setMace(p => ({ ...p, state: 'cut_hand' }));
        await wait(500);
        
        // --- PHASE 5: UNLIMITED POWER ---
        setDialogue({ character: "Palpatine", text: "POWER! UNLIMITED POWER!" });
        setPalp(p => ({ ...p, state: 'lightning' }));
        setMace(p => ({ ...p, state: 'shocked', pos: { ...p.pos, x: 650 } })); // Pushed back
        setLightningActive(true);
        setCameraShake(10);
        await wait(1500);
        setDialogue(null);

        // Window Break & Fall
        setWindowBroken(true);
        setMace(p => ({ ...p, state: 'fall_window', pos: { ...p.pos, x: 800, y: 200 } })); // Fly out
        await wait(1000);
        
        setLightningActive(false);
        setCameraShake(0);
        
        // Aftermath
        setAnakin(p => ({ ...p, state: 'kneel' }));
        setPalp(p => ({ ...p, state: 'stand_triumph' }));
        
        setDialogue({ character: "Anakin", text: "What have I done?" });
        await wait(3000);
        
        setDialogue({ character: "Palpatine", text: "You are fulfilling your destiny, Anakin." });
        await wait(3000);
        
        setDialogue({ character: "Palpatine", text: "Henceforth, you shall be known as Darth... Vader." });
        await wait(4000);
        
        setDialogue({ character: "Anakin", text: "Thank you... my Master." });
        await wait(3000);
        setDialogue(null);

    };

    script();
    return () => { isMounted.current = false; };
  }, []);

  return (
    <div className="w-full h-screen bg-[#0f172a] relative overflow-hidden flex items-center justify-center select-none font-cinzel">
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

        <motion.svg 
            className="w-full h-full max-w-[1920px]" 
            viewBox="0 0 1200 800"
            animate={{ x: [0, -cameraShake, cameraShake, 0], y: [0, cameraShake, -cameraShake, 0] }}
            transition={{ type: "tween", duration: 0.1, repeat: cameraShake ? Infinity : 0 }}
        >
            <defs>
                <linearGradient id="coruscantSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e1b4b" /> {/* Dark Blue Night */}
                    <stop offset="100%" stopColor="#312e81" />
                </linearGradient>
            </defs>

            {/* OFFICE BACKGROUND */}
            <rect width="100%" height="100%" fill="#111" />
            
            {/* The Great Window */}
            <g transform="translate(600, 300)">
                <circle cx="0" cy="0" r="250" fill="url(#coruscantSky)" />
                {/* Spider Web Window Frame */}
                <path d="M0,-250 L0,250 M-250,0 L250,0 M-176,-176 L176,176 M176,-176 L-176,176" stroke="#333" strokeWidth="10" />
                <circle cx="0" cy="0" r="150" fill="none" stroke="#333" strokeWidth="8" />
                
                {/* Shattered Window Effect */}
                {windowBroken && (
                    <circle cx="0" cy="0" r="250" fill="#1e1b4b" /> // Hole
                )}
            </g>
            
            {/* Flying Glass */}
            {windowBroken && <ShatteredWindow />}

            {/* Floor */}
            <rect x="0" y="550" width="1200" height="250" fill="#27272a" />
            
            {/* CHARACTERS */}
            {/* Render Order: Palp -> Mace -> Anakin */}
            <Character type="palpatine" state={palp.state} pos={palp.pos} />
            <Character type="mace" state={mace.state} pos={mace.pos} />
            <Character type="anakin" state={anakin.state} pos={anakin.pos} />

            {/* VFX */}
            {lightningActive && (
                <>
                    <Lightning x1={palp.pos.x + 20} y1={palp.pos.y - 60} x2={mace.pos.x} y2={mace.pos.y - 60} />
                    <Lightning x1={palp.pos.x + 20} y1={palp.pos.y - 60} x2={mace.pos.x} y2={mace.pos.y - 40} intensity={0.8} />
                    <Lightning x1={palp.pos.x + 20} y1={palp.pos.y - 60} x2={mace.pos.x - 20} y2={mace.pos.y - 80} intensity={0.5} />
                </>
            )}
            
            {clashes.map(c => <ClashFlash key={c.id} x={c.x} y={c.y} />)}

        </motion.svg>
    </div>
  );
}