import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- TYPES ---

type CharacterType = 'qui' | 'obi_young' | 'maul';
type AnimationState = 
  | 'idle' 
  | 'ready' 
  | 'run' 
  | 'jump'
  | 'fall' 
  | 'attack_high' 
  | 'attack_low' 
  | 'block_high' 
  | 'block_low' 
  | 'spin' 
  | 'force_push'
  | 'force_pull'
  | 'flip_over'
  | 'meditate'
  | 'pace'
  | 'stunned'
  | 'stabbed'
  | 'defeated_maul' // Bisected
  | 'hanging' // In the pit
  | 'talking';

interface Position {
  x: number;
  y: number;
  facing: 1 | -1;
}

// --- ASSETS & COMPONENTS ---

const LaserGate = ({ x, active }: { x: number, active: boolean }) => (
  <motion.rect
    x={x} y="0" width="20" height="800"
    initial={{ opacity: 0 }}
    animate={{ opacity: active ? 0.8 : 0 }}
    fill="url(#laserGateGradient)"
    className="mix-blend-screen"
  />
);

const Pit = () => (
  <g>
    <rect x="550" y="500" width="300" height="400" fill="#000" />
    <ellipse cx="700" cy="500" rx="150" ry="20" fill="#000" />
    {/* Reactor Glow from bottom */}
    <motion.ellipse 
      cx="700" cy="500" rx="120" ry="15" 
      fill="#4000ff" opacity="0.3"
      animate={{ opacity: [0.2, 0.4, 0.2] }}
      transition={{ duration: 2, repeat: Infinity }}
    />
  </g>
);

const Character = ({ 
  type, 
  state, 
  position,
  isSpeaking
}: { 
  type: CharacterType; 
  state: AnimationState; 
  position: Position;
  isSpeaking: boolean;
}) => {
  const color = type === 'maul' ? '#ff0000' : (type === 'qui' ? '#00ff00' : '#0088ff');
  const glowClass = type === 'maul' ? 'glow-red' : (type === 'qui' ? 'glow-green' : 'glow-blue');
  
  // Physics config
  const springConfig = { type: "spring" as const, stiffness: 120, damping: 15 };
  const rapidConfig = { type: "spring" as const, stiffness: 300, damping: 20 };

  // Procedural Animation Variants
  const variants = {
    idle: { y: 0, rotate: 0, armRot: -45, saberRot: -45, torsoRot: 0 },
    ready: { 
      y: 5, rotate: 0, 
      armRot: type === 'maul' ? -90 : -45, // Maul holds double blade horizontal
      saberRot: type === 'maul' ? 0 : -45, 
      torsoRot: 0 
    },
    run: { 
      y: [0, -5, 0], 
      rotate: position.facing * 15,
      armRot: -90,
      saberRot: type === 'maul' ? -180 : -135,
      torsoRot: position.facing * 15,
      transition: { y: { repeat: Infinity, duration: 0.3, ease: "linear", type: "tween" } }
    },
    jump: { 
      y: -200, 
      rotate: 0,
      armRot: -135,
      saberRot: -45,
      torsoRot: 0,
      transition: { y: { type: "tween", ease: "circOut", duration: 0.6 } }
    },
    flip_over: {
      y: -300,
      rotate: position.facing * -360, // Full flip
      armRot: -180,
      saberRot: 0,
      torsoRot: 0,
      transition: { duration: 0.8, ease: "easeInOut", type: "tween" }
    },
    fall: { 
      y: 50, 
      rotate: 0,
      armRot: -45,
      saberRot: -45,
      torsoRot: 0,
      transition: { y: { type: "tween", ease: "circIn", duration: 0.5 } }
    },
    attack_high: { 
      y: 10, 
      rotate: position.facing * 15,
      armRot: 45, 
      saberRot: 90,
      torsoRot: position.facing * 20
    },
    attack_low: { 
      y: 20, 
      rotate: position.facing * 25,
      armRot: 100,
      saberRot: 120,
      torsoRot: position.facing * 30
    },
    block_high: { 
      y: 5, 
      rotate: -5 * position.facing,
      armRot: -100, 
      saberRot: type === 'maul' ? 0 : -45,
      torsoRot: -10 * position.facing
    },
    block_low: { 
      y: 10, 
      rotate: -10 * position.facing,
      armRot: 45,
      saberRot: 135,
      torsoRot: -15 * position.facing
    },
    spin: { 
      rotate: 360,
      y: -20,
      armRot: 0,
      saberRot: 90,
      torsoRot: 0
    },
    meditate: {
      y: 30, // Sitting
      rotate: 0,
      armRot: 20, // Hands on knees
      saberRot: 0, // Saber on ground
      torsoRot: 0
    },
    pace: {
      y: 0,
      rotate: 0,
      armRot: -90,
      saberRot: 0,
      torsoRot: 0,
      transition: { x: { repeat: Infinity, repeatType: "reverse", duration: 2 } } // Handled by parent position mostly
    },
    stunned: {
      y: 0,
      rotate: -10,
      armRot: 45,
      saberRot: 45,
      torsoRot: -20
    },
    stabbed: {
      y: 10,
      rotate: -20,
      armRot: 90, // Drop saber
      saberRot: 90,
      torsoRot: -30,
      opacity: 1
    },
    defeated_maul: { // Falling into pit parts
       y: 200,
       rotate: 180,
       opacity: 0,
       transition: { duration: 1.5, ease: "circIn" }
    },
    hanging: {
       y: 150, // Hanging on edge
       rotate: 0,
       armRot: -180, // Hanging on
       saberRot: 0, // Saber lost
       torsoRot: 0
    },
    talking: {
      y: [0, 1, 0],
      rotate: 0,
      armRot: -45,
      saberRot: -45,
      torsoRot: 0,
      transition: { default: { repeat: Infinity, duration: 2, type: "tween", ease: "easeInOut" } }
    },
    force_push: {
      y: 0, 
      rotate: 0,
      armRot: -90,
      saberRot: -90,
      torsoRot: 0
    },
    force_pull: {
      y: 150, // Still hanging
      rotate: 0,
      armRot: -90, // Reaching up
      saberRot: 0,
      torsoRot: 0
    }
  };

  const currentVariant = variants[state] || variants.idle;

  return (
    <motion.g
      initial={false}
      animate={{ x: position.x, y: position.y }}
      transition={state === 'flip_over' ? { duration: 0.8, ease: "easeInOut" } : springConfig}
    >
      <motion.g animate={{ scaleX: position.facing }} transition={{ duration: 0.2 }}>
        <motion.g
          animate={{ 
            y: currentVariant.y,
            rotate: currentVariant.rotate,
            opacity: state === 'defeated_maul' ? 0 : 1
          }}
          transition={state === 'attack_high' ? rapidConfig : (state === 'flip_over' ? { duration: 0.8 } : springConfig)}
        >
          {/* ROBES */}
          <motion.path
            d="M-15,-80 Q-45,-40 -30,10 L-10,10"
            stroke={type === 'maul' ? "#050505" : "#3d342b"} // Black for Maul, Brown for Jedi
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            animate={{ d: state === 'run' ? ["M-15,-80 Q-55,-50 -45,10 L-20,10", "M-15,-80 Q-35,-50 -25,10 L-5,10"] : "M-15,-80 Q-40,-40 -30,10 L-10,10" }}
            transition={{ repeat: Infinity, repeatType: "mirror", duration: 0.5 }}
          />

          {/* BODY PARTS */}
          <path d="M-15,0 L-5,0 L-5,-45 L-15,-45 Z" fill="#111" />
          <path d="M5,0 L15,0 L15,-45 L5,-45 Z" fill="#111" />
          <path d="M-15,-45 L15,-45 L20,-90 L-20,-90 Z" fill={type === 'maul' ? "#0a0a0a" : "#4e3b31"} />

          {/* HEAD */}
          <circle cx="0" cy="-95" r="11" fill={type === 'maul' ? "#a30000" : "#ffdbac"} />
          {/* Maul Tattoos / Jedi Hair */}
          {type === 'maul' ? (
             <g>
                <path d="M-5,-100 L5,-100 M0,-105 L0,-95" stroke="black" strokeWidth="2" />
                <path d="M-8,-102 L-10,-108 M8,-102 L10,-108" stroke="#ddd" strokeWidth="2" /> {/* Horns */}
             </g>
          ) : (
             <path 
               d={type === 'qui' ? "M-12,-95 Q0,-115 12,-95 Q12,-75 8,-75 L-8,-75" : "M-12,-95 Q0,-110 12,-95 L12,-90 L-12,-90"} 
               fill={type === 'qui' ? "#4a3b32" : "#8b5a2b"} 
             />
          )}

          {/* ARMS & SABER */}
          <motion.g
            initial={{ x: 0, y: -80 }}
            animate={{ rotate: currentVariant.armRot, x: 5 }}
            transition={rapidConfig}
          >
            <rect x="-4" y="-5" width="8" height="25" fill={type === 'maul' ? "#0a0a0a" : "#4e3b31"} rx="4" />
            
            <motion.g y="20" animate={{ rotate: currentVariant.saberRot }} transition={rapidConfig}>
               {state !== 'hanging' && state !== 'force_pull' && (
                 <>
                   {/* Hilt */}
                   <rect x="-3" y={type === 'maul' ? -20 : 0} width="6" height={type === 'maul' ? 40 : 18} fill="#silver" />
                   
                   {/* Blade 1 */}
                   <motion.rect x="-4" y="-120" width="8" height="120" fill={color} className={glowClass} rx="4" />
                   
                   {/* Blade 2 (Maul Only) */}
                   {type === 'maul' && (
                     <motion.rect x="-4" y="20" width="8" height="120" fill={color} className={glowClass} rx="4" />
                   )}
                 </>
               )}
            </motion.g>
          </motion.g>
          
          {/* Force Pull Saber Visual (Obi-Wan Only) */}
          {state === 'force_pull' && type === 'obi_young' && (
             <motion.g
                initial={{ y: -500, opacity: 0 }}
                animate={{ y: -100, opacity: 1, rotate: 360 }}
                transition={{ duration: 0.5 }}
             >
                 <rect x="-3" y="0" width="6" height="18" fill="#silver" />
                 <rect x="-4" y="-120" width="8" height="120" fill="var(--color-saber-green)" className="glow-green" rx="4" />
             </motion.g>
          )}

        </motion.g>
      </motion.g>
    </motion.g>
  );
};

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

const DialogueBox = ({ text, character }: { text: string, character: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="absolute top-[15%] w-full text-center z-50 flex flex-col items-center"
  >
    <span className="text-xs font-bold uppercase tracking-widest mb-2 text-white/70">{character}</span>
    <p className="font-cinzel text-2xl md:text-3xl text-white drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] max-w-[800px]">"{text}"</p>
  </motion.div>
);

// --- MAIN SCENE ---

export default function DuelOfTheFates() {
  // Characters
  const [qui, setQui] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 300, y: 400, facing: 1 }, state: 'idle', speaking: false 
  });
  const [obi, setObi] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 200, y: 400, facing: 1 }, state: 'idle', speaking: false 
  });
  const [maul, setMaul] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 600, y: 400, facing: -1 }, state: 'idle', speaking: false 
  });

  // Scene State
  const [clashes, setClashes] = useState<{id: number, x: number, y: number}[]>([]);
  const [dialogue, setDialogue] = useState<{text: string, character: string} | null>(null);
  const [gatesActive, setGatesActive] = useState(false);
  
  // Camera
  const [viewBoxX, setViewBoxX] = useState(0);
  const [zoom, setZoom] = useState(0.8);

  const triggerClash = (x: number, y: number) => {
    const id = Date.now();
    setClashes(prev => [...prev, { id, x, y }]);
    setTimeout(() => setClashes(prev => prev.filter(c => c.id !== id)), 300);
  };

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    const script = async () => {
      // --- SCENE 1: THE 2v1 BATTLE ---
      await wait(1000);
      
      // Engage
      setQui(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 500 } }));
      setObi(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 400 } }));
      setMaul(p => ({ ...p, state: 'ready' }));
      await wait(800);

      // Clash 1: Qui vs Maul
      setQui(p => ({ ...p, state: 'attack_high' }));
      setMaul(p => ({ ...p, state: 'block_high' }));
      triggerClash(540, 350);
      await wait(300);

      // Clash 2: Obi joins
      setObi(p => ({ ...p, state: 'attack_low', pos: { ...p.pos, x: 520 } }));
      setMaul(p => ({ ...p, state: 'block_low', pos: { ...p.pos, facing: -1 } }));
      triggerClash(540, 420);
      await wait(300);

      // Maul Spin Attack (Hits both)
      setMaul(p => ({ ...p, state: 'spin' }));
      setQui(p => ({ ...p, state: 'block_high', pos: { ...p.pos, x: 480 } })); // Pushed back
      setObi(p => ({ ...p, state: 'block_high', pos: { ...p.pos, x: 380 } })); // Pushed back
      await wait(200);
      triggerClash(500, 380);
      await wait(400);

      // Maul Kick Obi-Wan
      setMaul(p => ({ ...p, state: 'attack_high', pos: { ...p.pos, x: 450 } }));
      setObi(p => ({ ...p, state: 'fall', pos: { ...p.pos, x: 200, y: 450 } })); // Knocked down back
      await wait(500);
      setObi(p => ({ ...p, state: 'idle', pos: { ...p.pos, y: 400 } })); // Get up slow

      // --- SCENE 2: THE GATES ---
      setGatesActive(true); // SEPARATION
      
      // Positions for separation
      setMaul(p => ({ ...p, state: 'pace', pos: { ...p.pos, x: 750, facing: -1 } }));
      setQui(p => ({ ...p, state: 'meditate', pos: { ...p.pos, x: 600 } }));
      setObi(p => ({ ...p, state: 'ready', pos: { ...p.pos, x: 400 } })); // Anxious
      
      // Camera moves to focus on Qui-Gon/Maul
      setViewBoxX(300);
      setZoom(1);
      
      await wait(4000); // Tension build

      // Gates Open
      setGatesActive(false);
      setQui(p => ({ ...p, state: 'ready' })); // Stand up
      await wait(500);

      // --- SCENE 3: QUI-GON VS MAUL ---
      setQui(p => ({ ...p, state: 'attack_high', pos: { ...p.pos, x: 700 } }));
      setMaul(p => ({ ...p, state: 'block_high', pos: { ...p.pos, x: 780 } }));
      triggerClash(740, 350);
      await wait(400);

      // Maul Stun Punch
      setMaul(p => ({ ...p, state: 'attack_low', pos: { ...p.pos, x: 760 } }));
      setQui(p => ({ ...p, state: 'stunned' }));
      await wait(300);

      // THE STAB
      setMaul(p => ({ ...p, state: 'attack_high' }));
      setQui(p => ({ ...p, state: 'stabbed' }));
      await wait(1000);

      // Obi-Wan Screams
      setDialogue({ character: "Obi-Wan", text: "NOOOOOOO!" });
      setObi(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 700 } })); // Run in
      await wait(1000);
      setDialogue(null);

      // Qui falls
      setQui(p => ({ ...p, state: 'stabbed', pos: { ...p.pos, y: 450 } }));

      // --- SCENE 4: OBI-WAN VS MAUL (RAGE) ---
      setMaul(p => ({ ...p, state: 'ready', pos: { ...p.pos, facing: -1 } }));
      
      // Furious Clashes
      for(let i=0; i<4; i++) {
         setObi(p => ({ ...p, state: i%2===0 ? 'attack_high' : 'attack_low', pos: { ...p.pos, x: 740 } }));
         setMaul(p => ({ ...p, state: i%2===0 ? 'block_high' : 'block_low' }));
         triggerClash(760, 380);
         await wait(200);
      }

      // Obi Cut Maul's Saber
      setObi(p => ({ ...p, state: 'attack_high' }));
      triggerClash(760, 380); // Spark
      await wait(200);
      // Maul loses half saber (visual handled by type/state potentially, but for now just push back)
      
      // Maul Force Push
      setMaul(p => ({ ...p, state: 'force_push' }));
      setObi(p => ({ ...p, state: 'fall', pos: { ...p.pos, x: 700, y: 550 } })); // Into pit
      await wait(500);
      
      // Obi Hanging
      setObi(p => ({ ...p, state: 'hanging', pos: { ...p.pos, x: 650 } }));
      setMaul(p => ({ ...p, state: 'idle', pos: { ...p.pos, x: 680 } })); // Gloating
      triggerClash(680, 550); // Sparks falling
      await wait(3000);

      // THE FORCE PULL
      setObi(p => ({ ...p, state: 'force_pull' })); // Reaching up
      await wait(1000);

      // THE JUMP / FLIP
      setObi(p => ({ ...p, state: 'flip_over', pos: { ...p.pos, x: 750, y: 200 } })); // Force Jump over Maul
      await wait(700);
      
      // Land and Slice
      setObi(p => ({ ...p, state: 'attack_high', pos: { ...p.pos, y: 400, facing: -1 } })); // Landed behind
      setMaul(p => ({ ...p, state: 'ready', pos: { ...p.pos, facing: 1 } })); // Turns around confused
      await wait(200);
      
      triggerClash(720, 380);
      await wait(100);
      
      // Maul Falls (Bisected)
      setMaul(p => ({ ...p, state: 'defeated_maul', pos: { ...p.pos, y: 800 } })); // Falling down pit
      await wait(1500);

      // --- SCENE 5: FAREWELL ---
      setObi(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 620 } }));
      await wait(500);
      setObi(p => ({ ...p, state: 'meditate', pos: { ...p.pos, y: 440 } })); // Kneel by Qui-Gon

      setDialogue({ character: "Qui-Gon", text: "Obi-Wan... promise me you will train the boy." });
      await wait(4000);
      
      setDialogue({ character: "Obi-Wan", text: "Yes, Master." });
      await wait(3000);
      
      setDialogue({ character: "Qui-Gon", text: "He is the Chosen One... he will bring balance..." });
      await wait(4000);
      
      setDialogue(null);
    };

    script();
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden flex items-center justify-center select-none font-cinzel">
      
      {/* UI Overlay */}
      <div className="absolute top-6 left-6 z-50">
        <Link href="/">
           <button className="text-white/50 hover:text-white uppercase tracking-widest text-sm flex items-center gap-2 transition-colors">
             <span className="text-lg">←</span> Back to Selection
           </button>
        </Link>
      </div>

      {/* Dialogue */}
      <AnimatePresence mode="wait">
        {dialogue && <DialogueBox text={dialogue.text} character={dialogue.character} />}
      </AnimatePresence>

      <motion.svg 
        className="w-full h-full max-w-[1920px]"
        animate={{ viewBox: `${viewBoxX} 100 ${1200 * zoom} ${800 * zoom}` }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="laserGateGradient" x1="0" y1="0" x2="1" y2="0">
             <stop offset="0%" stopColor="rgba(255,0,0,0)" />
             <stop offset="50%" stopColor="rgba(255,0,0,0.8)" />
             <stop offset="100%" stopColor="rgba(255,0,0,0)" />
          </linearGradient>
          <filter id="glow">
             <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
             <feMerge>
                 <feMergeNode in="coloredBlur"/>
                 <feMergeNode in="SourceGraphic"/>
             </feMerge>
          </filter>
        </defs>

        {/* BACKGROUND */}
        <rect width="100%" height="100%" fill="#050505" />
        
        {/* REACTOR ROOM GEOMETRY */}
        <g>
           {/* Background Pillars */}
           <rect x="100" y="0" width="50" height="800" fill="#111" />
           <rect x="300" y="0" width="50" height="800" fill="#111" />
           <rect x="500" y="0" width="50" height="800" fill="#111" />
           <rect x="900" y="0" width="50" height="800" fill="#111" />
           
           {/* Floor */}
           <rect x="0" y="450" width="1200" height="400" fill="#0a0a0a" />
           
           {/* The Pit */}
           <Pit />
           
           {/* Laser Gate Emitters */}
           <rect x="450" y="0" width="10" height="800" fill="#222" />
           <rect x="650" y="0" width="10" height="800" fill="#222" />
           
           {/* The Laser Gates */}
           <LaserGate x={445} active={gatesActive} />
           <LaserGate x={645} active={gatesActive} />
        </g>

        {/* CHARACTERS */}
        {/* Render Order: Behind Pit -> Pit -> In Front of Pit */}
        
        <Character type="maul" state={maul.state} position={maul.pos} isSpeaking={maul.speaking} />
        <Character type="qui" state={qui.state} position={qui.pos} isSpeaking={qui.speaking} />
        <Character type="obi_young" state={obi.state} position={obi.pos} isSpeaking={obi.speaking} />

        {/* VFX */}
        {clashes.map(c => <ClashFlash key={c.id} x={c.x} y={c.y} />)}
        
      </motion.svg>
    </div>
  );
}