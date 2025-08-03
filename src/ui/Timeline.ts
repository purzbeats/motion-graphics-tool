import { AnimationElement } from '../types';
import { AnimationEngine } from '../core/AnimationEngine';

interface TimelineElement {
  element: AnimationElement;
  expanded: boolean;
}

export class Timeline {
  private container: HTMLElement;
  private tracksContainer: HTMLElement;
  private layerLabels: HTMLElement;
  private ruler: HTMLElement;
  private playhead: HTMLElement;
  private timelineBody: HTMLElement;
  private engine: AnimationEngine;
  private scale: number = 0.1; // pixels per millisecond
  private scrollOffset: number = 0;
  private selectedElement: string | null = null;
  private selectedKeyframe: { elementId: string; property: string; time: number } | null = null;
  private elements: Map<string, TimelineElement> = new Map();
  
  // Drag state
  private isDragging: boolean = false;
  private dragType: 'keyframe' | 'clip' | 'playhead' | null = null;
  private dragData: any = null;
  private dragStartX: number = 0;
  private dragStartTime: number = 0;

  constructor(container: HTMLElement, engine: AnimationEngine) {
    this.container = container;
    this.engine = engine;
    this.tracksContainer = container.querySelector('#timeline-tracks')!;
    this.layerLabels = container.querySelector('.layer-labels')!;
    this.ruler = container.querySelector('#timeline-ruler')!;
    this.playhead = container.querySelector('#timeline-playhead')!;
    this.timelineBody = container.querySelector('.timeline-body')!;
    
    this.setupEventListeners();
    this.setupZoomControls();
    this.render();
  }

  private setupEventListeners() {
    // Mouse events for timeline interaction
    this.timelineBody.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.layerLabels.addEventListener('mousedown', this.handleLabelMouseDown.bind(this));
    document.addEventListener('mousemove', this.handleMouseMove.bind(this));
    document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    
    // Ruler click for seeking
    this.ruler.addEventListener('mousedown', this.handleRulerMouseDown.bind(this));
    
    // Scroll handling
    this.timelineBody.addEventListener('scroll', this.handleScroll.bind(this));
    
    // Engine events
    this.engine.setOnElementUpdate(() => this.updateElements());
    this.engine.setOnTimeUpdate((time) => this.updatePlayhead(time));
    
    // Keyboard shortcuts
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  private setupZoomControls() {
    const zoomIn = document.getElementById('zoom-in-btn')!;
    const zoomOut = document.getElementById('zoom-out-btn')!;
    const fitTimeline = document.getElementById('fit-timeline-btn')!;

    zoomIn.addEventListener('click', () => {
      this.setScale(this.scale * 1.5);
    });

    zoomOut.addEventListener('click', () => {
      this.setScale(this.scale / 1.5);
    });

    fitTimeline.addEventListener('click', () => {
      const containerWidth = this.timelineBody.clientWidth - 20;
      const duration = this.engine.getDuration();
      this.setScale(containerWidth / duration);
    });
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.target && (e.target as HTMLElement).tagName === 'INPUT') return;
    
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (this.selectedKeyframe) {
        this.deleteSelectedKeyframe();
      } else if (this.selectedElement) {
        this.deleteSelectedElement();
      }
    }
  }

  private handleRulerMouseDown(e: MouseEvent) {
    e.preventDefault();
    this.dragType = 'playhead';
    this.isDragging = true;
    this.seekFromMousePosition(e);
  }

  private handleMouseDown(e: MouseEvent) {
    e.preventDefault();
    const target = e.target as HTMLElement;
    
    if (target.classList.contains('keyframe')) {
      this.startKeyframeDrag(target, e);
    } else if (target.classList.contains('element-clip')) {
      this.startClipDrag(target, e);
    } else if (target.classList.contains('timeline-track-content')) {
      this.handleTrackClick(target, e);
    }
  }

  private startKeyframeDrag(target: HTMLElement, e: MouseEvent) {
    this.dragType = 'keyframe';
    this.isDragging = true;
    this.dragStartX = e.clientX;
    
    const elementId = target.dataset.elementId!;
    const property = target.dataset.property!;
    const time = parseFloat(target.dataset.time!);
    
    this.dragData = { elementId, property, time };
    this.selectedKeyframe = { elementId, property, time };
    this.dragStartTime = time;
    
    // Add dragging visual feedback
    target.style.filter = 'brightness(1.3) saturate(1.2)';
    target.style.transform = 'translate(-50%, -50%) scale(1.6)';
    target.style.zIndex = '100';
    
    document.body.style.cursor = 'ew-resize';
  }

  private startClipDrag(target: HTMLElement, e: MouseEvent) {
    this.dragType = 'clip';
    this.isDragging = true;
    this.dragStartX = e.clientX;
    
    const elementId = target.dataset.elementId!;
    const element = this.engine.getElement(elementId);
    if (element) {
      this.dragData = { elementId, startTime: element.startTime };
      this.dragStartTime = element.startTime;
      this.selectElement(elementId);
    }
    
    // Add dragging visual feedback
    target.style.filter = 'brightness(1.1) contrast(1.1)';
    target.style.transform = 'translateY(-4px) scale(1.05)';
    target.style.zIndex = '50';
    
    document.body.style.cursor = 'move';
  }

  private handleTrackClick(target: HTMLElement, e: MouseEvent) {
    const elementId = target.dataset.elementId;
    const property = target.dataset.property;
    
    if (elementId && property) {
      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left + this.timelineBody.scrollLeft;
      const absoluteTime = x / this.scale;
      
      const element = this.engine.getElement(elementId);
      if (element) {
        const relativeTime = absoluteTime - element.startTime;
        if (relativeTime >= 0 && relativeTime <= element.duration) {
          const value = this.getDefaultValue(property);
          this.engine.setKeyframe(elementId, property, relativeTime, value);
          this.selectedKeyframe = { elementId, property, time: relativeTime };
          this.render();
        }
      }
    }
  }

  private handleMouseMove(e: MouseEvent) {
    if (!this.isDragging) return;
    
    if (this.dragType === 'playhead') {
      this.seekFromMousePosition(e);
    } else if (this.dragType === 'keyframe' && this.dragData) {
      this.updateKeyframeDrag(e);
    } else if (this.dragType === 'clip' && this.dragData) {
      this.updateClipDrag(e);
    }
  }

  private seekFromMousePosition(e: MouseEvent) {
    const rect = this.ruler.getBoundingClientRect();
    const x = e.clientX - rect.left + this.timelineBody.scrollLeft;
    const time = Math.max(0, Math.min(x / this.scale, this.engine.getDuration()));
    this.engine.seek(time);
  }

  private updateKeyframeDrag(e: MouseEvent) {
    const deltaX = e.clientX - this.dragStartX;
    const deltaTime = deltaX / this.scale;
    const newTime = Math.max(0, this.dragStartTime + deltaTime);
    
    const element = this.engine.getElement(this.dragData.elementId);
    if (!element) return;
    
    // Clamp to element duration
    const clampedTime = Math.max(0, Math.min(newTime, element.duration));
    
    // Remove old keyframe and add new one
    const property = element.properties.get(this.dragData.property);
    if (property) {
      const keyframe = property.keyframes.find(k => k.time === this.dragData.time);
      if (keyframe) {
        this.engine.removeKeyframe(this.dragData.elementId, this.dragData.property, this.dragData.time);
        this.engine.setKeyframe(this.dragData.elementId, this.dragData.property, clampedTime, keyframe.value, keyframe.easing);
        
        this.dragData.time = clampedTime;
        this.selectedKeyframe = { ...this.dragData };
        this.renderKeyframes();
      }
    }
  }

  private updateClipDrag(e: MouseEvent) {
    const deltaX = e.clientX - this.dragStartX;
    const deltaTime = deltaX / this.scale;
    const newStartTime = Math.max(0, this.dragStartTime + deltaTime);
    
    this.engine.updateElement(this.dragData.elementId, { startTime: newStartTime });
    this.renderClips();
  }

  private handleMouseUp() {
    if (this.isDragging) {
      this.isDragging = false;
      
      // Reset visual feedback
      const draggedElements = this.container.querySelectorAll('[style*="filter"], [style*="z-index"]');
      draggedElements.forEach(el => {
        const element = el as HTMLElement;
        element.style.filter = '';
        element.style.zIndex = '';
        // Reset transform for keyframes and clips separately
        if (element.classList.contains('keyframe')) {
          element.style.transform = 'translate(-50%, -50%)';
        } else if (element.classList.contains('element-clip')) {
          element.style.transform = '';
        }
      });
      
      this.dragType = null;
      this.dragData = null;
      document.body.style.cursor = '';
      this.render(); // Full re-render to ensure consistency
    }
  }

  private handleScroll() {
    this.scrollOffset = this.timelineBody.scrollLeft;
    this.updatePlayhead(this.engine.getCurrentTime());
  }

  private handleLabelMouseDown(e: MouseEvent) {
    const target = e.target as HTMLElement;
    
    if (target.classList.contains('expand-toggle')) {
      const elementId = target.dataset.elementId!;
      this.toggleElementExpansion(elementId);
    } else if (target.dataset.elementId) {
      this.selectElement(target.dataset.elementId);
    }
  }

  private toggleElementExpansion(elementId: string) {
    const timelineElement = this.elements.get(elementId);
    if (timelineElement) {
      timelineElement.expanded = !timelineElement.expanded;
      this.render();
    }
  }

  private selectElement(elementId: string | null) {
    this.selectedElement = elementId;
    this.selectedKeyframe = null;
    this.render();
    
    // Dispatch event for property panel
    const event = new CustomEvent('elementSelected', { detail: { elementId } });
    window.dispatchEvent(event);
  }

  private updateElements() {
    // Update internal element tracking
    const engineElements = this.engine.getElements();
    
    // Add new elements
    engineElements.forEach(element => {
      if (!this.elements.has(element.id)) {
        this.elements.set(element.id, { element, expanded: false });
      } else {
        // Update existing element reference
        const timelineElement = this.elements.get(element.id)!;
        timelineElement.element = element;
      }
    });
    
    // Remove deleted elements
    const engineElementIds = new Set(engineElements.map(e => e.id));
    for (const [id] of this.elements) {
      if (!engineElementIds.has(id)) {
        this.elements.delete(id);
        if (this.selectedElement === id) {
          this.selectedElement = null;
        }
      }
    }
    
    this.render();
  }

  private updatePlayhead(time: number) {
    const position = time * this.scale - this.scrollOffset;
    
    // Use transform for better performance than changing left property
    this.playhead.style.transform = `translateX(${position}px)`;
    this.playhead.style.left = '0px';
    this.playhead.style.display = position < -10 || position > this.timelineBody.clientWidth + 10 ? 'none' : 'block';
  }

  private render() {
    this.renderRuler();
    this.renderTracks();
    this.renderLayerLabels();
    // Playhead position is updated via engine time callbacks, not here
  }

  private renderRuler() {
    const duration = this.engine.getDuration();
    const width = Math.max(duration * this.scale, this.timelineBody.clientWidth);
    this.ruler.style.width = `${width}px`;
    
    this.ruler.innerHTML = '';
    
    // Calculate grid intervals based on zoom
    let majorInterval = 1000; // 1 second
    let minorInterval = 200; // 0.2 seconds
    
    if (this.scale < 0.02) {
      majorInterval = 10000; // 10 seconds
      minorInterval = 2000; // 2 seconds
    } else if (this.scale < 0.05) {
      majorInterval = 5000; // 5 seconds
      minorInterval = 1000; // 1 second
    } else if (this.scale > 0.2) {
      majorInterval = 500; // 0.5 seconds
      minorInterval = 100; // 0.1 seconds
    } else if (this.scale > 0.5) {
      majorInterval = 100; // 0.1 seconds
      minorInterval = 20; // 0.02 seconds
    }
    
    // Render time markers
    for (let time = 0; time <= duration; time += minorInterval) {
      const mark = document.createElement('div');
      mark.className = 'ruler-mark';
      mark.style.left = `${time * this.scale}px`;
      
      const isMajor = time % majorInterval === 0;
      if (isMajor) {
        mark.classList.add('major');
        mark.style.height = '20px';
        mark.style.borderLeftColor = '#666';
        
        const label = document.createElement('div');
        label.className = 'ruler-mark-label';
        label.textContent = this.formatTime(time);
        mark.appendChild(label);
      } else {
        mark.style.height = '10px';
        mark.style.borderLeftColor = '#444';
        mark.style.top = '10px';
      }
      
      this.ruler.appendChild(mark);
    }
  }

  private renderLayerLabels() {
    this.layerLabels.innerHTML = '';
    
    const sortedElements = Array.from(this.elements.values())
      .sort((a, b) => a.element.layer - b.element.layer);
    
    sortedElements.forEach(({ element, expanded }) => {
      // Element header
      const header = document.createElement('div');
      header.className = `timeline-track-header element-header ${this.selectedElement === element.id ? 'selected' : ''}`;
      header.style.height = '32px';
      header.dataset.elementId = element.id;
      
      const toggle = document.createElement('span');
      toggle.className = 'expand-toggle';
      toggle.dataset.elementId = element.id;
      toggle.textContent = expanded ? '▼' : '▶';
      toggle.style.marginRight = '6px';
      toggle.style.cursor = 'pointer';
      toggle.style.userSelect = 'none';
      
      const icon = document.createElement('span');
      icon.textContent = element.type === 'text' ? '📝' : '⬜';
      icon.style.marginRight = '6px';
      
      const label = document.createElement('span');
      label.textContent = element.id;
      label.style.fontSize = '11px';
      
      header.appendChild(toggle);
      header.appendChild(icon);
      header.appendChild(label);
      this.layerLabels.appendChild(header);
      
      // Property lanes (if expanded)
      if (expanded) {
        const properties = this.getAnimatableProperties(element.type);
        properties.forEach(property => {
          const propHeader = document.createElement('div');
          propHeader.className = 'timeline-track-header property-header';
          propHeader.style.height = '24px';
          propHeader.style.paddingLeft = '24px';
          propHeader.style.fontSize = '10px';
          propHeader.style.color = '#999';
          propHeader.textContent = property;
          this.layerLabels.appendChild(propHeader);
        });
      }
    });
  }

  private renderTracks() {
    this.tracksContainer.innerHTML = '';
    
    const sortedElements = Array.from(this.elements.values())
      .sort((a, b) => a.element.layer - b.element.layer);
    
    sortedElements.forEach(({ element, expanded }) => {
      // Main element track
      const elementTrack = document.createElement('div');
      elementTrack.className = 'timeline-track element-track';
      elementTrack.style.height = '32px';
      
      this.renderElementClip(elementTrack, element);
      this.tracksContainer.appendChild(elementTrack);
      
      // Property tracks (if expanded)
      if (expanded) {
        const properties = this.getAnimatableProperties(element.type);
        properties.forEach(property => {
          const propTrack = document.createElement('div');
          propTrack.className = 'timeline-track property-track';
          propTrack.style.height = '24px';
          
          this.renderPropertyTrack(propTrack, element, property);
          this.tracksContainer.appendChild(propTrack);
        });
      }
    });
  }

  private renderElementClip(container: HTMLElement, element: AnimationElement) {
    const clip = document.createElement('div');
    clip.className = `element-clip ${element.type} ${this.selectedElement === element.id ? 'selected' : ''}`;
    clip.dataset.elementId = element.id;
    clip.style.left = `${element.startTime * this.scale}px`;
    clip.style.width = `${element.duration * this.scale}px`;
    clip.style.minWidth = '20px';
    
    const label = document.createElement('span');
    label.textContent = element.id;
    label.style.pointerEvents = 'none';
    clip.appendChild(label);
    
    container.appendChild(clip);
  }

  private renderPropertyTrack(container: HTMLElement, element: AnimationElement, propertyName: string) {
    container.classList.add('timeline-track-content');
    container.dataset.elementId = element.id;
    container.dataset.property = propertyName;
    
    // Render keyframes for this property
    const property = element.properties.get(propertyName);
    if (property) {
      property.keyframes.forEach(keyframe => {
        const keyframeElement = document.createElement('div');
        keyframeElement.className = 'keyframe';
        keyframeElement.dataset.elementId = element.id;
        keyframeElement.dataset.property = propertyName;
        keyframeElement.dataset.time = keyframe.time.toString();
        
        // Position relative to element start + keyframe time
        const absoluteTime = element.startTime + keyframe.time;
        keyframeElement.style.left = `${absoluteTime * this.scale}px`;
        
        // Selection state
        if (this.selectedKeyframe && 
            this.selectedKeyframe.elementId === element.id &&
            this.selectedKeyframe.property === propertyName &&
            Math.abs(this.selectedKeyframe.time - keyframe.time) < 1) {
          keyframeElement.classList.add('selected');
        }
        
        keyframeElement.title = `${propertyName}: ${keyframe.value}`;
        container.appendChild(keyframeElement);
      });
    }
  }

  private renderKeyframes() {
    // Quick update of keyframe positions without full re-render
    const keyframes = this.tracksContainer.querySelectorAll('.keyframe');
    keyframes.forEach(kf => {
      const elementId = (kf as HTMLElement).dataset.elementId!;
      const property = (kf as HTMLElement).dataset.property!;
      const time = parseFloat((kf as HTMLElement).dataset.time!);
      
      const element = this.engine.getElement(elementId);
      if (element) {
        const absoluteTime = element.startTime + time;
        (kf as HTMLElement).style.left = `${absoluteTime * this.scale}px`;
      }
    });
  }

  private renderClips() {
    // Quick update of clip positions without full re-render
    const clips = this.tracksContainer.querySelectorAll('.element-clip');
    clips.forEach(clip => {
      const elementId = (clip as HTMLElement).dataset.elementId!;
      const element = this.engine.getElement(elementId);
      if (element) {
        (clip as HTMLElement).style.left = `${element.startTime * this.scale}px`;
        (clip as HTMLElement).style.width = `${element.duration * this.scale}px`;
      }
    });
  }

  private getAnimatableProperties(type: string): string[] {
    const commonProperties = ['x', 'y', 'scale', 'rotation', 'opacity'];
    
    if (type === 'text') {
      return [...commonProperties, 'fontSize', 'color', 'letterSpacing'];
    } else if (type === 'shape') {
      return [...commonProperties, 'size', 'fill', 'stroke'];
    }
    
    return commonProperties;
  }

  private getDefaultValue(property: string): any {
    const defaults: { [key: string]: any } = {
      x: 960, y: 540, rotation: 0, scale: 1, opacity: 1,
      fontSize: 48, color: '#ffffff', size: 100, letterSpacing: 0
    };
    return defaults[property] || 0;
  }

  private formatTime(milliseconds: number): string {
    const totalSeconds = milliseconds / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const frames = Math.floor((totalSeconds % 1) * 30); // 30fps display
    
    if (minutes > 0) {
      return `${minutes}:${seconds.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
    }
    return `${seconds}:${frames.toString().padStart(2, '0')}`;
  }

  private deleteSelectedKeyframe() {
    if (this.selectedKeyframe) {
      this.engine.removeKeyframe(
        this.selectedKeyframe.elementId,
        this.selectedKeyframe.property,
        this.selectedKeyframe.time
      );
      this.selectedKeyframe = null;
      this.render();
    }
  }

  private deleteSelectedElement() {
    if (this.selectedElement) {
      this.engine.removeElement(this.selectedElement);
      this.elements.delete(this.selectedElement);
      this.selectedElement = null;
      this.render();
    }
  }

  public setScale(scale: number) {
    this.scale = Math.max(0.01, Math.min(5, scale));
    this.render();
  }

  public getSelectedElement(): string | null {
    return this.selectedElement;
  }
}