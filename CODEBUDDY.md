# CODEBUDDY.md

This file contains information about the codebase to help CodeBuddy Code operate effectively in this repository.

## Project Overview

AI Snake Game - A modern implementation of the classic Snake game with AI-powered features and visual effects. This is a web-based game built with vanilla JavaScript, HTML5 Canvas, and CSS3.

## Development Commands

This is a client-side web application. To run the game:
- Open `index.html` in a modern web browser
- Or serve via a local HTTP server: `python -m http.server 8000` or `npx serve .`

No build process required - all files are vanilla HTML/CSS/JavaScript.

## Architecture

### Core Components

- **AISnakeGame Class** (`script.js`): Main game engine handling game logic, AI features, and rendering
- **ParticleSystem Class** (`script.js`): Handles visual particle effects for enhanced user experience
- **Canvas Rendering**: HTML5 Canvas-based graphics with real-time animation

### Key Features

1. **Classic Snake Gameplay**: Traditional snake mechanics with modern enhancements
2. **AI Assistant Features**:
   - Path hints showing optimal routes to food
   - Danger alerts for collision warnings  
   - Auto-play mode with AI pathfinding
3. **Visual Effects**:
   - Gradient-based snake and food rendering
   - Particle system for food collection effects
   - Glowing borders and pulsing animations
   - AI grid overlay when AI features are enabled

### Game State Management

- Snake position and movement tracking
- Food generation (regular and special food types)
- Score tracking with localStorage persistence
- AI path calculation using simplified A* algorithm

## Key Files and Directories

- `index.html`: Main game interface and controls
- `script.js`: Core game logic and AI features (600+ lines)
- `style.css`: Modern CSS styling with gradients and animations
- `CODEBUDDY.md`: This documentation file

## Development Notes

### Code Style
- ES6+ JavaScript with class-based architecture
- Canvas 2D context for all rendering
- CSS Grid and Flexbox for responsive layout
- No external dependencies - pure vanilla implementation

### AI Features Implementation
- Simplified pathfinding algorithm for route suggestions
- Collision detection for danger warnings
- Particle effects triggered by game events
- Real-time visual feedback for AI state changes

### Performance Considerations
- Game loop runs at ~6.7 FPS (150ms intervals)
- Particle system with automatic cleanup
- Limited AI path length to prevent performance issues
- Efficient collision detection using array methods