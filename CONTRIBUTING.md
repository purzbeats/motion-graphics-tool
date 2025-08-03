# Contributing to Motion Graphics Tool ✨

Thank you for your interest in contributing to the Motion Graphics Tool! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Development Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/motion-graphics-tool.git
   cd motion-graphics-tool
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser to `http://localhost:5173`

## 🎯 Development Guidelines

### Code Style
- Use TypeScript for all new code
- Follow existing naming conventions
- Add JSDoc comments for public APIs
- Use meaningful variable and function names
- Keep functions focused and small

### File Structure
```
src/
├── core/           # Animation engine and core logic
├── ui/             # UI components (Timeline, PropertyPanel, etc.)
├── types/          # TypeScript type definitions
├── presets/        # Animation presets
├── export/         # Video export functionality
└── styles/         # CSS styles
```

### Adding New Features

#### Animation Presets
Add new presets in `src/presets/PresetManager.ts`:
```typescript
presets.set('your-preset', {
  name: 'Your Preset',
  keyframes: [
    { property: 'opacity', time: 0, value: 0, easing: 'easeOut' },
    { property: 'opacity', time: 1000, value: 1, easing: 'easeOut' }
  ]
});
```

#### Element Types
1. Define interface in `src/types/index.ts`
2. Add rendering logic in `src/core/AnimationEngine.ts`
3. Create UI controls in `src/ui/PropertyPanel.ts`
4. Add styling in `src/styles/main.css`

#### Easing Functions
Add new easing functions in `src/core/Easing.ts`:
```typescript
export function customEasing(t: number): number {
  // Your easing implementation
  return t * t * t;
}
```

## 🎨 UI/UX Guidelines

### Visual Design
- Use the existing color palette and gradients
- Maintain glass-morphism effects for modern feel
- Follow the cubic-bezier easing: `cubic-bezier(0.4, 0, 0.2, 1)`
- Use transform-based animations for performance
- Implement hover states and micro-interactions

### Timeline Components
- Keyframes: Blue gradient for properties, red for selection
- Element clips: Blue for text, orange for shapes
- Playhead: Red gradient with glow effects
- Use backdrop-filter for glass effects

### Performance
- Use `transform` instead of layout properties
- Implement smooth 60fps animations
- Minimize DOM manipulations during animation
- Use hardware acceleration where possible

## 🧪 Testing

### Manual Testing
- Test on Chrome, Firefox, and Safari
- Verify smooth playhead movement
- Check drag and drop functionality
- Test video export features
- Validate keyboard shortcuts

### Performance Testing
- Monitor frame rates during animation
- Check memory usage during long animations
- Test with multiple elements and keyframes

## 📝 Pull Request Process

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes following the guidelines above

3. Test your changes thoroughly

4. Update documentation if needed

5. Create a pull request with:
   - Clear title and description
   - Screenshots/GIFs for UI changes
   - Performance impact notes
   - Breaking changes (if any)

### PR Checklist
- [ ] Code follows project style guidelines
- [ ] Changes are tested and working
- [ ] Documentation updated (if applicable)
- [ ] No console errors or warnings
- [ ] Performance is maintained or improved
- [ ] UI changes match the design system

## 🐛 Bug Reports

When reporting bugs, please include:
- Browser and version
- Steps to reproduce
- Expected vs actual behavior
- Screenshots/videos if applicable
- Console errors (if any)

## 💡 Feature Requests

For feature requests, please provide:
- Clear description of the feature
- Use case and benefits
- Mockups or examples (if UI-related)
- Implementation suggestions (optional)

## 📚 Resources

- [Animation Principles](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)
- [Canvas API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev/guide/)

## 🎯 Priority Areas

We're particularly interested in contributions for:
- New animation presets
- Performance optimizations
- Export format support
- Accessibility improvements
- Mobile/touch support
- Advanced easing functions

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing! 🚀