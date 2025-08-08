# Star Wars X-wing Fighter Game

A web-based side-scrolling space shooter game built with HTML5 Canvas and JavaScript. Take control of an X-wing fighter in an epic battle against TIE fighters in this Star Wars-inspired arcade experience.

![Game Screenshot](assets/images/game-screenshot.png)

## 🎮 Game Overview

Experience the thrill of piloting an X-wing fighter through waves of enemy TIE fighters. Master the controls, survive increasingly difficult levels, and achieve the highest score in this authentic Star Wars-themed space combat game.

### Key Features
- **Authentic Star Wars Experience**: Pixelated X-wing and TIE fighter sprites with classic Star Wars quotes
- **Progressive Difficulty**: 10 levels of increasing challenge with faster enemies and spawn rates
- **Enhanced Combat System**: Laser combat with particle explosion effects and shield strength system
- **Bidirectional Enemies**: TIE fighters attack from both directions as difficulty increases
- **Sound System**: Optional sound effects with generated audio fallbacks
- **High Score Tracking**: Persistent high scores saved locally
- **Responsive Design**: Adapts to different screen sizes

## 🚀 Quick Start

### Option 1: Simple Launch
1. **Download/Clone** this repository
2. **Open** `index.html` in any modern web browser
3. **Choose** sound preferences on the start screen
4. **Play!** Use arrow keys to move, spacebar to shoot

### Option 2: Local Server (Recommended)
If you encounter issues with asset loading, use a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

## 🕹️ How to Play

### Controls
- **Arrow Keys (↑↓←→)**: Move X-wing in all directions
- **Spacebar**: Fire green laser bolts
- **Start Screen**: Choose sound preferences before playing

### Objectives
1. **Destroy TIE Fighters**: Shoot incoming enemy ships for 100 points each
2. **Avoid Enemy Fire**: TIE fighters shoot red lasers - avoid them!
3. **Survive Ship Collisions**: Direct collisions cause shield damage
4. **Advance Through Levels**: Complete levels by destroying 10 TIE fighters each
5. **Beat Your High Score**: Persistent high score tracking across sessions

### Game Mechanics

#### Shield Strength System
- **Start**: 100% shield strength
- **Damage**: -25% per hit (laser or collision)
- **Death**: Game over at 0% shields
- **Regeneration**: Shields replenish at level completion
  - **Levels 1-5**: +50% restoration
  - **Levels 6-10**: +25% restoration

#### Progressive Difficulty (10 Levels)
- **Every Level**: TIE fighters spawn 200ms faster
- **Speed Increases**: TIE fighter speed increases at levels 3, 5, 7, and 9
- **Pursuing Enemies**: Missed TIE fighters turn around and attack from behind
- **Level Cap**: Difficulty plateaus at level 10

#### Scoring System
- **TIE Fighter Destroyed**: 100 points
- **Level Completion**: Shield regeneration bonus
- **High Score**: Automatically saved and persists between sessions

## 📁 Project Structure

```
Star Wars X-wing Fighter Game/
├── index.html              # Main game HTML file
├── game.js                 # Core game logic and classes
├── style.css              # Game styling and UI
├── README.md              # This documentation
├── explosions.md          # Explosion system specifications
├── quotes.md              # Star Wars quotes collection
└── assets/
    ├── images/
    │   ├── ChatGPT Image Aug 9, 2025, 07_28_51 AM.png  # X-wing sprite
    │   └── tie_fighter_sprite.svg                       # TIE fighter sprite
    └── audio/              # Optional audio files
        ├── xwing-laser.wav     # X-wing laser sound (optional)
        ├── tie-laser.wav       # TIE fighter laser sound (optional)
        ├── explosion.wav       # Explosion sound (optional)
        └── hit.wav            # Shield hit sound (optional)
```

## 🔊 Audio System

The game features a flexible audio system that works with or without sound files:

### Sound Options
- **With Sound Effects**: Full audio experience with laser and explosion sounds
- **Without Sound**: Completely silent gameplay for any environment

### Audio Implementation
- **Real Audio Files**: Place `.wav` files in `assets/audio/` for authentic sounds
- **Generated Fallbacks**: Uses Web Audio API to create sound effects if files are missing
- **Browser Compatibility**: Handles browser audio restrictions gracefully

### Adding Custom Audio Files
To add your own Star Wars sound effects:
1. Place audio files in `assets/audio/` folder
2. Name them: `xwing-laser.wav`, `tie-laser.wav`, `explosion.wav`, `hit.wav`
3. Game will automatically use them instead of generated sounds

## 🎨 Customization

### Difficulty Tuning
Edit `game.js` to adjust difficulty parameters:

```javascript
// Spawn timing (milliseconds between enemies)
this.baseSpawnInterval = 3000;  // Starting interval
this.spawnInterval -= 200;      // Reduction per level

// Speed multipliers
this.baseTieSpeed = 1.5;        // Base TIE fighter speed
speedMultiplier += 0.3;         // Speed increase per boost level

// Shield system
this.shieldStrength -= 25;      // Damage per hit
replenishAmount = 50;           // Shield restoration amount
```

### Visual Customization
- **Colors**: Modify CSS custom properties in `style.css`
- **Sprites**: Replace image files in `assets/images/`
- **Explosions**: Adjust particle system in `Explosion` class
- **UI Elements**: Customize styling in `style.css`

### Quotes and Messages
- **Modify**: Edit `quotes.md` to change Star Wars quotes
- **Update**: Adjust quote arrays in `game.js` constructor

## 🔧 Technical Details

### Browser Compatibility
- **Modern Browsers**: Chrome 60+, Firefox 55+, Safari 11+, Edge 16+
- **Required Features**: HTML5 Canvas, ES6 JavaScript, CSS3
- **Optional**: Web Audio API for sound effects

### Performance
- **Target**: 60 FPS gameplay on modern devices
- **Optimization**: Efficient particle systems and collision detection
- **Memory**: Automatic cleanup of off-screen objects
- **Responsive**: Canvas scaling for different screen sizes

### Architecture
- **Game Loop**: 60 FPS render loop with separate update/render phases
- **Entity System**: Modular classes for Player, Enemy, Laser, Explosion
- **State Management**: Clean game state handling and persistence
- **Event System**: Keyboard input handling with proper cleanup

## 🐛 Troubleshooting

### Common Issues

**Game Won't Load**
- Ensure all files are in the correct directory structure
- Use a local server if loading from `file://` protocol
- Check browser console for error messages

**No Sound Effects**
- Choose "Start with Sound Effects" on the start screen
- Check if browser has blocked audio (look for speaker icon in address bar)
- Click on the game canvas to enable audio context

**Poor Performance**
- Close other browser tabs to free up resources
- Try disabling sound effects for better performance
- Ensure hardware acceleration is enabled in browser settings

**Controls Not Working**
- Click on the game canvas to ensure it has focus
- Check that JavaScript is enabled in your browser
- Try refreshing the page if controls become unresponsive

### Debug Mode
Open browser Developer Tools (F12) to see:
- Console logs for game events
- Performance metrics
- Error messages and stack traces

## 🎯 Game Tips

### Beginner Strategy
- **Stay Mobile**: Keep moving to avoid enemy lasers
- **Positioning**: Use the full screen space, don't stay in one corner
- **Timing**: Learn TIE fighter spawn patterns to anticipate attacks
- **Patience**: Early levels are forgiving - focus on accuracy over speed

### Advanced Tactics
- **Pursuing Enemies**: Clear right-side enemies quickly to prevent pursuers
- **Shield Management**: Use level completion bonuses strategically
- **Score Optimization**: Focus on consistent hits rather than risky maneuvers
- **Late Game**: At higher levels, prioritize survival over aggressive scoring

### High Score Tips
- **Early Accuracy**: Build score foundation in easier levels
- **Defensive Play**: Preserve shields for late-game scoring opportunities
- **Risk Management**: Know when to retreat vs. engage
- **Consistency**: Steady play beats risky high-reward attempts

## 📜 Credits

### Development
- **Game Engine**: Built with HTML5 Canvas and JavaScript
- **Sprites**: Custom X-wing and TIE fighter pixel art
- **Audio**: Web Audio API with procedural sound generation
- **Quotes**: Authentic Star Wars dialogue integration

### Inspiration
- **Star Wars**: Lucas Arts space combat games
- **Classic Arcade**: Side-scrolling shooter gameplay
- **Modern Web**: Responsive HTML5 game development

## 📄 License

This project is for educational and entertainment purposes. Star Wars is a trademark of Lucasfilm Ltd. This fan-made game is not affiliated with or endorsed by Lucasfilm Ltd.

---

**May the Force be with you, pilot!** 🌟

*Ready to take on the Empire? Launch your browser and start your mission!*