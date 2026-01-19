import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { GalaxyState, HandLandmarkResults } from '../types';

interface GestureControllerProps {
  onGestureChange: (gesture: GalaxyState) => void;
  onMovement: (dx: number, dy: number) => void;
}

export const GestureController: React.FC<GestureControllerProps> = ({ onGestureChange, onMovement }) => {
  const webcamRef = useRef<Webcam>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [status, setStatus] = useState("Loading Gesture Model...");

  useEffect(() => {
    let hands: any;
    let camera: any;

    const onResults = (results: HandLandmarkResults) => {
      if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
        onGestureChange(GalaxyState.IDLE);
        // Default slow rotation if no hand
        onMovement(0.2, 0); 
        return;
      }

      const landmarks = results.multiHandLandmarks[0];

      // Hand Tracking for Rotation (Use Palm center approx: landmark 9)
      const palmX = landmarks[9].x; // 0 to 1
      const palmY = landmarks[9].y; // 0 to 1
      
      // Map 0-1 to -1 to 1 range for rotation speed influence
      const rotX = (palmX - 0.5) * 5; 
      const rotY = (palmY - 0.5) * 5;
      onMovement(rotX, rotY);


      // Gesture Recognition Logic
      // Tips: Thumb=4, Index=8, Middle=12, Ring=16, Pinky=20
      // Base: Thumb=2, Index=5, Middle=9, Ring=13, Pinky=17
      
      const isFingerUp = (tipIdx: number, baseIdx: number) => landmarks[tipIdx].y < landmarks[baseIdx].y;
      
      const thumbUp = isFingerUp(4, 2);
      const indexUp = isFingerUp(8, 6);
      const middleUp = isFingerUp(12, 10);
      const ringUp = isFingerUp(16, 14);
      const pinkyUp = isFingerUp(20, 18);

      // Distance between thumb tip and index tip
      const dx = landmarks[4].x - landmarks[8].x;
      const dy = landmarks[4].y - landmarks[8].y;
      const distanceThumbIndex = Math.sqrt(dx*dx + dy*dy);

      // PEACE: Index & Middle UP, others DOWN (or mostly down)
      if (indexUp && middleUp && !ringUp && !pinkyUp) {
        onGestureChange(GalaxyState.PEACE);
        setStatus("Detected: Peace Sign ✌️");
      } 
      // OK: Thumb & Index touching (close), remaining 3 UP
      else if (distanceThumbIndex < 0.05 && middleUp && ringUp && pinkyUp) {
         onGestureChange(GalaxyState.OK);
         setStatus("Detected: OK Sign 👌");
      }
      else {
        onGestureChange(GalaxyState.IDLE);
        setStatus("Controlling Galaxy Rotation ✋");
      }
    };

    const loadMediaPipe = async () => {
      if (window.Hands) {
        hands = new window.Hands({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        hands.onResults(onResults);

        if (webcamRef.current && webcamRef.current.video) {
          camera = new window.Camera(webcamRef.current.video, {
            onFrame: async () => {
              if (webcamRef.current?.video) {
                await hands.send({ image: webcamRef.current.video });
              }
            },
            width: 640,
            height: 480
          });
          camera.start();
          setCameraActive(true);
          setStatus("Camera Active. Show hand!");
        }
      } else {
        setStatus("Failed to load MediaPipe.");
      }
    };

    // Small delay to ensure scripts are loaded
    setTimeout(loadMediaPipe, 1000);

    return () => {
      if (camera) camera.stop();
      if (hands) hands.close();
    };
  }, [onGestureChange, onMovement]);

  return (
    <div className="absolute bottom-4 right-4 z-50 flex flex-col items-end pointer-events-none">
      <div className="bg-black/80 text-white p-2 rounded mb-2 border border-purple-500 font-mono text-xs">
        {status}
      </div>
      <div className={`w-48 h-36 border-2 border-purple-500 rounded overflow-hidden relative ${cameraActive ? 'opacity-100' : 'opacity-50'}`}>
        <Webcam
          ref={webcamRef}
          className="w-full h-full object-cover transform -scale-x-100"
          mirrored
          width={320}
          height={240}
        />
        {!cameraActive && (
          <div className="absolute inset-0 flex items-center justify-center text-white text-xs text-center bg-black/50">
            Initializing Camera...
          </div>
        )}
      </div>
    </div>
  );
};
