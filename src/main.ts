import { AnimationEngine } from './core/AnimationEngine';
import { Timeline } from './ui/Timeline';
import { PropertyPanel } from './ui/PropertyPanel';
import { PresetManager } from './presets/PresetManager';
import { TextElement, ShapeElement } from './types';
import { VideoExporter } from './export/VideoExporter';

class MotionGraphicsApp {
  private canvas: HTMLCanvasElement;
  private engine: AnimationEngine;
  private timeline: Timeline;
  private propertyPanel: PropertyPanel;
  private presetManager: PresetManager;
  private videoExporter: VideoExporter;
  private elementCounter: number = 0;
  private propertiesPanelElement: HTMLElement;
  private helpTooltip: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('main-canvas') as HTMLCanvasElement;
    this.engine = new AnimationEngine(this.canvas);
    this.presetManager = new PresetManager();
    this.videoExporter = new VideoExporter(this.engine);
    
    this.propertiesPanelElement = document.getElementById('properties-panel')!;
    this.helpTooltip = document.getElementById('help-tooltip')!;
    
    const timelineContainer = document.querySelector('.timeline-container')!;
    this.timeline = new Timeline(timelineContainer, this.engine);
    
    this.propertyPanel = new PropertyPanel(this.propertiesPanelElement, this.engine);
    
    this.setupControls();
    this.setupTimeDisplay();
    this.setupKeyboardShortcuts();
    this.setupPanelTabs();
    this.addDemoElements();
    
    // Show help tooltip initially
    setTimeout(() => {
      this.helpTooltip.classList.remove('hidden');
      setTimeout(() => {
        this.helpTooltip.classList.add('hidden');
      }, 3000);
    }, 1000);
  }

  private setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Toggle properties panel with TAB
      if (e.key === 'Tab') {
        e.preventDefault();
        this.togglePropertiesPanel();
      }
      
      // Play/Pause with SPACE
      if (e.key === ' ') {
        e.preventDefault();
        const isPlaying = this.engine['isPlaying'];
        if (isPlaying) {
          this.engine.pause();
        } else {
          this.engine.play();
        }
      }
      
      // Delete selected element/keyframe with DELETE
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (this.timeline.getSelectedElement()) {
          this.timeline.deleteSelectedElement();
          this.propertyPanel.selectElement(null);
        }
      }
      
      // Frame stepping with arrow keys
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const currentTime = this.engine.getCurrentTime();
        const frameTime = 1000 / 60; // 60fps
        const newTime = e.key === 'ArrowLeft' 
          ? Math.max(0, currentTime - frameTime)
          : Math.min(this.engine.getDuration(), currentTime + frameTime);
        this.engine.seek(newTime);
      }
    });
  }

  private togglePropertiesPanel() {
    this.propertiesPanelElement.classList.toggle('hidden');
  }

  private setupPanelTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
      button.addEventListener('click', () => {
        const targetTab = (button as HTMLElement).dataset.tab;
        
        // Update active tab button
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update active tab content
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById(`${targetTab}-tab`)?.classList.add('active');
      });
    });
    
    // Close panel button
    document.getElementById('close-panel')!.addEventListener('click', () => {
      this.propertiesPanelElement.classList.add('hidden');
    });
  }

  private setupControls() {
    document.getElementById('play-btn')!.addEventListener('click', () => {
      this.engine.play();
    });

    document.getElementById('pause-btn')!.addEventListener('click', () => {
      this.engine.pause();
    });

    document.getElementById('stop-btn')!.addEventListener('click', () => {
      this.engine.stop();
    });

    // Add element buttons
    document.getElementById('add-text-btn')!.addEventListener('click', () => {
      this.addTextElement();
    });

    document.getElementById('add-shape-btn')!.addEventListener('click', () => {
      this.addShapeElement();
    });

    // Preset buttons
    const presetButtons = document.querySelectorAll('.preset-btn');
    presetButtons.forEach(button => {
      button.addEventListener('click', () => {
        const presetId = (button as HTMLElement).dataset.preset!;
        const selectedElement = this.timeline.getSelectedElement();
        
        if (selectedElement) {
          const element = this.engine.getElement(selectedElement);
          if (element) {
            const preset = this.presetManager.getPreset(presetId);
            if (preset) {
              this.presetManager.applyPreset(preset, element, this.engine, this.engine.getCurrentTime());
              this.timeline.render();
            }
          }
        } else {
          // Show warning or auto-select an element
          this.showTooltip('Select an element first to apply a preset');
        }
      });
    });

    // Export controls
    document.getElementById('export-video-btn')!.addEventListener('click', async () => {
      await this.exportVideo();
    });

    document.getElementById('export-frames-btn')!.addEventListener('click', async () => {
      await this.exportFrames();
    });

    document.getElementById('export-gif-btn')!.addEventListener('click', async () => {
      await this.exportGif();
    });

    // Canvas click for element selection
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width / window.devicePixelRatio;
      const scaleY = this.canvas.height / rect.height / window.devicePixelRatio;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      
      const elements = this.engine.getElements();
      const clickedElement = elements.find(element => {
        const state = this.getElementState(element);
        const bounds = this.getElementBounds(element, state);
        return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
      });
      
      if (clickedElement) {
        this.timeline.selectElement(clickedElement.id);
      } else {
        this.timeline.selectElement(null);
      }
    });

    // Listen for element selection from timeline
    window.addEventListener('elementSelected', ((e: CustomEvent) => {
      const elementId = e.detail.elementId;
      if (elementId) {
        const element = this.engine.getElement(elementId);
        this.propertyPanel.selectElement(element || null);
        
        // Show properties panel if it's hidden and an element is selected
        if (this.propertiesPanelElement.classList.contains('hidden')) {
          this.propertiesPanelElement.classList.remove('hidden');
        }
      } else {
        this.propertyPanel.selectElement(null);
      }
    }) as EventListener);
  }

  private setupTimeDisplay() {
    const timeDisplay = document.getElementById('time-display')!;
    
    this.engine.setOnTimeUpdate((time) => {
      const duration = this.engine.getDuration();
      timeDisplay.textContent = `${this.formatTime(time)} / ${this.formatTime(duration)}`;
    });
  }

  private formatTime(milliseconds: number): string {
    const totalSeconds = milliseconds / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const centiseconds = Math.floor((totalSeconds % 1) * 100);
    
    if (minutes > 0) {
      return `${minutes}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
    }
    return `${seconds}.${centiseconds.toString().padStart(2, '0')}`;
  }

  private async exportVideo() {
    const button = document.getElementById('export-video-btn') as HTMLButtonElement;
    const format = (document.getElementById('export-format') as HTMLSelectElement).value as 'webm' | 'mp4';
    const quality = parseFloat((document.getElementById('export-quality') as HTMLInputElement).value);
    
    button.disabled = true;
    button.textContent = 'Exporting...';
    
    try {
      await this.videoExporter.export(format, quality);
      button.textContent = 'Export Complete!';
      setTimeout(() => {
        button.textContent = 'Export Video';
        button.disabled = false;
      }, 2000);
    } catch (error) {
      console.error('Export failed:', error);
      button.textContent = 'Export Failed';
      setTimeout(() => {
        button.textContent = 'Export Video';
        button.disabled = false;
      }, 2000);
    }
  }

  private async exportFrames() {
    const button = document.getElementById('export-frames-btn') as HTMLButtonElement;
    button.disabled = true;
    button.textContent = 'Exporting...';
    
    try {
      await this.videoExporter.exportFrames();
      button.textContent = 'Export Complete!';
      setTimeout(() => {
        button.textContent = 'Export Frames (PNG)';
        button.disabled = false;
      }, 2000);
    } catch (error) {
      console.error('Export failed:', error);
      button.textContent = 'Export Failed';
      setTimeout(() => {
        button.textContent = 'Export Frames (PNG)';
        button.disabled = false;
      }, 2000);
    }
  }

  private async exportGif() {
    const button = document.getElementById('export-gif-btn') as HTMLButtonElement;
    button.disabled = true;
    button.textContent = 'Exporting...';
    
    try {
      await this.videoExporter.exportGif();
      button.textContent = 'Export Complete!';
      setTimeout(() => {
        button.textContent = 'Export GIF';
        button.disabled = false;
      }, 2000);
    } catch (error) {
      console.error('Export failed:', error);
      button.textContent = 'Export Failed';
      setTimeout(() => {
        button.textContent = 'Export GIF';
        button.disabled = false;
      }, 2000);
    }
  }

  private addTextElement() {
    const id = `text-${++this.elementCounter}`;
    const element: TextElement = {
      id,
      type: 'text',
      text: 'New Text',
      fontFamily: 'Arial',
      fontSize: 48,
      fontWeight: 'normal',
      color: '#ffffff',
      letterSpacing: 0,
      lineHeight: 1.2,
      properties: new Map(),
      startTime: this.engine.getCurrentTime(),
      duration: 3000,
      layer: this.elementCounter
    };
    
    element.properties.set('x', { name: 'x', keyframes: [{ time: 0, value: 960 }] });
    element.properties.set('y', { name: 'y', keyframes: [{ time: 0, value: 540 }] });
    element.properties.set('opacity', { name: 'opacity', keyframes: [{ time: 0, value: 1 }] });
    element.properties.set('scale', { name: 'scale', keyframes: [{ time: 0, value: 1 }] });
    element.properties.set('rotation', { name: 'rotation', keyframes: [{ time: 0, value: 0 }] });
    
    this.engine.addElement(element);
    this.timeline.selectElement(id);
  }

  private addShapeElement() {
    const id = `shape-${++this.elementCounter}`;
    const element: ShapeElement = {
      id,
      type: 'shape',
      shapeType: 'rect',
      fill: '#ffffff',
      stroke: 'transparent',
      strokeWidth: 0,
      properties: new Map(),
      startTime: this.engine.getCurrentTime(),
      duration: 3000,
      layer: this.elementCounter
    };
    
    element.properties.set('x', { name: 'x', keyframes: [{ time: 0, value: 960 }] });
    element.properties.set('y', { name: 'y', keyframes: [{ time: 0, value: 540 }] });
    element.properties.set('opacity', { name: 'opacity', keyframes: [{ time: 0, value: 1 }] });
    element.properties.set('scale', { name: 'scale', keyframes: [{ time: 0, value: 1 }] });
    element.properties.set('rotation', { name: 'rotation', keyframes: [{ time: 0, value: 0 }] });
    element.properties.set('size', { name: 'size', keyframes: [{ time: 0, value: 100 }] });
    
    this.engine.addElement(element);
    this.timeline.selectElement(id);
  }

  private getElementState(element: any): any {
    const time = this.engine.getCurrentTime() - element.startTime;
    const state: any = {};
    
    element.properties.forEach((prop: any, key: string) => {
      state[key] = this.interpolateValue(prop.keyframes, time);
    });
    
    return state;
  }

  private interpolateValue(keyframes: any[], time: number): any {
    if (keyframes.length === 0) return 0;
    if (keyframes.length === 1) return keyframes[0].value;
    
    if (time <= keyframes[0].time) return keyframes[0].value;
    if (time >= keyframes[keyframes.length - 1].time) return keyframes[keyframes.length - 1].value;
    
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (time >= keyframes[i].time && time <= keyframes[i + 1].time) {
        const t = (time - keyframes[i].time) / (keyframes[i + 1].time - keyframes[i].time);
        return keyframes[i].value + (keyframes[i + 1].value - keyframes[i].value) * t;
      }
    }
    
    return keyframes[keyframes.length - 1].value;
  }

  private getElementBounds(element: any, state: any): { left: number, right: number, top: number, bottom: number } {
    const x = state.x || 0;
    const y = state.y || 0;
    const scale = state.scale || 1;
    
    if (element.type === 'text') {
      const width = 200 * scale;
      const height = 60 * scale;
      return {
        left: x - width / 2,
        right: x + width / 2,
        top: y - height / 2,
        bottom: y + height / 2
      };
    } else if (element.type === 'shape') {
      const size = (state.size || 100) * scale;
      return {
        left: x - size / 2,
        right: x + size / 2,
        top: y - size / 2,
        bottom: y + size / 2
      };
    }
    
    return { left: 0, right: 0, top: 0, bottom: 0 };
  }

  private showTooltip(message: string) {
    this.helpTooltip.textContent = message;
    this.helpTooltip.classList.remove('hidden');
    setTimeout(() => {
      this.helpTooltip.classList.add('hidden');
    }, 2000);
  }

  private addDemoElements() {
    const demoText: TextElement = {
      id: 'demo-text',
      type: 'text',
      text: 'Motion Graphics',
      fontFamily: 'Arial',
      fontSize: 72,
      fontWeight: 'bold',
      color: '#ffffff',
      letterSpacing: 0,
      lineHeight: 1.2,
      properties: new Map(),
      startTime: 0,
      duration: 5000,
      layer: 1
    };
    
    demoText.properties.set('x', { name: 'x', keyframes: [{ time: 0, value: 960 }] });
    demoText.properties.set('y', { name: 'y', keyframes: [{ time: 0, value: 540 }] });
    
    this.engine.addElement(demoText);
    
    const preset = this.presetManager.getPreset('elastic-pop');
    if (preset) {
      this.presetManager.applyPreset(preset, demoText, this.engine, 0);
    }
    
    this.timeline.render();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MotionGraphicsApp();
});