import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- TYPES ---

type CharacterType = 'obi' | 'ani' | 'dooku' | 'palpatine';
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
  | 'force_choke'
  | 'force_held' // Being choked/thrown
  | 'knocked_out' // Obi-Wan under platform
  | 'kneeling' // Dooku defeated
  | 'beheaded' // Dooku dead
  | 'sitting' // Palpatine
  | 'talking';

interface Position {
  x: number;
  y: number;
  facing: 1 | -1;
}

// --- ASSETS & COMPONENTS ---

const Window = () => (
  <g className="opacity-50">
    <defs>
      <linearGradient id="spaceGradient" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0%" stopColor="#001" />
         <stop offset="100%" stopColor="#051" />
      </linearGradient>
    </defs>
    {/* Space Background */}
    <rect x="0" y="0" width="1200" height="500" fill="url(#spaceGradient)" />
    
    {/* Stars */}
    {[...Array(50)].map((_, i) => (
       <circle key={i} cx={Math.random() * 1200} cy={Math.random() * 500} r={Math.random() * 2} fill="white" opacity={Math.random()} />
    ))}

    {/* Battle over Coruscant - distant explosions */}
    <motion.circle cx="300" cy="200" r="5" fill="orange" animate={{ opacity: [0, 1, 0], r: [5, 20, 5] }} transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }} />
    <motion.circle cx="900" cy="150" r="3" fill="red" animate={{ opacity: [0, 1, 0], r: [3, 15, 3] }} transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 4 }} />

    {/* Window Frames */}
    <path d="M100,0 L200,500 M1100,0 L1000,500 M600,0 L600,500" stroke="#222" strokeWidth="20" />
    <path d="M0,250 L1200,250" stroke="#222" strokeWidth="10" />
  </g>
);

const Chair = ({ x, y }: { x: number, y: number }) => (
  <g transform={`translate(${x}, ${y})`}>
     <path d="M-30,0 L-30,-80 L30,-80 L30,0" stroke="#333" strokeWidth="10" fill="none" /> {/* Back */}
     <rect x="-35" y="-40" width="70" height="10" fill="#222" /> {/* Armrests */}
     <rect x="-30" y="0" width="60" height="50" fill="#111" /> {/* Base */}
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
  const color = type === 'dooku' ? 'var(--color-saber-red)' : (type === 'obi' || type === 'ani' ? 'var(--color-saber-blue)' : 'none');
  const glowClass = type === 'dooku' ? 'glow-red' : 'glow-blue';
  
  // Physics config
  const springConfig = { type: "spring" as const, stiffness: 120, damping: 15 };
  const rapidConfig = { type: "spring" as const, stiffness: 300, damping: 20 };

  // Procedural Animation Variants
  const variants = {
    idle: { y: 0, rotate: 0, armRot: -45, saberRot: type === 'dooku' ? -20 : -60, torsoRot: 0 },
    ready: { 
      y: 5, rotate: 0, 
      armRot: type === 'dooku' ? -90 : (type === 'ani' ? -90 : -45), // Dooku elegant fence pose
      saberRot: type === 'dooku' ? -45 : -45, 
      torsoRot: 0 
    },
    run: { 
      y: [0, -5, 0], 
      rotate: position.facing * 15,
      armRot: -90,
      saberRot: -135,
      torsoRot: position.facing * 15,
      transition: { y: { repeat: Infinity, duration: 0.3, ease: "linear", type: "tween" } }
    },
    jump: { 
      y: -150, 
      rotate: 0,
      armRot: -135,
      saberRot: -45,
      torsoRot: 0,
      transition: { y: { type: "tween", ease: "circOut", duration: 0.6 } }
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
      saberRot: -45,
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
    force_push: {
      y: 0, 
      rotate: 0,
      armRot: -90,
      saberRot: -90,
      torsoRot: 0
    },
    force_choke: {
      y: 0,
      rotate: 0,
      armRot: -90,
      saberRot: 0,
      torsoRot: 0
    },
    force_held: {
      y: -50,
      rotate: -10,
      armRot: 130, // Flailing
      saberRot: 0,
      torsoRot: -20
    },
    knocked_out: {
      y: 40,
      rotate: 90,
      armRot: 160,
      saberRot: 160,
      torsoRot: 0
    },
    kneeling: {
      y: 30,
      rotate: 0,
      armRot: 130, // Hands dropped
      saberRot: 0,
      torsoRot: 10
    },
    beheaded: {
      y: 40,
      rotate: 90,
      armRot: 160,
      saberRot: 0,
      torsoRot: 0,
      opacity: 1
    },
    sitting: {
      y: 20,
      rotate: 0,
      armRot: 45, // Resting on chair
      saberRot: 0,
      torsoRot: 0
    },
    talking: {
      y: [0, 1, 0],
      rotate: 0,
      armRot: type === 'dooku' ? -90 : -45,
      saberRot: type === 'dooku' ? -45 : -45,
      torsoRot: 0,
      transition: { default: { repeat: Infinity, duration: 2, type: "tween", ease: "easeInOut" } }
    }
  };

  const currentVariant = variants[state] || variants.idle;

  // Execution state special render
  if (state === 'beheaded' && type === 'dooku') {
     return (
        <motion.g initial={false} animate={{ x: position.x, y: position.y }}>
           {/* Body fallen */}
           <path d="M-20,40 L20,40 L25,0 L-25,0 Z" fill="#111" transform="rotate(90)" />
           <circle cx="60" cy="10" r="10" fill="#dcb" /> {/* Head detached slightly away */}
        </motion.g>
     );
  }

  return (
    <motion.g
      initial={false}
      animate={{ x: position.x, y: position.y }}
      transition={springConfig}
    >
      <motion.g animate={{ scaleX: position.facing }} transition={{ duration: 0.2 }}>
        <motion.g
          animate={{ 
            y: currentVariant.y,
            rotate: currentVariant.rotate,
          }}
          transition={['run', 'jump', 'talking'].includes(state) ? undefined : springConfig}
        >
          {/* ROBES / CAPE */}
          {type !== 'palpatine' && (
            <motion.path
              d="M-15,-80 Q-45,-40 -30,10 L-10,10"
              stroke={type === 'dooku' ? "#2a1a1a" : "#3d342b"} 
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              animate={{ d: state === 'run' ? ["M-15,-80 Q-55,-50 -45,10 L-20,10", "M-15,-80 Q-35,-50 -25,10 L-5,10"] : "M-15,-80 Q-40,-40 -30,10 L-10,10" }}
              transition={{ repeat: Infinity, repeatType: "mirror", duration: 0.5 }}
            />
          )}

          {/* PALPATINE ROBES */}
          {type === 'palpatine' && (
             <path d="M-20,-70 Q-40,-30 -30,20 L30,20 Q40,-30 20,-70" fill="#111" />
          )}

          {/* BODY PARTS */}
          <path d="M-15,0 L-5,0 L-5,-45 L-15,-45 Z" fill="#111" />
          <path d="M5,0 L15,0 L15,-45 L5,-45 Z" fill="#111" />
          <path d="M-15,-45 L15,-45 L20,-90 L-20,-90 Z" fill={type === 'dooku' ? "#1a1a1a" : (type === 'palpatine' ? "#111" : "#4e3b31")} />

          {/* HEAD */}
          <circle cx="0" cy="-95" r="11" fill="#ffdbac" />
          
          {/* HAIR / BEARD */}
          {type === 'dooku' && (
             <path d="M-12,-95 Q0,-110 12,-95 L12,-90 L-12,-90 Z" fill="#ddd" /> // White hair
          )}
          {type === 'obi' && (
             <path d="M-12,-95 Q0,-115 12,-95 Q12,-85 8,-85 L-8,-85" fill="#6b4e3d" />
          )}
          {type === 'ani' && (
             <path d="M-12,-95 Q0,-112 12,-95 Q14,-85 10,-80 L-8,-85" fill="#2a1d15" />
          )}
          {type === 'palpatine' && (
             <path d="M-13,-95 Q0,-110 13,-95" fill="#ddd" /> // Balding/Grey
          )}

          {/* ARMS & SABER */}
          {type !== 'palpatine' && state !== 'knocked_out' && (
            <motion.g
              initial={{ x: 0, y: -80 }}
              animate={{ rotate: currentVariant.armRot, x: 5 }}
              transition={rapidConfig}
            >
              <rect x="-4" y="-5" width="8" height="25" fill={type === 'dooku' ? "#1a1a1a" : "#4e3b31"} rx="4" />
              
              {/* HANDS (Kneeling Dooku has no hands) */}
              {!(state === 'kneeling' && type === 'dooku') && (
                <motion.g y="20" animate={{ rotate: currentVariant.saberRot }} transition={rapidConfig}>
                   {/* Curved Hilt for Dooku */}
                   {type === 'dooku' ? (
                      <path d="M-3,0 Q-10,10 -5,20" stroke="silver" strokeWidth="6" fill="none" />
                   ) : (
                      <rect x="-3" y="0" width="6" height="18" fill="silver" />
                   )}
                   
                   {/* Blade */}
                   {state !== 'kneeling' && (
                      <motion.rect x="-4" y="-120" width="8" height="120" fill={color} className={glowClass} rx="4" />
                   )}

                   {/* Anakin Second Saber (Execution) */}
                   {type === 'ani' && state === 'attack_low' && position.x > 600 && (
                       <motion.rect x="-20" y="-100" width="8" height="120" fill="var(--color-saber-red)" className="glow-red" rx="4" transform="rotate(-45)" />
                   )}
                </motion.g>
              )}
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
    className="absolute top-[20%] w-full text-center z-50 flex flex-col items-center"
  >
    <span className="text-xs font-bold uppercase tracking-widest mb-2 text-white/70">{character}</span>
    <p className="font-cinzel text-2xl md:text-3xl text-white drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] max-w-[800px]">"{text}"</p>
  </motion.div>
);

// --- MAIN SCENE ---

export default function InvisibleHand() {
  const [ani, setAni] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 300, y: 400, facing: 1 }, state: 'idle', speaking: false 
  });
  const [obi, setObi] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 200, y: 400, facing: 1 }, state: 'idle', speaking: false 
  });
  const [dooku, setDooku] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 800, y: 400, facing: -1 }, state: 'idle', speaking: false 
  });
  const [palp, setPalp] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 900, y: 350, facing: -1 }, state: 'sitting', speaking: false 
  });

  const [clashes, setClashes] = useState<{id: number, x: number, y: number}[]>([]);
  const [dialogue, setDialogue] = useState<{text: string, character: string} | null>(null);
  
  // Camera
  const [viewBoxX, setViewBoxX] = useState(100);
  const [zoom, setZoom] = useState(0.9);

  const triggerClash = (x: number, y: number) => {
    const id = Date.now();
    setClashes(prev => [...prev, { id, x, y }]);
    setTimeout(() => setClashes(prev => prev.filter(c => c.id !== id)), 300);
  };

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    const script = async () => {
      // --- INTRODUCTION ---
      await wait(1000);
      
      // Walk in
      setAni(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 400 } }));
      setObi(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 300 } }));
      await wait(1000);
      setAni(p => ({ ...p, state: 'idle' }));
      setObi(p => ({ ...p, state: 'idle' }));

      // Dooku turns
      setDooku(p => ({ ...p, state: 'ready', pos: { ...p.pos, x: 700 } }));
      await wait(500);

      setDialogue({ character: "Dooku", text: "I've been looking forward to this." });
      setDooku(p => ({ ...p, state: 'talking' }));
      await wait(3000);
      
      setDialogue({ character: "Anakin", text: "My powers have doubled since the last time we met, Count." });
      setDooku(p => ({ ...p, state: 'ready' }));
      setAni(p => ({ ...p, state: 'talking' }));
      await wait(4000);

      setDialogue({ character: "Dooku", text: "Good. Twice the pride, double the fall." });
      setAni(p => ({ ...p, state: 'ready' }));
      setDooku(p => ({ ...p, state: 'talking' }));
      await wait(3000);
      setDialogue(null);

      // --- FIGHT START ---
      setZoom(1.1);
      setViewBoxX(300);

      // Engage
      setAni(p => ({ ...p, state: 'attack_high', pos: { ...p.pos, x: 600 } }));
      setDooku(p => ({ ...p, state: 'block_high', pos: { ...p.pos, x: 650 } }));
      triggerClash(625, 350);
      await wait(300);

      setObi(p => ({ ...p, state: 'attack_low', pos: { ...p.pos, x: 580 } }));
      setDooku(p => ({ ...p, state: 'block_low' }));
      triggerClash(615, 400);
      await wait(300);

      // Dooku push Obi
      setDooku(p => ({ ...p, state: 'force_push' }));
      setObi(p => ({ ...p, state: 'force_held', pos: { ...p.pos, x: 200, y: 300 } })); // Thrown back
      await wait(500);
      setObi(p => ({ ...p, state: 'knocked_out', pos: { ...p.pos, y: 450 } })); // Landed hard
      
      // --- ANAKIN VS DOOKU ---
      setDialogue({ character: "Dooku", text: "I sense great fear in you, Skywalker." });
      setAni(p => ({ ...p, state: 'ready', pos: { ...p.pos, x: 500 } }));
      setDooku(p => ({ ...p, state: 'talking', pos: { ...p.pos, x: 700 } }));
      await wait(3000);
      setDialogue(null);

      // Intense duel
      for(let i=0; i<5; i++) {
         setAni(p => ({ ...p, state: i%2===0 ? 'attack_high' : 'attack_low', pos: { ...p.pos, x: 650 } }));
         setDooku(p => ({ ...p, state: i%2===0 ? 'block_high' : 'block_low', pos: { ...p.pos, x: 700 } }));
         triggerClash(675, 380);
         await wait(200);
      }

      // The Hook
      setDialogue({ character: "Dooku", text: "You have hate... you have anger..." });
      await wait(2000);
      setDialogue({ character: "Dooku", text: "But you don't use them." });
      await wait(2000);
      setDialogue(null);

      // Anakin Rage
      setAni(p => ({ ...p, state: 'attack_high', pos: { ...p.pos, x: 680 } }));
      setDooku(p => ({ ...p, state: 'block_high', pos: { ...p.pos, x: 720 } }));
      triggerClash(700, 350);
      await wait(300);

      // Cutting the hands
      setAni(p => ({ ...p, state: 'spin' }));
      await wait(200);
      setDooku(p => ({ ...p, state: 'kneeling' })); // Hands gone
      triggerClash(720, 380); // Spark
      
      // Anakin catches saber
      setAni(p => ({ ...p, state: 'ready', pos: { ...p.pos, x: 680 } })); 
      // Note: Visual for 2 sabers handled in Character component state='ready' logic if we add a flag, 
      // but for now let's just assume he's holding Dooku's saber in the specific execution pose
      
      await wait(1000);

      // --- THE EXECUTION ---
      setAni(p => ({ ...p, state: 'ready' })); // Pointing sabers at neck
      
      setDialogue({ character: "Palpatine", text: "Good, Anakin, Good." });
      await wait(3000);
      
      setDialogue({ character: "Palpatine", text: "Kill him. Kill him now." });
      await wait(3000);

      setDialogue({ character: "Anakin", text: "I shouldn't..." });
      await wait(2000);

      setDialogue({ character: "Palpatine", text: "DEW IT." });
      await wait(2000);
      setDialogue(null);

      // Decapitation
      setAni(p => ({ ...p, state: 'attack_low' })); // Scissor motion
      triggerClash(720, 350);
      setDooku(p => ({ ...p, state: 'beheaded' }));
      await wait(500);
      setAni(p => ({ ...p, state: 'idle' }));

      await wait(2000);
      setDialogue({ character: "Palpatine", text: "You did well, Anakin. He was too dangerous to be kept alive." });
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
        {/* BACKGROUND */}
        <rect width="100%" height="100%" fill="#050505" />
        
        {/* ENVIRONMENT */}
        <Window />
        
        {/* Platform Floor */}
        <rect x="100" y="450" width="1000" height="50" fill="#1a1a1a" />
        <path d="M100,450 L50,550 L1150,550 L1100,450" fill="#111" />

        {/* Palpatine's Chair */}
        <Chair x={900} y={450} />

        {/* CHARACTERS */}
        <Character type="palpatine" state={palp.state} position={palp.pos} isSpeaking={palp.speaking} />
        <Character type="obi" state={obi.state} position={obi.pos} isSpeaking={obi.speaking} />
        <Character type="dooku" state={dooku.state} position={dooku.pos} isSpeaking={dooku.speaking} />
        <Character type="ani" state={ani.state} position={ani.pos} isSpeaking={ani.speaking} />

        {/* VFX */}
        {clashes.map(c => <ClashFlash key={c.id} x={c.x} y={c.y} />)}
        
      </motion.svg>
    </div>
  );
}