import { AnimationPreset, AnimationElement, TextElement, ShapeElement } from '../types';

export class PresetManager {
  private presets: Map<string, AnimationPreset> = new Map();

  constructor() {
    this.initializePresets();
  }

  private initializePresets() {
    this.presets.set('fade-in', {
      id: 'fade-in',
      name: 'Fade In',
      category: 'text',
      duration: 1000,
      properties: [
        {
          name: 'opacity',
          keyframes: [
            { time: 0, value: 0, easing: 'easeOutQuad' },
            { time: 1000, value: 1 }
          ]
        }
      ]
    });

    this.presets.set('slide-up', {
      id: 'slide-up',
      name: 'Slide Up',
      category: 'text',
      duration: 1200,
      properties: [
        {
          name: 'y',
          keyframes: [
            { time: 0, value: 640, easing: 'easeOutCubic' },
            { time: 1200, value: 540 }
          ]
        },
        {
          name: 'opacity',
          keyframes: [
            { time: 0, value: 0, easing: 'easeOut' },
            { time: 600, value: 1 }
          ]
        }
      ]
    });

    this.presets.set('typewriter', {
      id: 'typewriter',
      name: 'Typewriter',
      category: 'text',
      duration: 2000,
      properties: [
        {
          name: 'letterSpacing',
          keyframes: [
            { time: 0, value: 20, easing: 'linear' },
            { time: 2000, value: 0 }
          ]
        },
        {
          name: 'opacity',
          keyframes: [
            { time: 0, value: 0, easing: 'steps(10)' },
            { time: 2000, value: 1 }
          ]
        }
      ]
    });

    this.presets.set('bounce', {
      id: 'bounce',
      name: 'Bounce',
      category: 'text',
      duration: 1500,
      properties: [
        {
          name: 'y',
          keyframes: [
            { time: 0, value: 340, easing: 'easeInQuad' },
            { time: 600, value: 540, easing: 'easeOutBounce' },
            { time: 900, value: 490 },
            { time: 1200, value: 540 },
            { time: 1350, value: 520 },
            { time: 1500, value: 540 }
          ]
        },
        {
          name: 'scale',
          keyframes: [
            { time: 0, value: 0.3, easing: 'easeOut' },
            { time: 600, value: 1.1 },
            { time: 900, value: 0.9 },
            { time: 1200, value: 1.05 },
            { time: 1500, value: 1 }
          ]
        }
      ]
    });

    this.presets.set('wave', {
      id: 'wave',
      name: 'Wave',
      category: 'text',
      duration: 2000,
      properties: [
        {
          name: 'rotation',
          keyframes: [
            { time: 0, value: -15, easing: 'easeInOutSine' },
            { time: 500, value: 15 },
            { time: 1000, value: -15 },
            { time: 1500, value: 15 },
            { time: 2000, value: 0 }
          ]
        },
        {
          name: 'y',
          keyframes: [
            { time: 0, value: 540, easing: 'easeInOutSine' },
            { time: 250, value: 520 },
            { time: 750, value: 560 },
            { time: 1250, value: 520 },
            { time: 1750, value: 560 },
            { time: 2000, value: 540 }
          ]
        }
      ]
    });

    this.presets.set('zoom-rotate', {
      id: 'zoom-rotate',
      name: 'Zoom & Rotate',
      category: 'shape',
      duration: 1500,
      properties: [
        {
          name: 'scale',
          keyframes: [
            { time: 0, value: 0, easing: 'easeOutBack' },
            { time: 1000, value: 1.2 },
            { time: 1500, value: 1 }
          ]
        },
        {
          name: 'rotation',
          keyframes: [
            { time: 0, value: -180, easing: 'easeOutCubic' },
            { time: 1500, value: 0 }
          ]
        }
      ]
    });

    this.presets.set('pulse', {
      id: 'pulse',
      name: 'Pulse',
      category: 'shape',
      duration: 1000,
      properties: [
        {
          name: 'scale',
          keyframes: [
            { time: 0, value: 1, easing: 'easeInOutQuad' },
            { time: 500, value: 1.3 },
            { time: 1000, value: 1 }
          ]
        },
        {
          name: 'opacity',
          keyframes: [
            { time: 0, value: 1, easing: 'easeInOutQuad' },
            { time: 500, value: 0.7 },
            { time: 1000, value: 1 }
          ]
        }
      ]
    });

    this.presets.set('glitch', {
      id: 'glitch',
      name: 'Glitch',
      category: 'text',
      duration: 2000,
      properties: [
        {
          name: 'x',
          keyframes: [
            { time: 0, value: 960 },
            { time: 100, value: 965, easing: 'steps(1)' },
            { time: 200, value: 955 },
            { time: 300, value: 960 },
            { time: 800, value: 960 },
            { time: 900, value: 970, easing: 'steps(1)' },
            { time: 1000, value: 950 },
            { time: 1100, value: 960 },
            { time: 2000, value: 960 }
          ]
        },
        {
          name: 'color',
          keyframes: [
            { time: 0, value: '#ffffff' },
            { time: 100, value: '#ff0000', easing: 'steps(1)' },
            { time: 150, value: '#00ff00' },
            { time: 200, value: '#0000ff' },
            { time: 300, value: '#ffffff' },
            { time: 800, value: '#ffffff' },
            { time: 900, value: '#ff00ff', easing: 'steps(1)' },
            { time: 1000, value: '#00ffff' },
            { time: 1100, value: '#ffffff' },
            { time: 2000, value: '#ffffff' }
          ]
        }
      ]
    });

    this.presets.set('elastic-pop', {
      id: 'elastic-pop',
      name: 'Elastic Pop',
      category: 'text',
      duration: 1500,
      properties: [
        {
          name: 'scale',
          keyframes: [
            { time: 0, value: 0, easing: 'easeOutElastic' },
            { time: 1500, value: 1 }
          ]
        },
        {
          name: 'rotation',
          keyframes: [
            { time: 0, value: 90, easing: 'easeOutElastic' },
            { time: 1500, value: 0 }
          ]
        }
      ]
    });

    this.presets.set('unfold', {
      id: 'unfold',
      name: 'Unfold',
      category: 'text',
      duration: 1200,
      properties: [
        {
          name: 'scale',
          keyframes: [
            { time: 0, value: 0, easing: 'easeOutQuart' },
            { time: 1200, value: 1 }
          ]
        },
        {
          name: 'letterSpacing',
          keyframes: [
            { time: 0, value: -20, easing: 'easeOutQuart' },
            { time: 1200, value: 0 }
          ]
        },
        {
          name: 'opacity',
          keyframes: [
            { time: 0, value: 0, easing: 'easeOut' },
            { time: 400, value: 1 }
          ]
        }
      ]
    });
  }

  getPreset(id: string): AnimationPreset | undefined {
    return this.presets.get(id);
  }

  getAllPresets(): AnimationPreset[] {
    return Array.from(this.presets.values());
  }

  getPresetsByCategory(category: 'text' | 'shape' | 'transition'): AnimationPreset[] {
    return Array.from(this.presets.values()).filter(preset => preset.category === category);
  }

  applyPreset(preset: AnimationPreset, element: AnimationElement, engine: any, startTime: number = 0) {
    preset.properties.forEach(property => {
      property.keyframes.forEach(keyframe => {
        engine.setKeyframe(
          element.id,
          property.name,
          startTime + keyframe.time,
          keyframe.value,
          keyframe.easing
        );
      });
    });
  }

  createCustomPreset(name: string, category: 'text' | 'shape' | 'transition', element: AnimationElement): AnimationPreset {
    const id = `custom-${Date.now()}`;
    const properties = Array.from(element.properties.values());
    
    const duration = Math.max(
      ...properties.flatMap(p => p.keyframes.map(k => k.time)),
      1000
    );

    const preset: AnimationPreset = {
      id,
      name,
      category,
      duration,
      properties
    };

    this.presets.set(id, preset);
    return preset;
  }
}