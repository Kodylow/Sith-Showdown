import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

// --- TYPES ---

type SceneState = 'working' | 'start' | 'race' | 'victory';
type PodStatus = 'active' | 'exploding' | 'crashed';

interface Pod {
  id: string;
  type: 'anakin' | 'sebulba' | 'gasgano' | 'generic';
  x: number;
  y: number;
  status: PodStatus;
  speed: number;
  wobble: number;
}

// --- COMPONENTS ---

const SpeedLines = ({ active }: { active: boolean }) => (
  <g className="opacity-50">
    {active && Array.from({ length: 20 }).map((_, i) => (
      <motion.rect
        key={i}
        x={1200}
        y={Math.random() * 800}
        width={Math.random() * 300 + 100}
        height={2}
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

const Explosion = ({ x, y }: { x: number, y: number }) => (
  <motion.g
    initial={{ scale: 0, opacity: 1 }}
    animate={{ scale: 3, opacity: 0 }}
    transition={{ duration: 0.8 }}
  >
    <circle cx={x} cy={y} r="30" fill="#ffaa00" />
    <circle cx={x} cy={y} r="20" fill="#ff5500" />
    <path d={`M${x-40},${y-40} L${x+40},${y+40} M${x-40},${y+40} L${x+40},${y-40}`} stroke="#ffaa00" strokeWidth="5" />
  </motion.g>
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

const PodRacer = ({ type, x, y, status, wobble }: Pod) => {
  if (status === 'crashed') return null;

  const isAnakin = type === 'anakin';
  const isSebulba = type === 'sebulba';
  const engineColor = isAnakin ? "#fbbf24" : (isSebulba ? "#f97316" : "#9ca3af");
  const binderColor = isSebulba ? "#a855f7" : "#ec4899";

  return (
    <motion.g
      animate={{ 
        x, 
        y: y + Math.sin(Date.now() / 100) * wobble 
      }}
      transition={{ type: "spring", stiffness: 100 }}
    >
      {status === 'exploding' ? (
        <Explosion x={100} y={0} />
      ) : (
        <>
          {/* Engines */}
          <g>
            {/* Left Engine */}
            <rect x="50" y="-40" width="120" height="30" rx="5" fill={engineColor} />
            <rect x="160" y="-45" width="20" height="40" fill="#333" /> {/* Intake */}
            <circle cx="60" cy="-25" r="10" fill="#fff" opacity="0.5" /> {/* Glow */}

            {/* Right Engine */}
            <rect x="50" y="40" width="120" height="30" rx="5" fill={engineColor} />
            <rect x="160" y="35" width="20" height="40" fill="#333" />
            <circle cx="60" cy="55" r="10" fill="#fff" opacity="0.5" />
            
            {/* Energy Binder */}
            <EnergyBinder x1="100" y1="-25" x2="100" y2="55" color={binderColor} />
          </g>

          {/* Cables to Pod */}
          <path d="M50,-25 L-100,0 M50,55 L-100,0" stroke="#666" strokeWidth="2" fill="none" />

          {/* Cockpit */}
          <g transform="translate(-120, 0)">
             <ellipse cx="0" cy="0" rx="40" ry="20" fill="#ddd" />
             <ellipse cx="0" cy="-5" rx="20" ry="10" fill="#333" /> {/* Windshield */}
             {/* Tiny Head */}
             <circle cx="0" cy="-10" r="8" fill={isAnakin ? "#fcd34d" : (isSebulba ? "#a3e635" : "#aaa")} /> 
             {isAnakin && <rect x="-8" y="-16" width="16" height="4" fill="#713f12" rx="2" />} {/* Anakin Goggles */}
          </g>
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
    { id: 'gasgano', type: 'gasgano', x: 200, y: 600, status: 'active', speed: 0, wobble: 3 },
  ]);
  const [cameraX, setCameraX] = useState(0);
  const [dialogue, setDialogue] = useState<{text: string, subtext?: string} | null>(null);

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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
        { id: 'sebulba', type: 'sebulba', x: 100, y: 250, status: 'active', speed: 0, wobble: 2 },
        { id: 'gasgano', type: 'gasgano', x: 100, y: 550, status: 'active', speed: 0, wobble: 2 },
        { id: 'generic', type: 'generic', x: 100, y: 325, status: 'active', speed: 0, wobble: 2 },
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
      
      // Initial Acceleration
      let raceTime = 0;
      const raceInterval = setInterval(() => {
        raceTime += 100;
        setPods(prev => prev.map(p => {
            if (p.status !== 'active') return { ...p, x: p.x - 20 }; // Fall back if crashed

            let newX = p.x;
            let newY = p.y;
            let newStatus = p.status;

            // AI Behavior
            if (p.id === 'anakin') {
               // Anakin starts slow (stalled?) then zooms
               if (raceTime < 1000) newX = 50; // Stalled
               else if (raceTime < 2000) newX += 5; // Recovery
               else newX = Math.min(800, p.x + 15); // Catch up
            } else if (p.id === 'sebulba') {
               newX = Math.min(900, p.x + 10 + Math.sin(raceTime/500)*5);
               // Sebulba swerves
               newY = 250 + Math.sin(raceTime/400) * 100;
            } else {
               newX += 8; // Constant speed for others
            }

            // Collisions / Destruction
            if (p.id === 'generic' && raceTime > 3000 && raceTime < 3200) {
               // Sebulba hits Generic
               const sebulba = prev.find(pod => pod.id === 'sebulba');
               if (sebulba && Math.abs(sebulba.y - p.y) < 50 && Math.abs(sebulba.x - p.x) < 50) {
                  newStatus = 'exploding';
               }
            }
            
            if (p.status === 'exploding') newStatus = 'crashed';

            return { ...p, x: newX, y: newY, status: newStatus };
        }));

        // Camera follows Anakin
        setCameraX(prev => prev + 10); 

      }, 50);

      // Scripted Events
      await wait(3000);
      // Sebulba destroys Generic
      setPods(prev => {
        const sebulba = prev.find(p => p.id === 'sebulba');
        const generic = prev.find(p => p.id === 'generic');
        if(sebulba && generic) {
            // Force positions for collision visual
            return prev.map(p => {
                if(p.id === 'sebulba') return { ...p, y: 325, x: generic.x - 20 }; // Ramming pos
                return p;
            })
        }
        return prev;
      });
      
      await wait(2000); // Explosion happens in interval loop logic
      
      // Anakin catches up
      setDialogue({ text: "NOW THIS IS PODRACING!" });
      await wait(2000);
      setDialogue(null);

      // Finish Line
      await wait(2000);
      clearInterval(raceInterval);
      setScene('victory');
      setDialogue({ text: "WINNER!", subtext: "THE CHOSEN ONE" });

    };

    runSequence();
  }, []);

  return (
    <div className="w-full h-screen bg-[#eecfa1] overflow-hidden relative flex items-center justify-center select-none font-audiowide">
       
       {/* SKY & GROUND */}
       <div className="absolute inset-0 bg-gradient-to-b from-sky-300 to-sky-100 h-1/2" />
       <div className="absolute inset-0 top-1/2 bg-[#d4a373] h-1/2">
          {/* Moving Ground Texture */}
          <motion.div 
            className="absolute inset-0 opacity-20"
            style={{ 
              backgroundImage: "repeating-linear-gradient(90deg, transparent 0, transparent 50px, #000 50px, #000 52px)" 
            }}
            animate={{ backgroundPositionX: -1000 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
       </div>

       {/* MOUNTAINS (Parallax) */}
       <motion.div 
         className="absolute top-1/4 left-0 w-[200%] h-48 flex items-end opacity-50"
         animate={{ x: scene === 'race' ? -1000 : 0 }}
         transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
       >
          {Array.from({length: 10}).map((_, i) => (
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
          {/* Speed Lines */}
          {scene === 'race' && <SpeedLines active={true} />}

          {/* Pods */}
          {pods.map(pod => (
             <PodRacer key={pod.id} {...pod} />
          ))}
       </svg>

       {/* FOREGROUND ROCKS */}
       {scene === 'race' && (
         <motion.div 
           className="absolute bottom-0 w-[200%] h-32 flex items-end z-20 pointer-events-none"
           animate={{ x: -2000 }}
           transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
         >
            {Array.from({length: 5}).map((_, i) => (
               <div key={i} className="w-32 h-24 bg-[#92400e] rounded-t-full mx-32" />
            ))}
         </motion.div>
       )}

    </div>
  );
}