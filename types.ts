export enum GalaxyState {
  IDLE = 'IDLE',
  PEACE = 'PEACE',
  OK = 'OK',
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  color: [number, number, number]; // RGB 0-1
  size: number;
  originalX: number;
  originalY: number;
  originalZ: number;
}

// MediaPipe Types (Simplified for window usage)
export interface Keypoint {
  x: number;
  y: number;
  z: number;
}

export interface HandLandmarkResults {
  multiHandLandmarks: Keypoint[][];
}

declare global {
  interface Window {
    Hands: any;
    Camera: any;
  }
}