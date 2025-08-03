import { AnimationElement, Keyframe, AnimationProperty } from '../types';
import { Easing } from './Easing';

export class AnimationEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private elements: Map<string, AnimationElement> = new Map();
  private currentTime: number = 0;
  private duration: number = 10000; // 10 seconds default
  private fps: number = 60;
  private isPlaying: boolean = false;
  private animationFrame: number | null = null;
  private lastFrameTime: number = 0;
  private frameId: number = 0; // Track frame sessions
  private onTimeUpdateCallbacks: ((time: number) => void)[] = [];
  private onElementUpdate?: (element: AnimationElement) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.setupCanvas();
  }

  private setupCanvas() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = 1920 * dpr;
    this.canvas.height = 1080 * dpr;
    this.ctx.scale(dpr, dpr);
  }

  addElement(element: AnimationElement) {
    this.elements.set(element.id, element);
    this.onElementUpdate?.(element);
  }

  removeElement(id: string) {
    this.elements.delete(id);
  }

  updateElement(id: string, updates: Partial<AnimationElement>) {
    const element = this.elements.get(id);
    if (element) {
      Object.assign(element, updates);
      this.onElementUpdate?.(element);
    }
  }

  setKeyframe(elementId: string, property: string, time: number, value: any, easing?: string) {
    const element = this.elements.get(elementId);
    if (!element) return;

    let prop = element.properties.get(property);
    if (!prop) {
      prop = { name: property, keyframes: [] };
      element.properties.set(property, prop);
    }

    const existingIndex = prop.keyframes.findIndex(k => k.time === time);
    if (existingIndex >= 0) {
      prop.keyframes[existingIndex] = { time, value, easing };
    } else {
      prop.keyframes.push({ time, value, easing });
      prop.keyframes.sort((a, b) => a.time - b.time);
    }
  }

  removeKeyframe(elementId: string, property: string, time: number) {
    const element = this.elements.get(elementId);
    if (!element) return;

    const prop = element.properties.get(property);
    if (!prop) return;

    prop.keyframes = prop.keyframes.filter(k => k.time !== time);
  }

  private interpolateValue(keyframes: Keyframe[], time: number): any {
    if (keyframes.length === 0) return null;
    if (keyframes.length === 1) return keyframes[0].value;

    if (time <= keyframes[0].time) return keyframes[0].value;
    if (time >= keyframes[keyframes.length - 1].time) return keyframes[keyframes.length - 1].value;

    for (let i = 0; i < keyframes.length - 1; i++) {
      const k1 = keyframes[i];
      const k2 = keyframes[i + 1];

      if (time >= k1.time && time <= k2.time) {
        const progress = (time - k1.time) / (k2.time - k1.time);
        const easedProgress = Easing.apply(k1.easing || 'linear', progress);

        if (typeof k1.value === 'number' && typeof k2.value === 'number') {
          return k1.value + (k2.value - k1.value) * easedProgress;
        }

        if (typeof k1.value === 'string' && k1.value.startsWith('#') && k2.value.startsWith('#')) {
          return this.interpolateColor(k1.value, k2.value, easedProgress);
        }

        return easedProgress >= 0.5 ? k2.value : k1.value;
      }
    }

    return keyframes[keyframes.length - 1].value;
  }

  private interpolateColor(color1: string, color2: string, progress: number): string {
    const rgb1 = this.hexToRgb(color1);
    const rgb2 = this.hexToRgb(color2);
    
    const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * progress);
    const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * progress);
    const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * progress);
    
    return `rgb(${r}, ${g}, ${b})`;
  }

  private hexToRgb(hex: string): { r: number, g: number, b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  }

  private getElementState(element: AnimationElement, time: number): any {
    const state: any = {};
    
    element.properties.forEach((prop, key) => {
      const value = this.interpolateValue(prop.keyframes, time);
      if (value !== null) {
        state[key] = value;
      }
    });

    return state;
  }

  private render() {
    this.ctx.clearRect(0, 0, 1920, 1080);
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, 1920, 1080);

    const sortedElements = Array.from(this.elements.values())
      .filter(el => this.currentTime >= el.startTime && this.currentTime <= el.startTime + el.duration)
      .sort((a, b) => a.layer - b.layer);

    sortedElements.forEach(element => {
      const relativeTime = this.currentTime - element.startTime;
      const state = this.getElementState(element, relativeTime);
      
      this.ctx.save();
      
      if (state.x !== undefined || state.y !== undefined) {
        this.ctx.translate(state.x || 0, state.y || 0);
      }
      
      if (state.rotation !== undefined) {
        this.ctx.rotate(state.rotation * Math.PI / 180);
      }
      
      if (state.scale !== undefined) {
        this.ctx.scale(state.scale, state.scale);
      }
      
      if (state.opacity !== undefined) {
        this.ctx.globalAlpha = state.opacity;
      }

      this.renderElement(element, state);
      
      this.ctx.restore();
    });
  }

  private renderElement(element: AnimationElement, state: any) {
    if (element.type === 'text') {
      this.renderText(element as any, state);
    } else if (element.type === 'shape') {
      this.renderShape(element as any, state);
    }
  }

  private renderText(element: any, state: any) {
    const fontSize = state.fontSize || element.fontSize || 48;
    const fontFamily = state.fontFamily || element.fontFamily || 'Arial';
    const fontWeight = state.fontWeight || element.fontWeight || 'normal';
    const color = state.color || element.color || '#ffffff';
    
    this.ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    this.ctx.fillText(element.text, 0, 0);
  }

  private renderShape(element: any, state: any) {
    const fill = state.fill || element.fill || '#ffffff';
    const stroke = state.stroke || element.stroke || 'transparent';
    const strokeWidth = state.strokeWidth || element.strokeWidth || 0;
    const size = state.size || 100;

    this.ctx.fillStyle = fill;
    this.ctx.strokeStyle = stroke;
    this.ctx.lineWidth = strokeWidth;

    switch (element.shapeType) {
      case 'rect':
        this.ctx.fillRect(-size/2, -size/2, size, size);
        if (strokeWidth > 0) {
          this.ctx.strokeRect(-size/2, -size/2, size, size);
        }
        break;
      case 'circle':
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size/2, 0, Math.PI * 2);
        this.ctx.fill();
        if (strokeWidth > 0) {
          this.ctx.stroke();
        }
        break;
      case 'triangle':
        this.ctx.beginPath();
        this.ctx.moveTo(0, -size/2);
        this.ctx.lineTo(-size/2, size/2);
        this.ctx.lineTo(size/2, size/2);
        this.ctx.closePath();
        this.ctx.fill();
        if (strokeWidth > 0) {
          this.ctx.stroke();
        }
        break;
    }
  }

  play() {
    if (this.isPlaying) return;
    
    this.isPlaying = true;
    this.frameId++; // Start new frame session
    this.lastFrameTime = performance.now();
    this.animate(this.frameId);
    
    // Ensure initial render and playhead update
    this.render();
    this.onTimeUpdateCallbacks.forEach(callback => callback(this.currentTime));
  }

  pause() {
    this.isPlaying = false;
    this.frameId++; // Invalidate any queued frames
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
    // Update UI to current position
    this.render();
    this.onTimeUpdateCallbacks.forEach(callback => callback(this.currentTime));
  }

  stop() {
    this.pause();
    // Use requestAnimationFrame to ensure all pending frames are cleared before resetting
    requestAnimationFrame(() => {
      this.currentTime = 0;
      this.render();
      this.onTimeUpdateCallbacks.forEach(callback => callback(this.currentTime));
    });
  }

  seek(time: number) {
    this.currentTime = Math.max(0, Math.min(time, this.duration));
    this.render();
    this.onTimeUpdateCallbacks.forEach(callback => callback(this.currentTime));
  }

  private animate(sessionId: number) {
    // Check if this frame belongs to the current session
    if (!this.isPlaying || sessionId !== this.frameId) return;

    const now = performance.now();
    const deltaTime = Math.min(now - this.lastFrameTime, 50); // Cap at 50ms for stability
    this.lastFrameTime = now;

    // Smooth time progression with interpolation
    this.currentTime += deltaTime;
    
    if (this.currentTime >= this.duration) {
      this.currentTime = this.duration;
      this.pause();
    }

    this.render();
    this.onTimeUpdateCallbacks.forEach(callback => callback(this.currentTime));

    this.animationFrame = requestAnimationFrame(() => this.animate(sessionId));
  }

  setDuration(duration: number) {
    this.duration = duration;
  }

  getDuration(): number {
    return this.duration;
  }

  getCurrentTime(): number {
    return this.currentTime;
  }

  setOnTimeUpdate(callback: (time: number) => void) {
    this.onTimeUpdateCallbacks.push(callback);
  }

  setOnElementUpdate(callback: (element: AnimationElement) => void) {
    this.onElementUpdate = callback;
  }

  getElements(): AnimationElement[] {
    return Array.from(this.elements.values());
  }

  getElement(id: string): AnimationElement | undefined {
    return this.elements.get(id);
  }
}