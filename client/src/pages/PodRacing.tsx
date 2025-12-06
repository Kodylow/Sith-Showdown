import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- TYPES ---

type SceneState = 'working' | 'start' | 'race' | 'victory';
type PodStatus = 'active' | 'exploding' | 'crashed';

interface Pod {
  id: string;
  type: 'anakin' | 'sebulba' | 'gasgano' | 'generic' | 'mars_guo' | 'ratts';
  x: number;
  y: number;
  status: PodStatus;
  speed: number;
  wobble: number;
}

interface Debris {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  color: string;
  size: number;
}

// --- COMPONENTS ---

const SpeedLines = ({ active }: { active: boolean }) => (
  <g className="opacity-50">
    {active && Array.from({ length: 30 }).map((_, i) => (
      <motion.rect
        key={i}
        x={1200}
        y={Math.random() * 800}
        width={Math.random() * 300 + 100}
        height={Math.random() * 3 + 1}
        fill="#fff"
        initial={{ x: 1200 }}
        animate={{ x: -500 }}
        transition={{ 
          duration: Math.random() * 0.2 + 0.1, 
          repeat: Infinity, 
          ease: "linear",
          delay: Math.random() * 0.5
        }}
      />
    ))}
  </g>
);

const DebrisParticle = ({ d }: { d: Debris }) => (
  <motion.rect
    x={d.x}
    y={d.y}
    width={d.size}
    height={d.size}
    fill={d.color}
    initial={{ opacity: 1, rotate: 0 }}
    animate={{ 
      x: d.x + d.vx * 50, 
      y: d.y + d.vy * 50, 
      opacity: 0, 
      rotate: d.rotation * 10 
    }}
    transition={{ duration: 1.5, ease: "easeOut" }}
  />
);

const Explosion = ({ x, y }: { x: number, y: number }) => (
  <g>
    {/* Core Flash */}
    <motion.circle
      cx={x} cy={y} r="10" fill="#fff"
      initial={{ scale: 0, opacity: 1 }}
      animate={{ scale: 8, opacity: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    />
    {/* Fireball Layers */}
    <motion.circle
      cx={x} cy={y} r="20" fill="#facc15"
      initial={{ scale: 0, opacity: 0.8 }}
      animate={{ scale: 6, opacity: 0 }}
      transition={{ duration: 0.8, delay: 0.1 }}
    />
    <motion.circle
      cx={x} cy={y} r="15" fill="#ef4444"
      initial={{ scale: 0, opacity: 0.8 }}
      animate={{ scale: 5, opacity: 0 }}
      transition={{ duration: 1, delay: 0.2 }}
    />
    {/* Shockwave */}
    <motion.circle
      cx={x} cy={y} r="20" fill="none" stroke="#fff" strokeWidth="4"
      initial={{ scale: 0, opacity: 1 }}
      animate={{ scale: 10, opacity: 0 }}
      transition={{ duration: 0.5 }}
    />
  </g>
);

const EnergyBinder = ({ x1, y1, x2, y2, color }: { x1: number, y1: number, x2: number, y2: number, color: string }) => (
  <motion.path
    d={`M${x1},${y1} L${x2},${y2}`}
    stroke={color}
    strokeWidth="4"
    strokeDasharray="10 5"
    animate={{ strokeDashoffset: [0, -20] }}
    transition={{ duration: 0.2, repeat: Infinity, ease: "linear" }}
    className="blur-[2px]"
  />
);

const AnakinPod = () => (
  <g>
    {/* Left Engine - Yellow & Chrome */}
    <path d="M20,-40 L140,-40 L130,-10 L30,-10 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
    <rect x="140" y="-45" width="30" height="40" fill="#525252" rx="2" /> {/* Turbine */}
    <circle cx="35" cy="-25" r="12" fill="#fff" opacity="0.6" className="blur-sm" /> {/* Intake Glow */}
    
    {/* Right Engine */}
    <path d="M20,40 L140,40 L130,10 L30,10 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
    <rect x="140" y="5" width="30" height="40" fill="#525252" rx="2" />
    <circle cx="35" cy="25" r="12" fill="#fff" opacity="0.6" className="blur-sm" />

    {/* Binder */}
    <EnergyBinder x1="80" y1="-25" x2="80" y2="25" color="#ec4899" />
    
    {/* Cables */}
    <path d="M30,-25 L-100,0 M30,25 L-100,0" stroke="#333" strokeWidth="2" fill="none" />
    
    {/* Cockpit */}
    <g transform="translate(-120, 0)">
       <path d="M-20,0 Q-10,-15 30,-10 L35,5 Q-10,15 -20,0" fill="#e5e5e5" stroke="#525252" />
       <ellipse cx="10" cy="-5" rx="15" ry="8" fill="#262626" />
       <circle cx="10" cy="-8" r="6" fill="#fcd34d" /> {/* Anakin Head */}
       <rect x="4" y="-12" width="12" height="3" fill="#713f12" rx="1" /> {/* Goggles */}
    </g>
  </g>
);

const SebulbaPod = () => (
  <g>
    {/* Huge Split-X Engines - Orange */}
    <path d="M40,-60 L160,-50 L150,-20 L50,-30 Z" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
    <path d="M40,60 L160,50 L150,20 L50,30 Z" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
    
    <circle cx="50" cy="-40" r="15" fill="#fef3c7" opacity="0.8" className="blur-md" />
    <circle cx="50" cy="40" r="15" fill="#fef3c7" opacity="0.8" className="blur-md" />

    {/* Binder */}
    <EnergyBinder x1="100" y1="-35" x2="100" y2="35" color="#a855f7" />

    {/* Cables */}
    <path d="M50,-40 L-90,0 M50,40 L-90,0" stroke="#444" strokeWidth="3" fill="none" />

    {/* Cockpit - Tiny compared to engines */}
    <g transform="translate(-100, 0)">
       <circle cx="0" cy="0" r="25" fill="#ea580c" stroke="#7c2d12" />
       <circle cx="0" cy="-5" r="10" fill="#111" />
       <circle cx="0" cy="-8" r="8" fill="#a3e635" /> {/* Sebulba Green Skin */}
    </g>
  </g>
);

const MarsGuoPod = () => (
  <g>
    {/* Green Huge Engines */}
    <path d="M20,-50 L150,-50 L140,-20 L30,-20 Z" fill="#15803d" stroke="#14532d" strokeWidth="2" />
    <path d="M20,50 L150,50 L140,20 L30,20 Z" fill="#15803d" stroke="#14532d" strokeWidth="2" />
    
    <EnergyBinder x1="90" y1="-35" x2="90" y2="35" color="#22c55e" />
    
    <path d="M30,-35 L-100,0 M30,35 L-100,0" stroke="#555" strokeWidth="2" fill="none" />
    
    <g transform="translate(-110, 0)">
       <rect x="-20" y="-15" width="40" height="30" rx="10" fill="#d1fae5" stroke="#065f46" />
       <circle cx="0" cy="-5" r="8" fill="#67e8f9" />
    </g>
  </g>
);

const RattsTyerellPod = () => (
  <g>
    {/* Blue & White engines */}
    <rect x="30" y="-45" width="100" height="25" rx="12" fill="#2563eb" stroke="#1e3a8a" />
    <rect x="30" y="20" width="100" height="25" rx="12" fill="#2563eb" stroke="#1e3a8a" />
    
    <EnergyBinder x1="80" y1="-32" x2="80" y2="32" color="#ef4444" />
    
    <path d="M40,-32 L-80,0 M40,32 L-80,0" stroke="#333" strokeWidth="2" fill="none" />
    
    <g transform="translate(-90, 0)">
       <circle cx="0" cy="0" r="20" fill="#94a3b8" />
       <circle cx="0" cy="-5" r="6" fill="#ef4444" /> {/* Ratts is red/pinkish */}
    </g>
  </g>
);

const PodRacer = ({ type, x, y, status, wobble }: Pod) => {
  if (status === 'crashed') return null;

  return (
    <motion.g
      animate={{ 
        x, 
        y: y + Math.sin(Date.now() / 100) * wobble 
      }}
      transition={{ type: "spring", stiffness: 100 }}
    >
      {status === 'exploding' ? (
        <Explosion x={0} y={0} />
      ) : (
        <>
          {type === 'anakin' && <AnakinPod />}
          {type === 'sebulba' && <SebulbaPod />}
          {type === 'mars_guo' && <MarsGuoPod />}
          {type === 'ratts' && <RattsTyerellPod />}
          {type === 'gasgano' && <MarsGuoPod />} {/* Reuse for now or add Gasgano specific */}
        </>
      )}
    </motion.g>
  );
};

const DialogueOverlay = ({ text, subtext }: { text: string, subtext?: string }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 1.2 }}
    className="absolute inset-0 flex flex-col items-center justify-center z-50 pointer-events-none"
  >
    <h1 className="font-audiowide text-6xl md:text-8xl text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.8)] text-center px-4 uppercase tracking-tighter">
      {text}
    </h1>
    {subtext && (
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-mono text-2xl text-white mt-4 tracking-widest"
      >
        {subtext}
      </motion.p>
    )}
  </motion.div>
);

// --- MAIN SCENE ---

export default function PodRacing() {
  const [scene, setScene] = useState<SceneState>('working');
  const [pods, setPods] = useState<Pod[]>([
    { id: 'anakin', type: 'anakin', x: 200, y: 400, status: 'active', speed: 0, wobble: 5 },
    { id: 'sebulba', type: 'sebulba', x: 200, y: 200, status: 'active', speed: 0, wobble: 2 },
    { id: 'mars', type: 'mars_guo', x: 200, y: 600, status: 'active', speed: 0, wobble: 3 },
  ]);
  const [debris, setDebris] = useState<Debris[]>([]);
  const [dialogue, setDialogue] = useState<{text: string, subtext?: string} | null>(null);

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const spawnDebris = (x: number, y: number, color: string) => {
    const newDebris: Debris[] = Array.from({ length: 12 }).map((_, i) => ({
      id: Date.now() + i,
      x,
      y,
      vx: (Math.random() - 0.5) * 10 - 5, // Move left mostly
      vy: (Math.random() - 0.5) * 10,
      rotation: Math.random() * 360,
      color: Math.random() > 0.5 ? color : "#333",
      size: Math.random() * 15 + 5
    }));
    setDebris(prev => [...prev, ...newDebris]);
  };

  useEffect(() => {
    const runSequence = async () => {
      // --- SCENE 1: IT'S WORKING ---
      setDialogue({ text: "IT'S WORKING!", subtext: "IT'S WORKING!!!!" });
      
      // Engine sputter then roar
      setPods(prev => prev.map(p => p.id === 'anakin' ? { ...p, wobble: 20 } : p));
      await wait(2000);
      setDialogue(null);

      // --- SCENE 2: START LINE ---
      setScene('start');
      setPods([
        { id: 'anakin', type: 'anakin', x: 100, y: 400, status: 'active', speed: 0, wobble: 2 },
        { id: 'sebulba', type: 'sebulba', x: 100, y: 200, status: 'active', speed: 0, wobble: 2 },
        { id: 'mars', type: 'mars_guo', x: 100, y: 600, status: 'active', speed: 0, wobble: 2 },
        { id: 'ratts', type: 'ratts', x: 100, y: 300, status: 'active', speed: 0, wobble: 2 },
      ]);
      
      setDialogue({ text: "READY" });
      await wait(1000);
      setDialogue({ text: "SET" });
      await wait(1000);
      setDialogue({ text: "GO!!!", subtext: "BOONTA EVE CLASSIC" });
      await wait(500);
      setDialogue(null);

      // --- SCENE 3: THE RACE ---
      setScene('race');
      
      let raceTime = 0;
      const raceInterval = setInterval(() => {
        raceTime += 50;
        
        setPods(prev => {
          return prev.map(p => {
            if (p.status !== 'active') {
              // Drift backward if crashed
              return { ...p, x: p.x - 20 };
            }

            let newX = p.x;
            let newY = p.y;
            let newStatus = p.status;
            let newWobble = p.wobble;

            // AI Behavior
            if (p.id === 'anakin') {
               // Anakin starts slow (stalled?) then zooms
               if (raceTime < 1500) newX = 50; // Stalled
               else if (raceTime < 2500) newX += 5; // Recovery
               else newX = Math.min(800, p.x + 12); // Catch up
            } else if (p.id === 'sebulba') {
               newX = Math.min(900, p.x + 8 + Math.sin(raceTime/500)*5);
               newY = 200 + Math.sin(raceTime/400) * 80;
            } else {
               newX += 6; // Others
            }

            // EVENT: Sebulba rams Mars Guo
            if (p.id === 'mars' && raceTime > 3000 && raceTime < 3100) {
               const sebulba = prev.find(pod => pod.id === 'sebulba');
               if (sebulba && Math.abs(sebulba.y - p.y) < 80) {
                  // Impact!
                  newStatus = 'exploding';
                  spawnDebris(p.x, p.y, "#15803d"); // Green debris
               }
            }
            
            // EVENT: Ratts crashes into rock (randomly or timed)
            if (p.id === 'ratts' && raceTime > 5000 && raceTime < 5100) {
               newStatus = 'exploding';
               spawnDebris(p.x, p.y, "#2563eb"); // Blue debris
            }

            // Handle explosion transition
            if (p.status === 'exploding') {
               newStatus = 'crashed';
            }

            return { ...p, x: newX, y: newY, status: newStatus, wobble: newWobble };
          });
        });

      }, 50);

      // Scripted Sebulba Movement for Ramming
      setTimeout(() => {
        setPods(prev => {
           const mars = prev.find(p => p.id === 'mars');
           if(!mars) return prev;
           return prev.map(p => p.id === 'sebulba' ? { ...p, y: mars.y - 50, x: mars.x - 10 } : p);
        });
      }, 2500);

      // Finish
      setTimeout(() => {
        setDialogue({ text: "NOW THIS IS PODRACING!" });
      }, 6000);

      setTimeout(() => {
        clearInterval(raceInterval);
        setScene('victory');
        setDialogue({ text: "WINNER!", subtext: "THE CHOSEN ONE" });
      }, 9000);

    };

    runSequence();
  }, []);

  return (
    <div className="w-full h-screen bg-[#eecfa1] overflow-hidden relative flex items-center justify-center select-none font-audiowide">
       
       {/* SKY & GROUND */}
       <div className="absolute inset-0 bg-gradient-to-b from-sky-300 to-sky-100 h-1/2" />
       <div className="absolute inset-0 top-1/2 bg-[#d4a373] h-1/2">
          <motion.div 
            className="absolute inset-0 opacity-20"
            style={{ 
              backgroundImage: "repeating-linear-gradient(90deg, transparent 0, transparent 50px, #000 50px, #000 52px)" 
            }}
            animate={{ backgroundPositionX: -2000 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
       </div>

       {/* MOUNTAINS (Parallax) */}
       <motion.div 
         className="absolute top-1/4 left-0 w-[200%] h-48 flex items-end opacity-50"
         animate={{ x: scene === 'race' ? -1000 : 0 }}
         transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
       >
          {Array.from({length: 15}).map((_, i) => (
             <div key={i} className="w-0 h-0 border-l-[50px] border-r-[50px] border-b-[150px] border-l-transparent border-r-transparent border-b-[#a16207] mx-[-20px]" />
          ))}
       </motion.div>

       <div className="absolute top-6 left-6 z-50">
        <Link href="/">
           <button className="text-black/50 hover:text-black uppercase tracking-widest text-sm flex items-center gap-2 transition-colors font-bold">
             <span className="text-lg">←</span> Back to Selection
           </button>
        </Link>
      </div>

      <AnimatePresence>
        {dialogue && <DialogueOverlay text={dialogue.text} subtext={dialogue.subtext} />}
      </AnimatePresence>

       {/* GAME VIEW */}
       <svg className="w-full h-full relative z-10" viewBox="0 0 1200 800">
          {scene === 'race' && <SpeedLines active={true} />}

          {/* Debris */}
          {debris.map(d => <DebrisParticle key={d.id} d={d} />)}

          {/* Pods */}
          {pods.map(pod => (
             <PodRacer key={pod.id} {...pod} />
          ))}
       </svg>

       {/* FOREGROUND ROCKS */}
       {scene === 'race' && (
         <motion.div 
           className="absolute bottom-0 w-[200%] h-32 flex items-end z-20 pointer-events-none"
           animate={{ x: -3000 }}
           transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
         >
            {Array.from({length: 8}).map((_, i) => (
               <div key={i} className="w-32 h-24 bg-[#92400e] rounded-t-full mx-32" />
            ))}
         </motion.div>
       )}

    </div>
  );
}