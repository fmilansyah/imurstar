import * as THREE from 'three';

// Generates 3D coordinates forming text by scanning a 2D canvas
export const generateTextCoordinates = (
  text: string, 
  particleCount: number, 
  spread: number = 10, 
  fontSize: number = 150,
  isOutline: boolean = false
): THREE.Vector3[] => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  // Increased resolution to support longer text sentences and larger icons
  const width = 4000; 
  const height = 2000; // Increased height to prevent vertical clipping of large icons
  canvas.width = width;
  canvas.height = height;

  if (!ctx) return [];

  // Draw text
  ctx.fillStyle = '#000000'; // Black background
  ctx.fillRect(0, 0, width, height);
  
  // Dynamic font size
  ctx.font = `700 ${fontSize}px "Segoe UI", Roboto, Helvetica, Arial, sans-serif`; 
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  if (isOutline) {
    // Draw Outline only
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 40; // Thick line to ensure enough particles are captured
    ctx.strokeText(text, width / 2, height / 2);
  } else {
    // Solid fill
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, width / 2, height / 2);
  }

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const coords: THREE.Vector3[] = [];

  // Sample pixels
  // Step 4 for faster processing on larger canvas
  const step = 4;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const index = (y * width + x) * 4;
      // If pixel is white/bright
      if (data[index] > 128) {
        // Map 2D x,y to 3D space centered at 0
        const scale = spread / 100;
        const posX = (x - width / 2) * scale;
        const posY = -(y - height / 2) * scale; // Invert Y for 3D
        coords.push(new THREE.Vector3(posX, posY, 0));
      }
    }
  }

  // If we have fewer coordinates than particles, we need to fill the rest or loop
  const finalCoords: THREE.Vector3[] = [];
  
  if (coords.length === 0) return Array(particleCount).fill(new THREE.Vector3(0, 0, 0));

  for (let i = 0; i < particleCount; i++) {
    const target = coords[i % coords.length];
    // Minimized jitter for sharp text/shapes
    finalCoords.push(new THREE.Vector3(
      target.x + (Math.random() - 0.5) * 0.05,
      target.y + (Math.random() - 0.5) * 0.05,
      target.z 
    ));
  }

  return finalCoords;
};

export const generateGalaxyCoordinates = (count: number, radius: number): THREE.Vector3[] => {
  const coords: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    // Spiral galaxy distribution
    const branchAngle = (i % 3) * ((2 * Math.PI) / 3);
    const spin = Math.random() * 5; // How much it wraps
    const dist = Math.random() * radius; // Distance from center
    
    // Random spread for thickness
    const spreadX = (Math.random() - 0.5) * 2;
    const spreadY = (Math.random() - 0.5) * 1;
    const spreadZ = (Math.random() - 0.5) * 2;

    const angle = branchAngle + spin * (1 - dist/radius);

    const x = Math.cos(angle) * dist + spreadX;
    const y = spreadY * (dist/radius) * 2; // Flattened disk
    const z = Math.sin(angle) * dist + spreadZ;

    coords.push(new THREE.Vector3(x, y, z));
  }
  return coords;
};