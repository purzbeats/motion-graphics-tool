# Motion Graphics Tool ✨

A powerful, professional-grade keyframe-based motion graphics tool for creating animated text, shapes, and logos with high-quality video export capabilities.

## 🚀 Features

- **⚡ Advanced Animation Engine**: Silky-smooth 60fps interpolation between keyframes with 30+ easing functions
- **📝 Text Animation**: Complete typography control with font, size, color, spacing, line height, and advanced effects
- **🎨 Shape Animation**: Animate rectangles, circles, and triangles with customizable fill, stroke, and transform properties
- **🎯 Preset System**: 10+ professional animation presets including:
  - Fade In/Out with smooth opacity curves
  - Multi-directional slide animations
  - Dynamic typewriter effect
  - Elastic bounce animations
  - Organic wave motion
  - Glitch effects with distortion
  - Elastic pop with overshoot
  - And more professional-grade presets!

### 🎬 Professional Timeline
- **Visual Timeline Editor**: Sleek, modern timeline with smooth playhead movement
- **Drag & Drop Keyframes**: Intuitive keyframe manipulation with visual feedback
- **Enhanced Visual Polish**: Glass-morphism effects, gradient backgrounds, and smooth animations
- **Multi-track Support**: Layered animation tracks with expand/collapse functionality
- **Precision Controls**: Frame-accurate scrubbing and snap-to-grid functionality

### 🎛️ Advanced UI/UX
- **Real-time Property Panel**: Instant preview with professional slider controls
- **Responsive Playhead**: Hardware-accelerated smooth movement that follows animation frames
- **Interactive Feedback**: Visual hover states, drag feedback, and micro-interactions
- **Professional Color Coding**: Blue for text elements, orange for shapes, red for selection states

### 📤 Export Capabilities
- **High-Quality Video Export**: WebM/MP4 videos at crisp 1080p resolution
- **Frame Sequence Export**: Individual frames as PNG/JPEG for compositing workflows
- **Animated GIF Export**: Optimized GIFs for web and social media

## Getting Started

1. Install dependencies:
```bash
cd motion-graphics-tool
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the local development URL (typically http://localhost:5173)

## Usage

### Adding Elements

- Click "Add Text" to add a new text element
- Click "Add Shape" to add a new shape element
- Elements appear at the current playhead position

### Animating Elements

1. Select an element by clicking on it in the canvas
2. Move the playhead to the desired time
3. Adjust properties in the property panel
4. Click "Add Keyframe at Current Time" to create a keyframe
5. Move to another time and repeat to create animations

### Using Presets

1. Select an element
2. Choose a preset from the dropdown
3. The preset animation will be applied starting at the current time

### 🎮 Timeline Controls

- **Play/Pause/Stop**: Responsive playback controls with smooth state transitions
- **Enhanced Scrubbing**: Smooth playhead movement with frame-accurate positioning
- **Interactive Timeline**: Click to add keyframes, drag to adjust timing with visual feedback
- **Zoom Controls**: Zoom in/out and fit-to-timeline for precise editing
- **Layer Management**: Expand/collapse element properties for detailed keyframe editing

### 📤 Professional Export

- **Video Export**: Render high-quality WebM/MP4 videos at 1080p resolution
- **Frame Export**: Export PNG sequences for professional video editing workflows  
- **GIF Export**: Create optimized animated GIFs for web deployment
- **Quality Controls**: Adjustable compression settings for optimal file sizes

## ⌨️ Keyboard Shortcuts

- **Space**: Play/Pause animation
- **Left/Right Arrow**: Frame-by-frame stepping (1/60th second precision)
- **Delete/Backspace**: Remove selected elements or keyframes
- **Tab**: Toggle properties panel visibility

## 🔧 Technical Details

- **Frontend**: Built with TypeScript and Vite for lightning-fast development
- **Rendering**: Canvas API with hardware acceleration for smooth 60fps animations
- **Export**: MediaRecorder API for high-quality video generation
- **Animation Engine**: Custom-built keyframe interpolation system with cubic-bezier easing
- **Architecture**: Modular design with separation of concerns for easy extensibility
- **Performance**: Optimized with transform-based animations and efficient render loops
- **Visual Effects**: Glass-morphism, gradient backgrounds, and smooth micro-interactions

## 🛠️ Extending the Tool

### Adding New Presets

Edit `src/presets/PresetManager.ts` to add new animation presets with custom keyframe sequences.

### Adding New Element Types

1. Define the new element interface in `src/types/index.ts`
2. Add rendering logic in `src/core/AnimationEngine.ts`
3. Create UI controls in `src/ui/PropertyPanel.ts`
4. Update timeline styling in `src/styles/main.css`

### Custom Easing Functions

Add new easing functions in `src/core/Easing.ts` for unique animation curves.

### Performance Optimizations

- Use `transform` instead of layout properties for animations
- Implement object pooling for frequent DOM updates
- Add worker threads for heavy computations

## 🌐 Browser Compatibility

- **Chrome/Edge**: Full support with hardware acceleration
- **Firefox**: Full support with excellent performance
- **Safari**: Core features supported, limited video export capabilities

## 🎯 Recent Enhancements

- ✅ **Smooth Playhead Movement**: Hardware-accelerated playhead that follows animation frames
- ✅ **Enhanced Visual Polish**: Glass-morphism effects, gradients, and smooth transitions
- ✅ **Interactive Feedback**: Visual drag states and micro-interactions
- ✅ **Performance Optimizations**: 60fps animations with efficient render loops
- ✅ **Multi-callback Support**: Fixed timeline synchronization issues

## License

MIT