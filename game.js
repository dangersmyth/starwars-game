class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.player = new Player(50, this.height / 2);
        this.background = new Background();
        this.enemies = [];
        this.explosions = [];
        this.playerLasers = [];
        this.enemyLasers = [];
        
        this.keys = {};
        this.gameRunning = true;
        this.score = 0;
        this.shieldStrength = 100;
        this.highScore = this.loadHighScore();
        
        this.level = 1;
        this.tieFightersDestroyed = 0;
        this.baseSpawnInterval = 3000; // Base 3 seconds between spawns
        this.baseTieSpeed = 1.5; // Base TIE fighter speed
        this.lastSpawnTime = 0;
        this.spawnInterval = this.baseSpawnInterval;
        this.currentTieSpeed = this.baseTieSpeed;
        
        // Initialize quotes system
        this.quotes = {
            gameStart: "Lock S-foils in attack position.",
            levels1to5: [
                "Stay on target",
                "I'm going in.",
                "Cut across the axis and try to draw their fire.",
                "Keep tight formation.",
                "Watch it! You've got one on your tail."
            ],
            levels6to10: [
                "Great shot, kid! That was one in a million!",
                "Use the Force, Luke",
                "There's too many of them",
                "That's for Jedha!",
                "I'm hit, but not bad."
            ]
        };
        
        // Initialize game settings
        this.soundEnabled = true;
        this.gameStarted = false;
        this.sounds = null;
        
        this.bindEvents();
        this.showStartScreen();
        this.gameLoop();
    }
    
    bindEvents() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    update() {
        if (!this.gameRunning || !this.gameStarted) return;
        
        this.background.update();
        this.player.update(this.keys, this.height, this.width);
        
        this.spawnEnemies();
        this.updateEnemies();
        this.updateLasers();
        this.updateExplosions();
        this.checkCollisions();
        
        this.updateUI();
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Always render background
        this.background.render(this.ctx);
        
        // Only render game elements when game has started
        if (this.gameStarted) {
            if (this.gameRunning) {
                this.player.render(this.ctx);
            }
            
            this.enemies.forEach(enemy => enemy.render(this.ctx));
            this.playerLasers.forEach(laser => laser.render(this.ctx));
            this.enemyLasers.forEach(laser => laser.render(this.ctx));
            this.explosions.forEach(explosion => explosion.render(this.ctx));
        }
    }
    
    spawnEnemies() {
        const currentTime = Date.now();
        if (currentTime - this.lastSpawnTime > this.spawnInterval) {
            const randomY = Math.random() * (this.height - 60);
            
            // Determine spawn side - Level 4+: 1 in 3 from left, 2 in 3 from right
            let spawnFromLeft = false;
            let spawnDirection = 'rightToLeft';
            let spawnX = this.width;
            
            if (this.level >= 4 && Math.random() < 0.333) { // 1 in 3 chance
                spawnFromLeft = true;
                spawnDirection = 'leftToRight';
                spawnX = -50; // Start off-screen to the left
            }
            
            // Level 3+: 20% chance for tracking TIE fighter
            if (this.level >= 3 && Math.random() < 0.2) {
                this.enemies.push(new TrackingEnemy(spawnX, randomY, spawnDirection, this.currentTieSpeed || this.baseTieSpeed, this.player));
            } else {
                // Regular TIE fighter spawn logic
                // Starting at level 2, some TIE fighters can come in at angles
                let angle = 0; // Default horizontal movement
                if (this.level >= 2) {
                    // 60% chance for horizontal, 40% chance for angled movement
                    if (Math.random() < 0.4) {
                        // Random angle between -30 and +30 degrees (converted to radians)
                        angle = (Math.random() - 0.5) * Math.PI / 3; // -30° to +30°
                    }
                }
                
                this.enemies.push(new Enemy(spawnX, randomY, spawnDirection, this.currentTieSpeed || this.baseTieSpeed, angle));
            }
            
            this.lastSpawnTime = currentTime;
        }
    }
    
    updateEnemies() {
        this.enemies.forEach((enemy, index) => {
            enemy.update();
            
            // Handle regular enemies reaching screen edges
            if (enemy.constructor.name === 'Enemy') {
                // Right-to-left enemies reaching left edge
                if (enemy.direction === 'rightToLeft' && enemy.x < -enemy.width) {
                    // Turn around and pursue from behind with potential angle
                    enemy.direction = 'leftToRight';
                    enemy.x = -enemy.width; // Keep at left edge
                    
                    // Give returning enemies a potential angle too (level 2+)
                    let returnAngle = 0;
                    if (this.level >= 2 && Math.random() < 0.3) { // 30% chance for angled return
                        returnAngle = (Math.random() - 0.5) * Math.PI / 4; // -22.5° to +22.5°
                    }
                    
                    // Recalculate velocity for left-to-right movement
                    const returnSpeed = 1; // Slightly slower when pursuing
                    enemy.vx = Math.cos(returnAngle) * returnSpeed;
                    enemy.vy = Math.sin(returnAngle) * returnSpeed;
                    enemy.speed = returnSpeed;
                    enemy.angle = returnAngle;
                }
                // Left-to-right enemies reaching right edge
                else if (enemy.direction === 'leftToRight' && enemy.x > this.width) {
                    // Turn around and pursue from behind with potential angle
                    enemy.direction = 'rightToLeft';
                    enemy.x = this.width; // Keep at right edge
                    
                    // Give returning enemies a potential angle too (level 2+)
                    let returnAngle = 0;
                    if (this.level >= 2 && Math.random() < 0.3) { // 30% chance for angled return
                        returnAngle = (Math.random() - 0.5) * Math.PI / 4; // -22.5° to +22.5°
                    }
                    
                    // Recalculate velocity for right-to-left movement
                    const returnSpeed = 1; // Slightly slower when pursuing
                    enemy.vx = -Math.cos(returnAngle) * returnSpeed;
                    enemy.vy = Math.sin(returnAngle) * returnSpeed;
                    enemy.speed = returnSpeed;
                    enemy.angle = returnAngle;
                }
            }
            // Handle tracking enemies reaching screen edges
            else if (enemy.constructor.name === 'TrackingEnemy') {
                // Right-to-left tracking enemies reaching left edge
                if (enemy.direction === 'rightToLeft' && enemy.x < -enemy.width) {
                    // Turn around and pursue from behind, but keep tracking behavior
                    enemy.direction = 'leftToRight';
                    enemy.x = -enemy.width; // Keep at left edge
                    enemy.vx = enemy.speed; // Update velocity for left-to-right
                }
                // Left-to-right tracking enemies reaching right edge
                else if (enemy.direction === 'leftToRight' && enemy.x > this.width) {
                    // Turn around and pursue from behind, but keep tracking behavior
                    enemy.direction = 'rightToLeft';
                    enemy.x = this.width; // Keep at right edge
                    enemy.vx = -enemy.speed; // Update velocity for right-to-left
                }
            }
            
            // Remove enemies that go completely off screen (any edge) after turning
            if (enemy.x < -enemy.width * 2 || enemy.x > this.width + enemy.width * 2 || 
                enemy.y > this.height + enemy.height || enemy.y < -enemy.height) {
                this.enemies.splice(index, 1);
            }
        });
    }
    
    updateLasers() {
        // Handle spacebar for player shooting
        if (this.keys['Space'] && this.gameRunning) {
            this.player.shoot(this.playerLasers, this);
        }
        
        // Update player lasers
        this.playerLasers.forEach((laser, index) => {
            laser.update();
            if (laser.x > this.width) {
                this.playerLasers.splice(index, 1);
            }
        });
        
        // Update enemy lasers
        this.enemyLasers.forEach((laser, index) => {
            laser.update();
            if (laser.x < 0) {
                this.enemyLasers.splice(index, 1);
            }
        });
        
        // Make enemies shoot occasionally
        this.enemies.forEach(enemy => {
            if (Math.random() < 0.005) { // Low chance per frame
                enemy.shoot(this.enemyLasers, this.player, this);
            }
        });
    }
    
    updateExplosions() {
        this.explosions.forEach((explosion, index) => {
            explosion.update();
            if (explosion.isFinished()) {
                this.explosions.splice(index, 1);
            }
        });
    }
    
    checkCollisions() {
        // Player lasers vs enemies
        this.playerLasers.forEach((laser, laserIndex) => {
            this.enemies.forEach((enemy, enemyIndex) => {
                if (this.isColliding(laser, enemy)) {
                    // Create explosion
                    this.explosions.push(new Explosion(enemy.x + enemy.width/2, enemy.y + enemy.height/2));
                    
                    // Play explosion sound
                    this.playSound('explosion');
                    
                    // Remove laser and enemy
                    this.playerLasers.splice(laserIndex, 1);
                    this.enemies.splice(enemyIndex, 1);
                    
                    // Increase score and track destroyed TIE fighters
                    this.score += 100;
                    this.tieFightersDestroyed++;
                    
                    // Update high score if current score exceeds it
                    if (this.score > this.highScore) {
                        this.highScore = this.score;
                        this.saveHighScore();
                    }
                    
                    this.updateDifficulty();
                }
            });
        });
        
        // Enemy lasers vs player
        this.enemyLasers.forEach((laser, laserIndex) => {
            if (this.isColliding(laser, this.player)) {
                // Create explosion at hit point
                this.explosions.push(new Explosion(this.player.x + this.player.width/2, this.player.y + this.player.height/2));
                
                // Play hit sound
                this.playSound('hit');
                
                // Remove laser
                this.enemyLasers.splice(laserIndex, 1);
                
                // Lose life
                this.loseLife();
            }
        });
        
        // Direct collision between ships (still causes life loss)
        this.enemies.forEach((enemy, index) => {
            if (this.isColliding(this.player, enemy)) {
                // Create explosions at both collision points
                this.explosions.push(new Explosion(this.player.x + this.player.width/2, this.player.y + this.player.height/2));
                this.explosions.push(new Explosion(enemy.x + enemy.width/2, enemy.y + enemy.height/2));
                
                // Play explosion sounds (double explosion for ship collision)
                this.playSound('explosion');
                setTimeout(() => this.playSound('explosion'), 100);
                
                // Remove the collided enemy
                this.enemies.splice(index, 1);
                
                // Lose life
                this.loseLife();
            }
        });
    }
    
    loseLife() {
        this.shieldStrength -= 25;
        if (this.shieldStrength <= 0) {
            this.shieldStrength = 0;
            this.gameOver();
        }
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    gameOver() {
        this.gameRunning = false;
        this.updateHighScore();
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').classList.remove('hidden');
    }
    
    updateDifficulty() {
        const newLevel = Math.min(10, Math.floor(this.tieFightersDestroyed / 10) + 1);
        
        if (newLevel > this.level) {
            this.showLevelCompleted(this.level);
            this.level = newLevel;
            this.calculateDifficultySettings();
            this.replenishShields();
        }
    }
    
    showStartScreen() {
        // Show the start screen with sound options
        document.getElementById('startScreen').classList.remove('hidden');
    }
    
    startGame(withSound) {
        this.soundEnabled = withSound;
        this.gameStarted = true;
        
        // Initialize sound system if enabled
        if (this.soundEnabled) {
            this.sounds = this.initializeSounds();
        }
        
        // Hide start screen and show start quote
        document.getElementById('startScreen').classList.add('hidden');
        this.showStartQuote();
    }
    
    showStartQuote() {
        // Show start quote briefly when game starts
        document.getElementById('quoteText').textContent = `"${this.quotes.gameStart}"`;
        document.getElementById('quoteDisplay').classList.remove('hidden');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            document.getElementById('quoteDisplay').classList.add('hidden');
        }, 3000);
    }
    
    getRandomQuote(level) {
        if (level <= 5) {
            const randomIndex = Math.floor(Math.random() * this.quotes.levels1to5.length);
            return this.quotes.levels1to5[randomIndex];
        } else {
            const randomIndex = Math.floor(Math.random() * this.quotes.levels6to10.length);
            return this.quotes.levels6to10[randomIndex];
        }
    }
    
    showLevelCompleted(completedLevel) {
        // Pause the game briefly
        this.gameRunning = false;
        
        // Show level completion message with quote
        document.getElementById('levelMessage').textContent = `Level ${completedLevel} Completed!`;
        document.getElementById('levelQuote').textContent = `"${this.getRandomQuote(completedLevel)}"`;
        document.getElementById('levelComplete').classList.remove('hidden');
        
        // Auto-hide after 4 seconds and resume game (extra time to read quote)
        setTimeout(() => {
            document.getElementById('levelComplete').classList.add('hidden');
            this.gameRunning = true;
        }, 4000);
    }
    
    replenishShields() {
        let replenishAmount;
        
        if (this.level <= 5) {
            replenishAmount = 50; // 50% for levels 1-5
        } else {
            replenishAmount = 25; // 25% for levels 6-10
        }
        
        this.shieldStrength = Math.min(100, this.shieldStrength + replenishAmount);
    }
    
    calculateDifficultySettings() {
        // Increase spawn frequency each level (decrease interval)
        if (this.level <= 10) {
            this.spawnInterval = this.baseSpawnInterval - (this.level - 1) * 200; // 200ms faster each level
            this.spawnInterval = Math.max(800, this.spawnInterval); // Don't go below 800ms
        }
        
        // Speed increases at levels 3, 5, 7, 9
        const speedLevels = [3, 5, 7, 9];
        let speedMultiplier = 1;
        
        for (let speedLevel of speedLevels) {
            if (this.level >= speedLevel) {
                speedMultiplier += 0.3; // 30% speed increase per speed level
            }
        }
        
        this.currentTieSpeed = this.baseTieSpeed * speedMultiplier;
    }
    
    loadHighScore() {
        const saved = localStorage.getItem('xwingFighterHighScore');
        return saved ? parseInt(saved) : 0;
    }
    
    saveHighScore() {
        localStorage.setItem('xwingFighterHighScore', this.highScore.toString());
    }
    
    updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
    }
    
    initializeSounds() {
        // Try to load actual audio files first, fallback to generated sounds
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        return {
            audioContext: audioContext,
            // Placeholder for actual sound files - replace with real audio files
            xwingLaser: this.createAudioElement('assets/audio/xwing-laser.wav'),
            tieLaser: this.createAudioElement('assets/audio/tie-laser.wav'),
            explosion: this.createAudioElement('assets/audio/explosion.wav'),
            hit: this.createAudioElement('assets/audio/hit.wav'),
            
            // Fallback to generated sounds if files don't exist
            generateTone: (frequency, duration, volume = 0.1) => {
                try {
                    if (audioContext.state === 'suspended') {
                        audioContext.resume();
                    }
                    
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    oscillator.frequency.value = frequency;
                    oscillator.type = 'square';
                    
                    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
                    
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + duration);
                } catch (error) {
                    // Sound disabled or not supported
                    console.log('Sound generation failed:', error);
                }
            }
        };
    }
    
    createAudioElement(src) {
        const audio = new Audio();
        audio.src = src;
        audio.volume = 0.3;
        audio.preload = 'auto';
        
        // Return object with play method that falls back to generated sound
        return {
            play: () => {
                try {
                    audio.currentTime = 0;
                    audio.play().catch(() => {
                        // Fallback to generated sounds based on audio type
                        if (src.includes('laser')) {
                            if (src.includes('xwing')) {
                                this.sounds.generateTone(800, 0.1, 0.1); // Higher pitch for X-wing
                            } else {
                                this.sounds.generateTone(400, 0.15, 0.1); // Lower pitch for TIE fighter
                            }
                        } else if (src.includes('explosion')) {
                            // Multiple rapid tones for explosion effect
                            this.sounds.generateTone(150, 0.1, 0.1);
                            setTimeout(() => this.sounds.generateTone(100, 0.15, 0.1), 50);
                            setTimeout(() => this.sounds.generateTone(80, 0.2, 0.05), 100);
                        } else if (src.includes('hit')) {
                            this.sounds.generateTone(200, 0.1, 0.08);
                        }
                    });
                } catch (error) {
                    // Silent fallback if all audio fails
                }
            }
        };
    }
    
    playSound(soundType) {
        if (this.soundEnabled && this.sounds && this.sounds[soundType]) {
            this.sounds[soundType].play();
        }
    }
    
    updateUI() {
        document.getElementById('livesCount').textContent = this.shieldStrength + '%';
        document.getElementById('scoreCount').textContent = this.score;
        document.getElementById('levelCount').textContent = this.level;
        document.getElementById('highScoreCount').textContent = this.highScore;
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    restart() {
        this.shieldStrength = 100;
        this.score = 0;
        this.level = 1;
        this.tieFightersDestroyed = 0;
        this.spawnInterval = this.baseSpawnInterval;
        this.currentTieSpeed = this.baseTieSpeed;
        this.gameRunning = true;
        this.gameStarted = true; // Keep game started on restart
        this.enemies = [];
        this.explosions = [];
        this.playerLasers = [];
        this.enemyLasers = [];
        this.lastSpawnTime = 0;
        this.player = new Player(50, this.height / 2);
        document.getElementById('gameOver').classList.add('hidden');
    }
}

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 40;
        this.speed = 5;
        this.lastShotTime = 0;
        this.shotCooldown = 200; // 200ms between shots
        
        this.image = new Image();
        this.image.src = 'assets/images/ChatGPT Image Aug 9, 2025, 07_28_51 AM.png';
        this.imageLoaded = false;
        
        this.image.onload = () => {
            this.imageLoaded = true;
        };
    }
    
    update(keys, canvasHeight, canvasWidth) {
        if (keys['ArrowUp'] && this.y > 0) {
            this.y -= this.speed;
        }
        if (keys['ArrowDown'] && this.y < canvasHeight - this.height) {
            this.y += this.speed;
        }
        if (keys['ArrowLeft'] && this.x > 0) {
            this.x -= this.speed;
        }
        if (keys['ArrowRight'] && this.x < canvasWidth - this.width) {
            this.x += this.speed;
        }
    }
    
    shoot(laserArray, game) {
        const currentTime = Date.now();
        if (currentTime - this.lastShotTime > this.shotCooldown) {
            laserArray.push(new Laser(
                this.x + this.width, 
                this.y + this.height/2, 
                8, 
                '#00ff00', 
                'right'
            ));
            this.lastShotTime = currentTime;
            
            // Play X-wing laser sound
            if (game && game.playSound) {
                game.playSound('xwingLaser');
            }
        }
    }
    
    render(ctx) {
        if (this.imageLoaded) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        } else {
            ctx.save();
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.restore();
        }
    }
}

class Background {
    constructor() {
        this.stars = [];
        this.scrollSpeed = 2;
        
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * 800,
                y: Math.random() * 600,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 0.5 + 0.5
            });
        }
    }
    
    update() {
        this.stars.forEach(star => {
            star.x -= this.scrollSpeed * star.speed;
            
            if (star.x < 0) {
                star.x = 800;
                star.y = Math.random() * 600;
            }
        });
    }
    
    render(ctx) {
        ctx.fillStyle = '#ffffff';
        this.stars.forEach(star => {
            ctx.fillRect(star.x, star.y, star.size, star.size);
        });
    }
}

class Enemy {
    constructor(x, y, direction, speed = 1.5, angle = 0) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 40;
        this.speed = speed;
        this.direction = direction;
        this.angle = angle; // Movement angle in radians
        
        // Calculate velocity components based on angle
        if (direction === 'rightToLeft') {
            this.vx = -Math.cos(angle) * speed; // Always negative for right-to-left
            this.vy = Math.sin(angle) * speed;  // Can be positive or negative for angle
        } else {
            this.vx = Math.cos(angle) * speed;  // Always positive for left-to-right
            this.vy = Math.sin(angle) * speed;  // Can be positive or negative for angle
        }
        
        this.image = new Image();
        this.image.src = 'assets/images/tie_fighter_sprite.svg';
        this.imageLoaded = false;
        
        this.image.onload = () => {
            this.imageLoaded = true;
        };
    }
    
    update() {
        // Use velocity components for angled movement
        this.x += this.vx;
        this.y += this.vy;
    }
    
    shoot(laserArray, target, game) {
        const laserDirection = this.direction === 'rightToLeft' ? 'left' : 'right';
        const laserSpeed = this.direction === 'rightToLeft' ? -6 : 6;
        const laserX = this.direction === 'rightToLeft' ? this.x : this.x + this.width;
        
        laserArray.push(new Laser(
            laserX,
            this.y + this.height/2,
            laserSpeed,
            '#ff0000',
            laserDirection
        ));
        
        // Play TIE fighter laser sound
        if (game && game.playSound) {
            game.playSound('tieLaser');
        }
    }
    
    render(ctx) {
        if (this.imageLoaded) {
            ctx.save();
            
            if (this.direction === 'rightToLeft') {
                // Mirror the image for right-to-left movement
                ctx.scale(-1, 1);
                ctx.drawImage(this.image, -this.x - this.width, this.y, this.width, this.height);
            } else {
                // Normal orientation for left-to-right movement
                ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            }
            
            ctx.restore();
        } else {
            // Fallback rectangle while image loads
            ctx.save();
            ctx.fillStyle = '#666666';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.restore();
        }
    }
}

class Laser {
    constructor(x, y, speed, color, direction) {
        this.x = x;
        this.y = y;
        this.width = 12;
        this.height = 3;
        this.speed = speed;
        this.color = color;
        this.direction = direction;
    }
    
    update() {
        this.x += this.speed;
    }
    
    render(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y - this.height/2, this.width, this.height);
        
        // Add glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 3;
        ctx.fillRect(this.x, this.y - this.height/2, this.width, this.height);
        
        ctx.restore();
    }
}

class Explosion {
    constructor(x, y, size = 1.0) {
        this.x = x;
        this.y = y;
        this.particles = [];
        this.lifetime = 45; // Extended duration (0.75 seconds at 60fps)
        this.maxLifetime = 45;
        this.age = 0;
        this.size = size;
        this.showFlash = true;
        
        // Create explosion particles with varied properties
        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.5; // Spread evenly with randomness
            const speed = 2 + Math.random() * 4; // Varied initial speeds
            
            this.particles.push({
                x: 0,
                y: 0,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                originalSpeed: speed,
                life: this.lifetime,
                maxLife: this.lifetime,
                size: (2 + Math.random() * 4) * size, // Size variation 2-6 pixels
                originalSize: (2 + Math.random() * 4) * size,
                phase: Math.random() * 0.2 // Slight timing offset for variety
            });
        }
    }
    
    update() {
        this.age++;
        
        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Apply physics - deceleration
            particle.vx *= 0.96;
            particle.vy *= 0.96;
            
            // Slight gravity effect
            particle.vy += 0.05;
            
            // Update life
            particle.life--;
            
            // Size changes over time
            const lifeRatio = particle.life / particle.maxLife;
            if (lifeRatio > 0.7) {
                // Expand in early phase
                particle.size = particle.originalSize * (1.2 - lifeRatio * 0.2);
            } else {
                // Shrink in later phase
                particle.size = particle.originalSize * lifeRatio * 1.4;
            }
        });
    }
    
    getParticleColor(particle) {
        const lifeRatio = particle.life / particle.maxLife;
        const adjustedRatio = Math.max(0, lifeRatio + particle.phase);
        
        // Color progression: white → yellow → orange → red → transparent
        if (adjustedRatio > 0.8) {
            // Frame 1-9: Bright white/yellow flash
            return `rgba(255, 255, 255, ${adjustedRatio})`;
        } else if (adjustedRatio > 0.6) {
            // Frame 10-18: Yellow/orange
            const t = (adjustedRatio - 0.6) / 0.2;
            return `rgba(255, ${Math.floor(255 - 50 * (1 - t))}, ${Math.floor(100 * t)}, ${adjustedRatio})`;
        } else if (adjustedRatio > 0.3) {
            // Frame 19-32: Orange to red
            const t = (adjustedRatio - 0.3) / 0.3;
            return `rgba(255, ${Math.floor(150 * t)}, ${Math.floor(50 * t)}, ${adjustedRatio})`;
        } else {
            // Frame 33-45: Red fade to transparent
            return `rgba(255, ${Math.floor(100 * adjustedRatio)}, 0, ${adjustedRatio})`;
        }
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Initial bright flash effect (first 5 frames)
        if (this.age <= 5 && this.showFlash) {
            const flashAlpha = 1 - (this.age / 5);
            const flashRadius = 15 * this.size * (1 + this.age * 0.2);
            
            // Bright white flash
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, flashRadius);
            gradient.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha * 0.8})`);
            gradient.addColorStop(0.3, `rgba(255, 255, 150, ${flashAlpha * 0.4})`);
            gradient.addColorStop(1, `rgba(255, 200, 0, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, flashRadius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Render particles
        this.particles.forEach(particle => {
            if (particle.life > 0) {
                ctx.fillStyle = this.getParticleColor(particle);
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, Math.max(0.5, particle.size), 0, Math.PI * 2);
                ctx.fill();
                
                // Add subtle glow effect for larger particles
                if (particle.size > 3) {
                    ctx.shadowColor = this.getParticleColor(particle);
                    ctx.shadowBlur = 2;
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }
            }
        });
        
        ctx.restore();
    }
    
    isFinished() {
        return this.age >= this.lifetime;
    }
}

class TrackingEnemy {
    constructor(x, y, direction, speed = 1.5, target) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 40;
        this.speed = speed;
        this.direction = direction;
        this.target = target; // Reference to the X-wing player
        this.trackingSpeed = 2; // Speed at which it tracks vertically
        this.originalDirection = direction; // Track original spawn direction
        
        // Initialize horizontal movement
        this.vx = direction === 'rightToLeft' ? -speed : speed;
        this.vy = 0; // Will be calculated based on tracking
        
        this.image = new Image();
        this.image.src = 'assets/images/tie_fighter_sprite.svg';
        this.imageLoaded = false;
        
        this.image.onload = () => {
            this.imageLoaded = true;
        };
    }
    
    update() {
        // Horizontal movement based on direction
        this.x += this.vx;
        
        // Vertical tracking - move towards X-wing's Y position
        const targetY = this.target.y + this.target.height / 2;
        const myY = this.y + this.height / 2;
        const yDifference = targetY - myY;
        
        // Calculate vertical velocity to track the X-wing
        if (Math.abs(yDifference) > 5) { // Dead zone to prevent jittery movement
            this.vy = Math.sign(yDifference) * Math.min(this.trackingSpeed, Math.abs(yDifference) * 0.1);
        } else {
            this.vy = 0; // Stop moving if close enough
        }
        
        // Apply vertical movement
        this.y += this.vy;
        
        // Keep within screen bounds
        this.y = Math.max(0, Math.min(this.y, 600 - this.height));
    }
    
    shoot(laserArray, target, game) {
        const laserDirection = this.direction === 'rightToLeft' ? 'left' : 'right';
        const laserSpeed = this.direction === 'rightToLeft' ? -6 : 6;
        const laserX = this.direction === 'rightToLeft' ? this.x : this.x + this.width;
        
        laserArray.push(new Laser(
            laserX,
            this.y + this.height/2,
            laserSpeed,
            '#ff0000',
            laserDirection
        ));
        
        // Play TIE fighter laser sound
        if (game && game.playSound) {
            game.playSound('tieLaser');
        }
    }
    
    render(ctx) {
        if (this.imageLoaded) {
            ctx.save();
            
            // Add slight visual indicator for tracking TIE fighters (red tint)
            ctx.filter = 'hue-rotate(15deg) saturate(1.2)';
            
            if (this.direction === 'rightToLeft') {
                // Mirror the image for right-to-left movement
                ctx.scale(-1, 1);
                ctx.drawImage(this.image, -this.x - this.width, this.y, this.width, this.height);
            } else {
                // Normal orientation for left-to-right movement
                ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            }
            
            ctx.restore();
        } else {
            // Fallback rectangle while image loads (with red tint for tracking)
            ctx.save();
            ctx.fillStyle = '#884444'; // Slightly red-tinted
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.restore();
        }
    }
}

let game = new Game();