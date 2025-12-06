import { useState, useEffect, useRef } from "react";
import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- TYPES & ASSETS ---

type CharacterType = 'obi' | 'ani';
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
  | 'flip'
  | 'land'
  | 'defeated'
  | 'crawl'
  | 'talking';

interface Position {
  x: number;
  y: number;
  facing: 1 | -1; // 1 = right, -1 = left
}

// --- SCENE COMPONENTS ---

const LavaRiver = () => {
  return (
    <div className="absolute bottom-0 left-0 w-full h-[45vh] z-0 overflow-hidden pointer-events-none">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-lava-dark via-lava to-transparent opacity-90" />
      
      {/* Flowing Lava Layers */}
      <motion.div 
        className="absolute bottom-[-50px] left-[-50%] w-[200%] h-full opacity-80"
        animate={{ x: ["-5%", "0%"] }}
        transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
      >
         <svg viewBox="0 0 1200 300" className="w-full h-full fill-lava-light mix-blend-screen filter blur-[2px]">
           <path d="M0,200 Q300,150 600,200 T1200,200 V300 H0 Z" />
         </svg>
      </motion.div>

      <motion.div 
        className="absolute bottom-[-20px] left-[-20%] w-[200%] h-full opacity-70"
        animate={{ x: ["0%", "-5%"] }}
        transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
      >
         <svg viewBox="0 0 1200 300" className="w-full h-full fill-lava mix-blend-overlay">
           <path d="M0,220 Q400,260 800,220 T1600,220 V300 H0 Z" />
         </svg>
      </motion.div>
    </div>
  );
};

const Sparks = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      {[...Array(40)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-orange-200 rounded-full glow-lava mix-blend-screen"
          initial={{ opacity: 0, y: "120%", x: Math.random() * 100 + "%" }}
          animate={{ 
            opacity: [0, 1, 0], 
            y: "-20%", 
            x: (Math.random() * 100) + (Math.random() > 0.5 ? 30 : -30) + "%",
            scale: [0.5, 2, 0]
          }}
          transition={{ 
            duration: 3 + Math.random() * 5, 
            repeat: Infinity, 
            delay: Math.random() * 5,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  );
};

// --- CHARACTER RIG ---

const Character = ({ 
  type, 
  state, 
  position,
  isSpeaking,
  isBurned = false
}: { 
  type: CharacterType; 
  state: AnimationState; 
  position: Position;
  isSpeaking: boolean;
  isBurned?: boolean;
}) => {
  const color = type === 'obi' ? 'var(--color-saber-blue)' : 'var(--color-saber-red)';
  const glowClass = type === 'obi' ? 'glow-blue' : 'glow-red';
  
  // Physics-based spring config for fluid motion
  const springConfig = { type: "spring" as const, stiffness: 120, damping: 15 };
  const rapidConfig = { type: "spring" as const, stiffness: 300, damping: 20 };

  // Procedural Animation Variants
  const variants = {
    idle: { 
      y: 0, rotate: 0,
      armRot: type === 'obi' ? -30 : -45, 
      saberRot: type === 'obi' ? -80 : -60,
      torsoRot: 0
    },
    ready: { 
      y: 5, rotate: 0,
      armRot: type === 'obi' ? -45 : -90, 
      saberRot: type === 'obi' ? -45 : -10, // Obi-wan famous two-finger pose vs Anakin aggressive
      torsoRot: type === 'obi' ? 5 : -5
    },
    run: { 
      y: [0, -5, 0], 
      rotate: position.facing * 10,
      armRot: -90,
      saberRot: -180, // Blade behind back
      torsoRot: position.facing * 10,
      transition: { 
        y: { repeat: Infinity, duration: 0.3, ease: "linear", type: "tween" },
        default: springConfig
      }
    },
    jump: { 
      y: -150, // Increased height for more drama
      rotate: 0,
      armRot: -135,
      saberRot: -45,
      torsoRot: 0,
      transition: { 
        y: { type: "tween", ease: "circOut", duration: 0.6 }, // Gravity arc
        default: { type: "spring", stiffness: 100, damping: 10 }
      }
    },
    fall: { // New state for gravity
      y: 50,
      rotate: 0,
      armRot: -45,
      saberRot: -45,
      torsoRot: 0,
      transition: { 
        y: { type: "tween", ease: "circIn", duration: 0.5 }, // Accelerate down
        default: { type: "spring", stiffness: 100, damping: 10 }
      }
    },
    land: {
      y: 10,
      rotate: 0,
      armRot: -45,
      saberRot: -45,
      torsoRot: 10
    },
    attack_high: { 
      y: 10, 
      rotate: position.facing * 15, // Lean into strike
      armRot: 45, // Swing down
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
      rotate: -5 * position.facing, // Lean back
      armRot: -100, 
      saberRot: -45, // Horizontal block above head
      torsoRot: -10 * position.facing
    },
    block_low: { 
      y: 10, 
      rotate: -10 * position.facing,
      armRot: 45,
      saberRot: 135, // Vertical block low
      torsoRot: -15 * position.facing
    },
    spin: { 
      rotate: 360,
      y: -20,
      armRot: 0,
      saberRot: 90, // Blade out
      torsoRot: 0
    },
    flip: {
      rotate: -360 * position.facing,
      y: -150,
      armRot: -180,
      saberRot: 0,
      torsoRot: 0
    },
    talking: {
      y: [0, 1, 0],
      rotate: 0,
      armRot: type === 'obi' ? -40 : -50,
      saberRot: type === 'obi' ? -85 : -70,
      torsoRot: 0,
      transition: { 
        default: { repeat: Infinity, duration: 2, type: "tween", ease: "easeInOut" } 
      }
    },
    defeated: {
      y: 40,
      rotate: 90,
      armRot: 160,
      saberRot: 160,
      torsoRot: 0,
      opacity: 1
    },
    crawl: {
      y: [40, 35, 40],
      rotate: 85,
      armRot: [130, 170, 130], // Dragging motion
      saberRot: 180, // No saber visible really
      torsoRot: 10,
      transition: { 
        default: { repeat: Infinity, duration: 1.5, ease: "easeInOut", type: "tween" } 
      }
    },
    force_push: {
      y: 0,
      rotate: 0,
      armRot: -90, // Arm straight out
      saberRot: -90, // Blade pointed back
      torsoRot: 10 * position.facing
    }
  };

  const currentVariant = variants[state] || variants.idle;

  return (
    <motion.g
      initial={false}
      animate={{ 
        x: position.x, 
        y: position.y,
      }}
      transition={state === 'crawl' ? { duration: 2, ease: "linear" } : springConfig}
    >
      {/* Character Container - Flipping handling */}
      <motion.g 
         animate={{ scaleX: position.facing }}
         transition={{ duration: 0.2 }}
      >
        {/* Local Transformations based on state */}
        <motion.g
          animate={{ 
            y: currentVariant.y,
            rotate: currentVariant.rotate,
            opacity: state === 'defeated' ? 1 : 1
          }}
          transition={
            ['run', 'jump', 'fall', 'talking', 'crawl'].includes(state)
              ? undefined 
              : (state === 'attack_high' ? rapidConfig : springConfig)
          }
        >
          {/* CAPE / ROBES (Simulated cloth) */}
          <motion.path
            d="M-15,-80 Q-45,-40 -30,10 L-10,10"
            stroke={type === 'obi' ? "#1a1510" : "#050505"}
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            animate={{ 
              d: state === 'run' || state === 'jump' 
                ? ["M-15,-80 Q-55,-50 -45,10 L-20,10", "M-15,-80 Q-35,-50 -25,10 L-5,10"] 
                : "M-15,-80 Q-40,-40 -30,10 L-10,10",
              opacity: isBurned ? 0.5 : 1 // Burnt robes
            }}
            transition={{ repeat: Infinity, repeatType: "mirror", duration: 0.5 }}
          />

          {/* LEGS */}
          <motion.g>
             {(state === 'defeated' || state === 'crawl') && type === 'ani' ? (
               // Severed legs look
               <path d="M-10,-10 L10,-10 L10,-40 L-10,-40 Z" fill="#111" />
             ) : (
               <>
                <path d="M-15,0 L-5,0 L-5,-45 L-15,-45 Z" fill="#0a0a0a" /> {/* Back leg */}
                <path d="M5,0 L15,0 L15,-45 L5,-45 Z" fill="#111" />   {/* Front leg */}
               </>
             )}
          </motion.g>

          {/* TORSO */}
          <motion.path 
            d="M-15,-45 L15,-45 L20,-90 L-20,-90 Z" 
            fill={isBurned ? "#1a0505" : (type === 'obi' ? "#3d342b" : "#080808")} // Burnt torso
            animate={{ rotate: currentVariant.torsoRot || 0 }}
          />

          {/* HEAD */}
          <motion.circle 
            cx="0" cy="-95" r="11" 
            fill={isBurned ? "#2a0a0a" : (type === 'obi' ? "#ffdbac" : "#ffdbac")} // Burnt skin
          />
          {/* Hair */}
          <motion.path
            d={type === 'obi' 
              ? "M-12,-95 Q0,-115 12,-95 Q12,-85 8,-85 L-8,-85 Q-12,-85 -12,-95" // Obi beardy look
              : "M-12,-95 Q0,-112 12,-95 Q14,-85 10,-80 L-8,-85" // Anakin longer hair
            }
            fill={isBurned ? "#000" : (type === 'obi' ? "#6b4e3d" : "#2a1d15")} // Singed hair
          />

          {/* ARMS & SABER SYSTEM */}
          <motion.g
            initial={{ x: 0, y: -80 }}
            animate={{ 
              rotate: currentVariant.armRot,
              x: type === 'obi' ? 5 : -5 
            }}
            transition={
               state === 'crawl' 
                 ? { duration: 1.5, ease: "easeInOut", type: "tween", repeat: Infinity } 
                 : rapidConfig
            }
          >
            {/* Arm Segment */}
            <rect x="-4" y="-5" width="8" height="25" fill={isBurned ? "#1a0505" : (type === 'obi' ? "#3d342b" : "#080808")} rx="4" />
            
            {/* Forearm/Hand & Hilt Container */}
            <motion.g
               y="20"
               animate={{ rotate: currentVariant.saberRot }}
               transition={rapidConfig}
            >
               {/* Hilt - Hide if crawling/defeated (Anakin lost it) */}
               <rect x="-3" y="0" width="6" height="18" fill="#888" className={(state === 'defeated' || state === 'crawl') && type === 'ani' ? 'opacity-0' : 'opacity-100'} /> 
               
               {/* BLADE */}
               <motion.rect 
                  x="-4" y="-120" width="8" height="120" 
                  fill={color} 
                  className={`${glowClass} ${(state === 'defeated' || state === 'crawl') && type === 'ani' ? 'opacity-0' : 'opacity-100'}`}
                  rx="4"
               />
            </motion.g>
          </motion.g>
          
          {/* Smoke Particles for Burned State */}
          {isBurned && (
             <motion.g>
               {[...Array(3)].map((_, i) => (
                 <motion.circle 
                   key={i}
                   r={4 + i}
                   fill="#333"
                   initial={{ opacity: 0, y: -40, x: 0 }}
                   animate={{ opacity: [0, 0.8, 0], y: -100, x: Math.random() * 20 - 10 }}
                   transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }}
                 />
               ))}
             </motion.g>
          )}
        </motion.g>
      </motion.g>
    </motion.g>
  );
};

// --- FX COMPONENTS ---

const ClashFlash = ({ x, y }: { x: number, y: number }) => (
  <motion.g
    initial={{ opacity: 1, scale: 0.5 }}
    animate={{ opacity: 0, scale: 2.5, rotate: Math.random() * 180 }}
    transition={{ duration: 0.2 }}
    className="pointer-events-none mix-blend-screen"
  >
    <circle cx={x} cy={y} r="30" fill="white" className="blur-lg" />
    <path d={`M${x-50},${y} L${x+50},${y} M${x},${y-50} L${x},${y+50}`} stroke="white" strokeWidth="4" />
  </motion.g>
);

const DialogueBox = ({ text, character }: { text: string, character: string }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`absolute top-[15%] ${character === 'Obi-Wan' ? 'right-[10%] items-end' : 'left-[10%] items-start'} flex flex-col max-w-[400px] z-50`}
    >
      <span className={`text-xs font-bold uppercase tracking-widest mb-1 ${character === 'Obi-Wan' ? 'text-blue-300' : 'text-red-400'}`}>
        {character}
      </span>
      <p className={`font-cinzel text-xl md:text-2xl text-white leading-tight drop-shadow-lg ${character === 'Obi-Wan' ? 'text-right' : 'text-left'}`}>
        "{text}"
      </p>
    </motion.div>
  );
};

// --- MAIN SCENE ORCHESTRATOR ---

export default function MustafarScene() {
  const [currentTime, setCurrentTime] = useState(0);
  const [obi, setObi] = useState<{pos: Position, state: AnimationState, speaking: boolean}>({ 
    pos: { x: 800, y: 400, facing: -1 }, state: 'idle', speaking: false 
  });
  const [ani, setAni] = useState<{pos: Position, state: AnimationState, speaking: boolean, isBurned?: boolean}>({ 
    pos: { x: 400, y: 400, facing: 1 }, state: 'idle', speaking: false, isBurned: false 
  });
  const [clashes, setClashes] = useState<{id: number, x: number, y: number}[]>([]);
  const [dialogue, setDialogue] = useState<{text: string, character: string} | null>(null);
  
  // Camera Pan - Using MotionValue for smooth interpolation
  const [viewBoxX, setViewBoxX] = useState(0);
  const [viewBoxY, setViewBoxY] = useState(0);
  const [zoom, setZoom] = useState(1);

  // Helper to trigger a clash effect
  const triggerClash = (x: number, y: number) => {
    const id = Date.now();
    setClashes(prev => [...prev, { id, x, y }]);
    setTimeout(() => setClashes(prev => prev.filter(c => c.id !== id)), 300);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    const script = async () => {
      // --- SCENE 1: THE CONFRONTATION ---
      // WIDER COMPOSITION INITIALLY
      setViewBoxX(100); 
      setZoom(0.75); // Pull back for grandeur
      
      setDialogue({ character: 'Anakin', text: "You turned her against me!" });
      setAni(p => ({ ...p, state: 'talking', pos: { ...p.pos, x: 450 } }));
      await wait(2500);
      
      setDialogue({ character: 'Obi-Wan', text: "You have done that yourself!" });
      setAni(p => ({ ...p, state: 'idle' }));
      setObi(p => ({ ...p, state: 'talking' }));
      await wait(2500);
      
      setDialogue({ character: 'Anakin', text: "You will not take her from me!" });
      setObi(p => ({ ...p, state: 'ready' }));
      setAni(p => ({ ...p, state: 'talking', pos: { ...p.pos, x: 480 } })); // Step forward
      await wait(2500);
      
      setDialogue({ character: 'Obi-Wan', text: "Your anger and your lust for power have already done that." });
      setAni(p => ({ ...p, state: 'ready' }));
      setObi(p => ({ ...p, state: 'talking' }));
      await wait(3000);

      setDialogue(null);
      setObi(p => ({ ...p, state: 'ready' }));
      setAni(p => ({ ...p, state: 'ready' }));
      
      // Camera Zooms in for combat
      setZoom(1.1);
      setViewBoxX(250);
      await wait(500);

      // --- SCENE 2: INTENSE COMBAT EXTENDED ---
      
      // 1. Initial Clash
      setAni(p => ({ ...p, state: 'attack_high', pos: { ...p.pos, x: 550 } }));
      setObi(p => ({ ...p, state: 'block_high', pos: { ...p.pos, x: 600 } }));
      await wait(200); 
      triggerClash(580, 320);
      await wait(200);

      // 2. Low Sweep
      setAni(p => ({ ...p, state: 'attack_low', pos: { ...p.pos, x: 570 } }));
      setObi(p => ({ ...p, state: 'block_low', pos: { ...p.pos, x: 610 } }));
      await wait(200);
      triggerClash(590, 420);
      await wait(200);
      
      // 3. Force Push Exchange
      setAni(p => ({ ...p, state: 'force_push', pos: { ...p.pos, x: 540 } }));
      setObi(p => ({ ...p, state: 'force_push', pos: { ...p.pos, x: 640 } }));
      await wait(400);
      
      // 4. Rapid Clashes
      setAni(p => ({ ...p, state: 'attack_high', pos: { ...p.pos, x: 560 } }));
      setObi(p => ({ ...p, state: 'block_high', pos: { ...p.pos, x: 600 } }));
      await wait(150);
      triggerClash(580, 340);
      
      setAni(p => ({ ...p, state: 'attack_low', pos: { ...p.pos, x: 560 } }));
      setObi(p => ({ ...p, state: 'block_low', pos: { ...p.pos, x: 600 } }));
      await wait(150);
      triggerClash(580, 400);

      // Push apart
      setAni(p => ({ ...p, state: 'idle', pos: { ...p.pos, x: 520 } }));
      setObi(p => ({ ...p, state: 'idle', pos: { ...p.pos, x: 690 } }));
      await wait(500);

      // The Spin Attack
      setAni(p => ({ ...p, state: 'spin', pos: { ...p.pos, x: 600 } }));
      setObi(p => ({ ...p, state: 'block_high' }));
      await wait(400);
      triggerClash(620, 350);
      await wait(400);

      // --- SCENE 3: MOVEMENT TO HIGH GROUND ---
      // Camera pans right
      setZoom(0.8);
      setViewBoxX(400);
      
      setDialogue({ character: 'Obi-Wan', text: "I have failed you, Anakin. I have failed you." });
      setObi(p => ({ ...p, state: 'talking', pos: { ...p.pos, x: 750 } })); // Backing up
      setAni(p => ({ ...p, state: 'idle', pos: { ...p.pos, x: 600 } })); // Stalking
      await wait(3000);

      setDialogue({ character: 'Anakin', text: "I should have known the Jedi were plotting to take over!" });
      setObi(p => ({ ...p, state: 'ready' }));
      setAni(p => ({ ...p, state: 'talking', pos: { ...p.pos, x: 650 } }));
      await wait(3000);
      
      setDialogue({ character: 'Obi-Wan', text: "Anakin, Chancellor Palpatine is evil!" });
      setAni(p => ({ ...p, state: 'ready' }));
      setObi(p => ({ ...p, state: 'talking' }));
      await wait(2500);
      
      setDialogue({ character: 'Anakin', text: "From my point of view, the Jedi are evil!" });
      setObi(p => ({ ...p, state: 'ready' }));
      setAni(p => ({ ...p, state: 'talking' }));
      await wait(2500);

      setDialogue({ character: 'Obi-Wan', text: "Well then you are lost!" });
      setObi(p => ({ ...p, state: 'talking' }));
      await wait(2000);
      
      setDialogue(null);

      // THE JUMP TO HIGH GROUND
      setViewBoxX(600); // Follow Obi Wan
      setViewBoxY(-100); // Look up
      
      // Jump Up
      setObi(p => ({ ...p, state: 'jump', pos: { ...p.pos, x: 900, y: 200 } })); 
      await wait(600);
      
      // Fall/Land
      setObi(p => ({ ...p, state: 'fall', pos: { ...p.pos, x: 950, y: 250 } }));
      await wait(500);
      
      setObi(p => ({ ...p, state: 'land', pos: { ...p.pos, x: 950, y: 250 } }));
      await wait(200);
      setObi(p => ({ ...p, state: 'ready', pos: { ...p.pos, facing: -1 } })); // Turn to face Ani

      // Ani moves to bank
      setAni(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 750 } }));
      await wait(800);
      setAni(p => ({ ...p, state: 'idle', pos: { ...p.pos, x: 750 } }));

      // --- SCENE 4: THE HIGH GROUND MOMENT ---
      setDialogue({ character: 'Obi-Wan', text: "It's over Anakin! I have the high ground!" });
      setObi(p => ({ ...p, state: 'talking' }));
      await wait(3000);

      setDialogue({ character: 'Anakin', text: "You underestimate my power!" });
      setObi(p => ({ ...p, state: 'ready' }));
      setAni(p => ({ ...p, state: 'talking' }));
      await wait(2500);

      setDialogue({ character: 'Obi-Wan', text: "Don't try it." });
      setAni(p => ({ ...p, state: 'ready' })); // Crouch
      setObi(p => ({ ...p, state: 'talking' }));
      await wait(1500);
      setDialogue(null);

      // --- SCENE 5: THE TRAGEDY ---
      // Anakin Jumps
      setViewBoxY(-200); // Camera follows jump
      setAni(p => ({ ...p, state: 'flip', pos: { ...p.pos, x: 900, y: 0 } })); 
      await wait(600);

      // Mid-air Slice
      triggerClash(880, 200);
      setObi(p => ({ ...p, state: 'attack_low' })); // The slice
      await wait(100);

      // The Fall & Burn
      setViewBoxY(100); // Camera follows fall
      setAni(p => ({ ...p, state: 'defeated', pos: { ...p.pos, x: 850, y: 450 } })); // Slide down bank
      setObi(p => ({ ...p, state: 'ready' }));
      await wait(1000);
      
      // Burn Transition
      setAni(p => ({ ...p, isBurned: true })); // Trigger burn visuals
      await wait(1000);

      // --- SCENE 6: THE CRAWL & AFTERMATH ---
      
      // Crawl Start
      setAni(p => ({ ...p, state: 'crawl', pos: { ...p.pos, x: 860, y: 460 } }));
      
      setDialogue({ character: 'Obi-Wan', text: "You were the chosen one!" });
      setObi(p => ({ ...p, state: 'talking' }));
      await wait(2500);
      
      // Crawl Move
      setAni(p => ({ ...p, pos: { ...p.pos, x: 840 } }));
      
      setDialogue({ character: 'Obi-Wan', text: "It was said that you would destroy the Sith, not join them!" });
      await wait(3500);

      setDialogue({ character: 'Obi-Wan', text: "Bring balance to the force... not leave it in darkness!" });
      await wait(3500);

      setDialogue({ character: 'Anakin', text: "I HATE YOU!" });
      setObi(p => ({ ...p, state: 'idle' }));
      await wait(2000);

      // Crawl further
      setAni(p => ({ ...p, pos: { ...p.pos, x: 820 } }));

      setDialogue({ character: 'Obi-Wan', text: "You were my brother, Anakin. I loved you." });
      await wait(4000);
      
      setDialogue(null);
      // Obi walks away
      setObi(p => ({ ...p, state: 'run', pos: { ...p.pos, x: 1200, facing: 1 } }));
    };

    script();
    return () => clearTimeout(timer);
  }, []);

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  return (
    <div className="w-full h-screen bg-background relative overflow-hidden flex items-center justify-center select-none font-cinzel">
      {/* Cinematic Letterbox */}
      <div className="absolute top-0 left-0 w-full h-[12vh] bg-black z-50 border-b border-white/5 flex items-center px-8">
        <Link href="/">
           <button className="text-white/50 hover:text-white uppercase tracking-widest text-sm flex items-center gap-2 transition-colors">
             <span className="text-lg">←</span> Back to Selection
           </button>
        </Link>
      </div>
      <div className="absolute bottom-0 left-0 w-full h-[12vh] bg-black z-50 flex items-center justify-center border-t border-white/5">
         <button 
            onClick={() => window.location.reload()} 
            className="text-white/30 hover:text-white text-sm uppercase tracking-[0.3em] transition-all duration-500 hover:scale-110"
         >
            Replay The Duel
         </button>
      </div>

      {/* Dialogue UI */}
      <AnimatePresence mode="wait">
        {dialogue && (
          <DialogueBox 
            key={dialogue.text} 
            text={dialogue.text} 
            character={dialogue.character} 
          />
        )}
      </AnimatePresence>

      {/* Main Scene SVG */}
      <motion.svg 
        className="w-full h-full max-w-[1920px]" 
        animate={{ 
          viewBox: `${viewBoxX} ${viewBoxY} ${1200 * zoom} ${800 * zoom}` 
        }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
        preserveAspectRatio="xMidYMid slice"
      >
        
        {/* Background */}
        <defs>
          <linearGradient id="skyGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1a0500" />
            <stop offset="40%" stopColor="#3d0c02" />
            <stop offset="100%" stopColor="#ff4d00" />
          </linearGradient>
          <filter id="heatMap">
            <feTurbulence type="turbulence" baseFrequency="0.015" numOctaves="3" seed="2">
                <animate attributeName="baseFrequency" dur="6s" values="0.015; 0.01; 0.015" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale="15" />
          </filter>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#skyGradient)" />

        {/* Environment Geometry */}
        <g>
          {/* Distant Mountains */}
          <path d="M0,600 L200,300 L400,600 Z" fill="#0a0200" opacity="0.6" />
          <path d="M800,600 L1000,200 L1200,600 Z" fill="#0f0400" opacity="0.6" />
          
          {/* Lava Bank (Low Ground) */}
          <path d="M-100,800 L-100,500 L800,480 L850,800 Z" fill="#080100" />
          
          {/* The High Ground (Slope) */}
          <path d="M800,800 L800,500 L900,350 L1100,350 L1250,450 L1250,800 Z" fill="#050100" />
        </g>

        {/* Characters */}
        <Character type="obi" state={obi.state} position={obi.pos} isSpeaking={obi.speaking} />
        <Character type="ani" state={ani.state} position={ani.pos} isSpeaking={ani.speaking} isBurned={ani.isBurned} />

        {/* VFX */}
        {clashes.map(c => (
          <ClashFlash key={c.id} x={c.x} y={c.y} />
        ))}

      </motion.svg>

      {/* Overlay FX */}
      <LavaRiver />
      <Sparks />
      
      {/* Film Grain & Heat Haze */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
      <div className="absolute inset-0 bg-orange-900/10 mix-blend-overlay pointer-events-none backdrop-blur-[0.5px]" />
    </div>
  );
}