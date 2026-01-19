import React, { useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Galaxy } from './components/Galaxy';
import { GestureController } from './components/GestureController';
import { UIOverlay } from './components/UIOverlay';
import { GalaxyState } from './types';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [galaxyState, setGalaxyState] = useState<GalaxyState>(GalaxyState.IDLE);
  const [rotationSpeed, setRotationSpeed] = useState({ x: 0, y: 0 });

  const handleStart = () => {
    setStarted(true);
    // Browser requires user interaction to enter fullscreen
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch((e) => {
        console.log("Fullscreen request denied or failed", e);
      });
    }
  };

  const handleGestureChange = useCallback((newState: GalaxyState) => {
    setGalaxyState(newState);
  }, []);

  const handleMovement = useCallback((dx: number, dy: number) => {
    setRotationSpeed({ x: dx, y: dy });
  }, []);

  if (!started) {
    return (
      <div 
        onClick={handleStart}
        className="w-full h-screen bg-black flex flex-col items-center justify-center cursor-pointer relative overflow-hidden font-sans select-none"
      >
        {/* Background ambience - Red Theme */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-900 via-orange-900 to-black opacity-60"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534796636912-3b95b3ab5980?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')] bg-cover opacity-20 mix-blend-screen"></div>

        <div className="z-10 text-center p-8 transition-transform transform hover:scale-105 duration-500">
           <h1 className="text-5xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mb-4 drop-shadow-[0_0_25px_rgba(255,69,0,0.6)]">
             I'm Ur Star
           </h1>
           <p className="text-red-200 text-sm md:text-xl font-light tracking-[0.5em] mb-12 uppercase opacity-80">
             Sentuh Layar Untuk Masuk
           </p>
           
           <div className="relative group">
             <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-orange-600 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
             <button className="relative px-8 py-4 bg-black rounded-full leading-none flex items-center divide-x divide-gray-600">
               <span className="flex items-center space-x-5">
                 <span className="pr-6 text-gray-100">Mulai Petualangan</span>
               </span>
               <span className="pl-6 text-red-400 group-hover:text-gray-100 transition duration-200">
                  &rarr;
               </span>
             </button>
           </div>
        </div>
        
        <div className="absolute bottom-8 text-gray-500 text-xs">
          Pastikan kamera aktif untuk gesture control
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      
      {/* 3D Scene */}
      <Canvas camera={{ position: [0, 0, 30], fov: 60 }}>
        <color attach="background" args={['#0a0000']} />
        
        {/* Ambient lighting */}
        <ambientLight intensity={0.5} />
        
        {/* Background Stars */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {/* The Interactive Galaxy */}
        <Galaxy state={galaxyState} rotationSpeed={rotationSpeed} />
        
        {/* Controls (Enabled but can be overridden by galaxy rotation logic) */}
        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.5} />
      </Canvas>

      {/* Logic & UI */}
      <GestureController 
        onGestureChange={handleGestureChange} 
        onMovement={handleMovement} 
      />
      
      <UIOverlay 
        currentState={galaxyState} 
        onManualTrigger={setGalaxyState}
      />
    </div>
  );
};

export default App;