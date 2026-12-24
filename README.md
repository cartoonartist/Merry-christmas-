
# A 🎄 Christmas Wish — Single-Page Cinematic Website

A mobile-first Christmas adventure built using vanilla HTML, CSS and JavaScript.

## Files

- index.html — Main page and scene structure.
- css/style.css — Responsive styling and animations.
- js/audio.js — Audio engine, volume channels, mute and debugging.
- js/game.js — Tree, snowman and delivery mini-games.
- js/app.js — Scene navigation, persistence and reward logic.
- assets/audio/ — Sound effects and music.
- assets/images/ — Special gift images.

## Starting the Website

1. Keep the folder structure intact.
2. Open index.html in Chrome.
3. Press Click to Start.
4. Allow audio playback.
5. Use the speaker button to mute or unmute.

For better browser compatibility, use a local web server.

## Audio

Audio starts after the user clicks the Start button.

Audio channels:
- Bed: 0.5
- Ambient: 0.8
- SFX: 0.85
- Hero: 1.0

Mute preference:
xmas_muted

Press Shift+D to open the audio debug panel.

## Local Storage

xmas_state:
Stores name, wish, scene and decoration state.

christmasLog:
Stores completed visitor wishes and designs.

xmas_muted:
Stores the sound preference.

## Important

This is a prototype of the Christmas adventure.

The elaborate branching chimney, living-room exploration,
lift cross-section and all delivery animations from the
original specification still require further development.

The included MP3 files are placeholder sound cues.
Replace them with licensed recordings when needed.
