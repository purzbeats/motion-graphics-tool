import { AnimationElement, TextElement, ShapeElement } from '../types';
import { AnimationEngine } from '../core/AnimationEngine';
import { Easing } from '../core/Easing';

export class PropertyPanel {
  private container: HTMLElement;
  private engine: AnimationEngine;
  private selectedElement: AnimationElement | null = null;
  private currentTime: number = 0;

  constructor(container: HTMLElement, engine: AnimationEngine) {
    this.container = container;
    this.engine = engine;
    
    this.engine.setOnTimeUpdate((time) => {
      this.currentTime = time;
      if (this.selectedElement) {
        this.updatePropertyValues();
      }
    });
  }

  selectElement(element: AnimationElement | null) {
    this.selectedElement = element;
    this.render();
  }

  private render() {
    const content = this.container.querySelector('#properties-content')!;
    
    if (!this.selectedElement) {
      content.innerHTML = '<p class="placeholder">Select an element to edit properties</p>';
      return;
    }

    content.innerHTML = '';
    
    const elementInfo = document.createElement('div');
    elementInfo.className = 'property-group';
    elementInfo.innerHTML = `
      <h4>${this.selectedElement.type.charAt(0).toUpperCase() + this.selectedElement.type.slice(1)} Element</h4>
      <label class="property-label">ID</label>
      <input type="text" class="property-input" value="${this.selectedElement.id}" readonly>
    `;
    content.appendChild(elementInfo);

    if (this.selectedElement.type === 'text') {
      this.renderTextProperties(content, this.selectedElement as TextElement);
    } else if (this.selectedElement.type === 'shape') {
      this.renderShapeProperties(content, this.selectedElement as ShapeElement);
    }

    this.renderTransformProperties(content);
    this.renderAnimationControls(content);
  }

  private renderTextProperties(container: HTMLElement, element: TextElement) {
    const group = document.createElement('div');
    group.className = 'property-group';
    group.innerHTML = `
      <h4>Text Properties</h4>
      <label class="property-label">Text</label>
      <input type="text" class="property-input" id="prop-text" value="${element.text}">
      
      <label class="property-label">Font Family</label>
      <select class="property-input" id="prop-fontFamily">
        <option value="Arial">Arial</option>
        <option value="Helvetica">Helvetica</option>
        <option value="Georgia">Georgia</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Courier New">Courier New</option>
        <option value="Verdana">Verdana</option>
        <option value="Impact">Impact</option>
      </select>
      
      <label class="property-label">Font Size</label>
      <input type="number" class="property-input" id="prop-fontSize" value="${element.fontSize}" data-property="fontSize">
      
      <label class="property-label">Font Weight</label>
      <select class="property-input" id="prop-fontWeight">
        <option value="normal">Normal</option>
        <option value="bold">Bold</option>
        <option value="lighter">Lighter</option>
      </select>
      
      <label class="property-label">Color</label>
      <input type="color" class="property-input" id="prop-color" value="${element.color}" data-property="color">
      
      <label class="property-label">Letter Spacing</label>
      <input type="number" class="property-input" id="prop-letterSpacing" value="${element.letterSpacing}" data-property="letterSpacing" step="0.1">
    `;
    
    container.appendChild(group);
    
    group.querySelector('#prop-text')!.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      this.engine.updateElement(element.id, { text: target.value });
    });
    
    group.querySelector('#prop-fontFamily')!.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      this.engine.updateElement(element.id, { fontFamily: target.value });
    });
    
    this.setupPropertyInput(group, element.id);
  }

  private renderShapeProperties(container: HTMLElement, element: ShapeElement) {
    const group = document.createElement('div');
    group.className = 'property-group';
    group.innerHTML = `
      <h4>Shape Properties</h4>
      <label class="property-label">Shape Type</label>
      <select class="property-input" id="prop-shapeType">
        <option value="rect">Rectangle</option>
        <option value="circle">Circle</option>
        <option value="triangle">Triangle</option>
      </select>
      
      <label class="property-label">Size</label>
      <input type="number" class="property-input" id="prop-size" value="100" data-property="size">
      
      <label class="property-label">Fill Color</label>
      <input type="color" class="property-input" id="prop-fill" value="${element.fill}" data-property="fill">
      
      <label class="property-label">Stroke Color</label>
      <input type="color" class="property-input" id="prop-stroke" value="${element.stroke}" data-property="stroke">
      
      <label class="property-label">Stroke Width</label>
      <input type="number" class="property-input" id="prop-strokeWidth" value="${element.strokeWidth}" data-property="strokeWidth" step="0.5">
    `;
    
    container.appendChild(group);
    
    group.querySelector('#prop-shapeType')!.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      this.engine.updateElement(element.id, { shapeType: target.value as any });
    });
    
    this.setupPropertyInput(group, element.id);
  }

  private renderTransformProperties(container: HTMLElement) {
    const group = document.createElement('div');
    group.className = 'property-group';
    group.innerHTML = `
      <h4>Transform</h4>
      <label class="property-label">X Position</label>
      <input type="number" class="property-input" id="prop-x" value="960" data-property="x">
      
      <label class="property-label">Y Position</label>
      <input type="number" class="property-input" id="prop-y" value="540" data-property="y">
      
      <label class="property-label">Rotation</label>
      <input type="number" class="property-input" id="prop-rotation" value="0" data-property="rotation" step="1">
      
      <label class="property-label">Scale</label>
      <input type="number" class="property-input" id="prop-scale" value="1" data-property="scale" step="0.1" min="0">
      
      <label class="property-label">Opacity</label>
      <input type="range" class="property-input" id="prop-opacity" value="1" data-property="opacity" min="0" max="1" step="0.01">
    `;
    
    container.appendChild(group);
    this.setupPropertyInput(group, this.selectedElement!.id);
  }

  private renderAnimationControls(container: HTMLElement) {
    const group = document.createElement('div');
    group.className = 'property-group';
    group.innerHTML = `
      <h4>Animation</h4>
      <label class="property-label">Easing</label>
      <select class="property-input" id="easing-selector">
        ${Easing.getAvailableEasings().map(easing => 
          `<option value="${easing}">${easing}</option>`
        ).join('')}
      </select>
      
      <button class="tool-btn" id="add-keyframe-btn" style="width: 100%; margin-top: 10px;">
        Add Keyframe at Current Time
      </button>
    `;
    
    container.appendChild(group);
    
    const addKeyframeBtn = group.querySelector('#add-keyframe-btn')!;
    addKeyframeBtn.addEventListener('click', () => {
      const inputs = container.querySelectorAll('[data-property]');
      const easing = (group.querySelector('#easing-selector') as HTMLSelectElement).value;
      
      inputs.forEach(input => {
        const prop = (input as HTMLElement).dataset.property!;
        const value = (input as HTMLInputElement).value;
        
        this.engine.setKeyframe(
          this.selectedElement!.id,
          prop,
          this.currentTime,
          isNaN(parseFloat(value)) ? value : parseFloat(value),
          easing
        );
      });
    });
  }

  private setupPropertyInput(container: HTMLElement, elementId: string) {
    const inputs = container.querySelectorAll('[data-property]');
    
    inputs.forEach(input => {
      const prop = (input as HTMLElement).dataset.property!;
      
      input.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        const value = target.type === 'number' || target.type === 'range' 
          ? parseFloat(target.value) 
          : target.value;
        
        this.engine.setKeyframe(elementId, prop, this.currentTime, value);
      });
    });
    
    this.updatePropertyValues();
  }

  private updatePropertyValues() {
    if (!this.selectedElement) return;
    
    const element = this.engine.getElement(this.selectedElement.id);
    if (!element) return;
    
    element.properties.forEach((property, key) => {
      const input = this.container.querySelector(`[data-property="${key}"]`) as HTMLInputElement;
      if (!input) return;
      
      const value = this.interpolateValue(property.keyframes, this.currentTime - element.startTime);
      if (value !== null) {
        input.value = value.toString();
      }
    });
  }

  private interpolateValue(keyframes: any[], time: number): any {
    if (keyframes.length === 0) return null;
    if (keyframes.length === 1) return keyframes[0].value;
    
    if (time <= keyframes[0].time) return keyframes[0].value;
    if (time >= keyframes[keyframes.length - 1].time) return keyframes[keyframes.length - 1].value;
    
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (time >= keyframes[i].time && time <= keyframes[i + 1].time) {
        const t = (time - keyframes[i].time) / (keyframes[i + 1].time - keyframes[i].time);
        const easedT = Easing.apply(keyframes[i].easing || 'linear', t);
        
        if (typeof keyframes[i].value === 'number') {
          return keyframes[i].value + (keyframes[i + 1].value - keyframes[i].value) * easedT;
        }
        
        return easedT >= 0.5 ? keyframes[i + 1].value : keyframes[i].value;
      }
    }
    
    return keyframes[keyframes.length - 1].value;
  }
}