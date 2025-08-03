export interface Keyframe {
  time: number;
  value: any;
  easing?: string;
}

export interface AnimationProperty {
  name: string;
  keyframes: Keyframe[];
}

export interface AnimationElement {
  id: string;
  type: 'text' | 'shape' | 'image';
  properties: Map<string, AnimationProperty>;
  startTime: number;
  duration: number;
  layer: number;
}

export interface TextElement extends AnimationElement {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  color: string;
  letterSpacing: number;
  lineHeight: number;
}

export interface ShapeElement extends AnimationElement {
  type: 'shape';
  shapeType: 'rect' | 'circle' | 'triangle';
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export interface Timeline {
  duration: number;
  fps: number;
  elements: AnimationElement[];
}

export interface AnimationPreset {
  id: string;
  name: string;
  category: 'text' | 'shape' | 'transition';
  properties: AnimationProperty[];
  duration: number;
}