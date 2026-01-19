import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GalaxyState } from '../types';
import { generateGalaxyCoordinates, generateTextCoordinates } from '../utils/textParticles';

interface GalaxyProps {
  state: GalaxyState;
  rotationSpeed: { x: number; y: number };
}

const COUNT = 10000;
const GALAXY_RADIUS = 30;

export const Galaxy: React.FC<GalaxyProps> = ({ state, rotationSpeed }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const explosionRef = useRef<THREE.Points>(null);
  const { camera } = useThree();

  // Generate target positions
  const galaxyPositions = useMemo(() => generateGalaxyCoordinates(COUNT, GALAXY_RADIUS), []);
  
  // Custom spread and font size for texts
  // Peace: "The moon is beautiful, isn't it?"
  // Large font (180px) and calculated spread to ensure it spans the view but doesn't clip.
  const peacePositions = useMemo(() => generateTextCoordinates("The moon is beautiful, isn't it?", COUNT, 1.4, 180), []);
  
  // OK: Heart Icon "❤" (Outline)
  // Reduced spread from 3.0 to 1.5 to fit in screen (prevent cutting off).
  // Enabled outline mode (true).
  const okPositions = useMemo(() => generateTextCoordinates("❤", COUNT, 1.5, 800, true), []);

  // Initialize particles
  const [positions] = useState(() => {
    const arr = new Float32Array(COUNT * 3);
    galaxyPositions.forEach((v, i) => {
      arr[i * 3] = v.x;
      arr[i * 3 + 1] = v.y;
      arr[i * 3 + 2] = v.z;
    });
    return arr;
  });

  const [colors] = useState(() => {
    const arr = new Float32Array(COUNT * 3);
    const color = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      // Theme: Dominant Bright Red / "I'm Ur Star" Heat
      const r = Math.random();
      if (r > 0.6) color.setHex(0xff0000); // Pure Bright Red (60%)
      else if (r > 0.4) color.setHex(0xff3300); // Red-Orange (20%)
      else if (r > 0.2) color.setHex(0xff0044); // Deep Red/Pinkish (20%)
      else color.setHex(0xffcc00); // Gold/Star White (Highlights)
      
      arr[i * 3] = color.r;
      arr[i * 3 + 1] = color.g;
      arr[i * 3 + 2] = color.b;
    }
    return arr;
  });

  // Explosion particles
  const EXPLOSION_COUNT = 1000;
  const [explosionPositions] = useState(() => new Float32Array(EXPLOSION_COUNT * 3));
  const [explosionVelocities] = useState(() => new Float32Array(EXPLOSION_COUNT * 3));
  const [explosionVisible, setExplosionVisible] = useState(false);

  useEffect(() => {
    if (state === GalaxyState.OK) {
      setExplosionVisible(true);
      // Reset explosion
      for(let i=0; i<EXPLOSION_COUNT; i++) {
        explosionPositions[i*3] = 0;
        explosionPositions[i*3+1] = 0;
        explosionPositions[i*3+2] = 0;
        // Random velocity outward
        const speed = 2.0;
        explosionVelocities[i*3] = (Math.random() - 0.5) * speed;
        explosionVelocities[i*3+1] = (Math.random() - 0.5) * speed;
        explosionVelocities[i*3+2] = (Math.random() - 0.5) * speed;
      }
    } else {
      setExplosionVisible(false);
    }
  }, [state, explosionPositions, explosionVelocities]);

  useFrame((stateThree, delta) => {
    if (!pointsRef.current) return;

    // determine target based on state
    let targetCoords = galaxyPositions;
    if (state === GalaxyState.PEACE) targetCoords = peacePositions;
    if (state === GalaxyState.OK) targetCoords = okPositions;

    const positionsAttribute = pointsRef.current.geometry.attributes.position;
    
    // Animation settings
    // Snappy transition
    const lerpFactor = 5 * delta; 

    // Animate Main Particles
    for (let i = 0; i < COUNT; i++) {
      const currentX = positionsAttribute.getX(i);
      const currentY = positionsAttribute.getY(i);
      const currentZ = positionsAttribute.getZ(i);

      let targetX, targetY, targetZ;

      if (state === GalaxyState.IDLE) {
        // Rotate galaxy slowly when idle
        const x = galaxyPositions[i].x;
        const y = galaxyPositions[i].y;
        const z = galaxyPositions[i].z;
        
        targetX = x;
        targetY = y;
        targetZ = z;
      } else {
        targetX = targetCoords[i % targetCoords.length].x;
        targetY = targetCoords[i % targetCoords.length].y;
        targetZ = targetCoords[i % targetCoords.length].z;
      }

      positionsAttribute.setXYZ(
        i,
        THREE.MathUtils.lerp(currentX, targetX, lerpFactor),
        THREE.MathUtils.lerp(currentY, targetY, lerpFactor),
        THREE.MathUtils.lerp(currentZ, targetZ, lerpFactor)
      );
    }
    positionsAttribute.needsUpdate = true;

    // Rotation Control
    if (state === GalaxyState.IDLE) {
      pointsRef.current.rotation.y += 0.1 * delta + (rotationSpeed.x * delta);
      pointsRef.current.rotation.x += (rotationSpeed.y * delta);
    } else {
      // When showing text, look at camera
      pointsRef.current.rotation.set(0, 0, 0); 
    }

    // Explosion Logic
    if (explosionRef.current && explosionVisible) {
      const expAttr = explosionRef.current.geometry.attributes.position;
      for (let i = 0; i < EXPLOSION_COUNT; i++) {
        const vx = explosionVelocities[i*3];
        const vy = explosionVelocities[i*3+1];
        const vz = explosionVelocities[i*3+2];

        const cx = expAttr.getX(i);
        const cy = expAttr.getY(i);
        const cz = expAttr.getZ(i);

        expAttr.setXYZ(i, cx + vx, cy + vy, cz + vz);
      }
      expAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={COUNT}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={COUNT}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.25} // Large particles for "Bold" look
          vertexColors
          transparent
          opacity={1.0} 
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Explosion Effect */}
      <points ref={explosionRef} visible={explosionVisible}>
        <bufferGeometry>
          <bufferAttribute
             attach="attributes-position"
             count={EXPLOSION_COUNT}
             array={explosionPositions}
             itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.5}
          color="#ff4400" 
          transparent
          opacity={1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
};