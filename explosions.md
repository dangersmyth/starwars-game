# Explosions System PRD - Star Wars X-wing Game

## Overview
Implement a satisfying particle-based explosion system for the Star Wars scrolling shooter game. Explosions should occur when any ship (TIE Fighter or X-wing) is destroyed, providing visual feedback and enhancing the gameplay experience.

## Requirements

### Visual Design
- **Unified explosion effect**: Same explosion animation for both TIE Fighters and X-wings
- **Star Wars aesthetic**: Bright, dramatic explosions that feel cinematic
- **Performance optimized**: Smooth animation that doesn't impact game framerate
- **Visibility**: Clear against black space background with white starfield

### Explosion Triggers
1. **TIE Fighter destruction**: When hit by X-wing laser
2. **X-wing destruction**: When hit by TIE Fighter laser or collision
3. **Ship-to-ship collision**: When X-wing and TIE Fighter collide

### Animation Specifications

#### Particle System Design
- **Particle count**: 10-12 particles per explosion
- **Duration**: 30-45 frames (0.5-0.75 seconds at 60fps)
- **Colors**: Start bright white/yellow, transition through orange to red, fade to transparent
- **Movement**: Particles spread outward from impact point with random velocities
- **Size variation**: Mix of particle sizes (2-6 pixels) for visual interest

#### Visual Progression
1. **Frame 1-5**: Bright white flash at impact point
2. **Frame 6-15**: Particles expand outward, yellow/orange colors
3. **Frame 16-30**: Particles continue expanding, fade to red
4. **Frame 31-45**: Final fade to transparent, particles disappear

## Technical Implementation

### Explosion Class Structure
```javascript
class Explosion {
  constructor(x, y, size = 1.0) {
    this.x = x;              // Center X position
    this.y = y;              // Center Y position
    this.particles = [];     // Array of particle objects
    this.lifetime = 40;      // Total animation frames
    this.maxLifetime = 40;   // For fade calculations
    this.size = size;        // Scale multiplier (1.0 = normal)
  }
}
```

### Particle Properties
Each particle should have:
- **Position**: x, y coordinates
- **Velocity**: vx, vy movement per frame
- **Life**: Remaining lifetime in frames
- **Size**: Particle radius in pixels
- **Color phase**: For color transition calculations

### Integration Points

#### Game State Management
- **Explosions array**: `game.explosions = []`
- **Add explosion**: `game.explosions.push(new Explosion(x, y))`
- **Update explosions**: Call `explosion.update()` each frame
- **Render explosions**: Call `explosion.draw(ctx)` each frame
- **Cleanup**: Remove explosions when `lifetime <= 0`

#### Collision Detection Integration
```javascript
// When laser hits ship
if (collision_detected) {
  game.explosions.push(new Explosion(ship.x, ship.y));
  // Remove destroyed ship
  // Update score
  // Play sound effect (if implemented)
}
```

### Performance Considerations

#### Optimization Requirements
- **Maximum active explosions**: Limit to 8-10 simultaneous explosions
- **Object pooling**: Reuse explosion objects instead of creating new ones
- **Efficient rendering**: Use `ctx.save()` and `ctx.restore()` sparingly
- **Memory management**: Clean up finished explosions immediately

#### Frame Rate Targets
- **60 FPS maintenance**: Explosions should not cause frame drops
- **Smooth animation**: Consistent particle movement and fading
- **No stuttering**: Especially during multiple simultaneous explosions

## Implementation Steps

### Phase 1: Basic Explosion Class
1. Create `Explosion` class with constructor
2. Implement particle generation with random velocities
3. Add basic `update()` method for particle movement
4. Create simple `draw()` method with solid colors

### Phase 2: Visual Enhancement
1. Implement color transition system (white → yellow → orange → red)
2. Add opacity fading over particle lifetime
3. Implement size variation for particles
4. Add initial bright flash effect

### Phase 3: Game Integration
1. Add explosions array to game state
2. Integrate with collision detection system
3. Implement explosion lifecycle management
4. Add cleanup for finished explosions

### Phase 4: Polish & Optimization
1. Implement object pooling for performance
2. Add size scaling for different explosion types
3. Fine-tune particle count and timing
4. Optimize rendering performance

## Code Structure

### File Organization
- **explosions.js**: Explosion class and particle system logic
- **game.js**: Integration with main game loop
- **collision.js**: Trigger explosions on ship destruction

### Key Methods
```javascript
// Explosion class methods
explosion.update()        // Update particle positions and lifetime
explosion.draw(ctx)       // Render particles to canvas
explosion.isFinished()    // Check if explosion animation is complete

// Game integration methods
game.addExplosion(x, y)   // Create new explosion at position
game.updateExplosions()   // Update all active explosions
game.renderExplosions()   // Draw all active explosions
```

## Success Criteria
- [ ] Explosions appear immediately when ships are destroyed
- [ ] Animation runs smoothly for full duration
- [ ] Multiple explosions can occur simultaneously without performance issues
- [ ] Visual effect enhances gameplay satisfaction
- [ ] No memory leaks or performance degradation over time
- [ ] Explosions are clearly visible against game background

## Future Enhancements (Optional)
- **Sound effects**: Explosion audio synchronized with visual
- **Screen shake**: Brief camera shake on large explosions
- **Debris particles**: Small ship fragments that fall away
- **Shockwave effect**: Expanding ring around explosion center
- **Different explosion sizes**: Larger explosions for bigger ships