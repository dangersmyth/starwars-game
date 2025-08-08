# Star Wars X-wing Fighter Game - Claude Code Prompt

Please create a Star Wars-themed side-scrolling space shooter game with the following specifications:

## Game Overview
Create a web-based game using HTML5 Canvas and JavaScript where the player controls an X-wing fighter in a side-scrolling space battle against TIE fighters.

## Core Mechanics

### Player Controls
- **X-wing movement**: Arrow keys UP/DOWN to move vertically (screen scrolls left-to-right automatically)
- **Shooting**: SPACEBAR to fire laser bolts
- **Movement bounds**: X-wing stays on left side of screen, can only move up/down within screen boundaries

### Enemy Behavior - TIE Fighters
- **Spawn**: TIE fighters appear from the right side of screen
- **Movement**: Move from right to left across screen
- **Early game**: Move slowly, maintain mostly static vertical position
- **Shooting**: Fire laser bolts toward X-wing, but very infrequently at start
- **Collision**: TIE fighters are destroyed when hit by X-wing lasers

### Life System
- **Starting lives**: Player starts with 3 lives
- **Life loss**: Lose 1 life when a TIE fighter reaches the left edge and disappears
- **Pursuing enemies**: After losing a life, that TIE fighter turns around and pursues from behind for a few seconds, firing infrequently
- **Buildup mechanic**: Multiple pursuing TIE fighters accumulate if player keeps missing enemies

### Progressive Difficulty
- **Screen speed**: Gradually increase left-to-right scrolling speed as time progresses
- **Enemy frequency**: Increase TIE fighter spawn rate over time  
- **Enemy agility**: Increase TIE fighter up/down movement speed and frequency
- **Enemy fire rate**: Increase how often TIE fighters shoot
- **Game over**: When all 3 lives are lost

## Visual Requirements
- **Background**: Starfield or space background that scrolls left-to-right
- **X-wing**: Simple but recognizable X-wing fighter sprite/shape on left side
- **TIE fighters**: Recognizable TIE fighter sprites coming from right
- **Laser effects**: Colored laser bolts (red for TIE fighters, green/blue for X-wing)
- **UI**: Display current lives remaining and score
- **Game over screen**: Show final score and restart option

## Technical Specifications
- Use HTML5 Canvas for rendering
- Implement smooth 60fps gameplay
- Include collision detection between lasers and ships
- Add basic sound effects if possible (laser sounds, explosions)
- Make the game responsive to different screen sizes
- Include pause functionality (P key)

## File Structure
Create the following files:
- `index.html` - Main HTML file
- `game.js` - Main game logic and mechanics
- `style.css` - Styling and layout
- `README.md` - Instructions on how to run the game

## Additional Features (Nice to Have)
- Particle effects for explosions
- Power-ups occasionally dropped by destroyed TIE fighters
- High score system with local storage
- Different TIE fighter types with varying behavior
- Background music loop

## Launch Instructions Needed
Please provide clear instructions on:
1. How to set up and run the game locally
2. What files are created and their purpose
3. How to customize difficulty settings
4. Browser compatibility requirements

Make the game fun, challenging, and true to the Star Wars aesthetic while keeping the code clean and well-commented for easy modification.
