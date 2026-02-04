// Setup Canvas
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let center = { x: 0, y: 0 };
let gears = [];

// Colors -- Premium Metals
const palettes = {
    steel: ['#2b303b', '#4a5263', '#8a9bb8'],
    gold: ['#4a3b00', '#daa520', '#fffacd'],
    chrome: ['#1a1f26', '#3b4554', '#8fd3f4'],
    accent: '#00f3ff' // Cyan Light
};

const mouse = { x: null, y: null };
let isMouseDown = false;

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    center.x = width / 2;
    center.y = height / 2;
    canvas.width = width;
    canvas.height = height;
    init();
}

window.addEventListener('resize', resize);
window.addEventListener('mousemove', e => {
    // Parallax target (normalized -1 to 1)
    mouse.x = (e.x - center.x) / center.x;
    mouse.y = (e.y - center.y) / center.y;
});
window.addEventListener('mousedown', () => {
    isMouseDown = true;
    playHologramSound(); // Trigger sound
    speakWelcome();
});
window.addEventListener('mouseup', () => {
    isMouseDown = false;
});

// --- AUDIO (Preserved) ---
let hasWelcomed = false;
let hasThanked = false;

function getVoice() {
    const voices = window.speechSynthesis.getVoices();
    return voices.find(v =>
        v.name.includes('India') ||
        v.name.includes('Ravi') ||
        v.name.includes('Prabhat') ||
        (v.name.includes('English') && v.name.includes('IN'))
    ) || voices.find(v => v.name.includes('Male')) || voices[0];
}

// --- HOLOGRAPHIC SOUND EFFECT (Synthesized) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playHologramSound() {
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const t = audioCtx.currentTime;

    // Sci-Fi "UI Chirp"
    const oscillator = audioCtx.createOscillator();
    oscillator.type = 'sine'; // Pure tone
    oscillator.frequency.setValueAtTime(1200, t);
    oscillator.frequency.exponentialRampToValueAtTime(600, t + 0.1); // Quick drop

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1); // Fast fade

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start(t);
    oscillator.stop(t + 0.1);

    // Secondary Harmonic (for "Glassy" feel)
    const osc2 = audioCtx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2400, t);
    osc2.frequency.exponentialRampToValueAtTime(1200, t + 0.1);

    const gain2 = audioCtx.createGain();
    gain2.gain.setValueAtTime(0.05, t); // Softer
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.start(t);
    osc2.stop(t + 0.1);
}

function speak(text) {
    // Play hologram sound on any interaction
    playHologramSound();

    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance();
    msg.text = text;
    msg.volume = 1; msg.rate = 0.9; msg.pitch = 1.0;
    const voice = getVoice();
    if (voice) msg.voice = voice;
    window.speechSynthesis.speak(msg);
}

function speakWelcome() {
    if (hasWelcomed) return;
    speak("Hi, I'm PAVITHRAN DAYANITHI. A dedicated mechanical engineer with a passion for innovation. Aspiring automation engineer, ready to drive the future of smart systems");
    hasWelcomed = true;
}

function speakThankYou() {
    if (hasThanked) return;
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 100) {
        speak("Thank you");
        hasThanked = true;
    }
}

window.addEventListener('scroll', () => { speakWelcome(); speakThankYou(); });
window.speechSynthesis.onvoiceschanged = getVoice;


// --- CINEMATIC GEAR ENGINE ---

class AeroGear {
    constructor(radius, depth, teeth, speed, palette) {
        this.r = radius;
        this.depth = depth; // Z-index for parallax (0.1 = far, 1.0 = close)
        this.teeth = teeth;
        this.speed = speed;
        this.palette = palette;
        this.angle = Math.random() * Math.PI * 2;
        // Random position spread based on depth
        this.x = center.x + (Math.random() - 0.5) * width * 0.5;
        this.y = center.y + (Math.random() - 0.5) * height * 0.5;
    }

    update() {
        // Rotation: Spin faster on click
        this.angle += isMouseDown ? this.speed * 10 : this.speed;
    }

    draw() {
        // Parallax Position Calculation
        // Move opposite to mouse to simulate depth
        let px = this.x;
        let py = this.y;

        if (mouse.x !== null) {
            px -= mouse.x * 50 * this.depth;
            py -= mouse.y * 50 * this.depth;
        }

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(this.angle);

        // Metallic Gradient
        const grad = ctx.createLinearGradient(-this.r, -this.r, this.r, this.r);
        grad.addColorStop(0, this.palette[0]);
        grad.addColorStop(0.5, this.palette[1]);
        grad.addColorStop(1, this.palette[2]);

        ctx.fillStyle = grad;
        ctx.shadowBlur = isMouseDown ? 30 : 10;
        ctx.shadowColor = isMouseDown ? palettes.accent : 'black';

        // Draw Detailed Gear
        ctx.beginPath();
        const outerR = this.r;
        const innerR = this.r * 0.85;

        for (let i = 0; i < this.teeth * 2; i++) {
            const a = (Math.PI * 2 * i) / (this.teeth * 2);
            const r = (i % 2 === 0) ? outerR : innerR;
            ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();

        // Inner Cutouts (Spokes)
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(0, 0, this.r * 0.7, 0, Math.PI * 2);
        ctx.fill();

        // Reset composite to draw spokes
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = grad;

        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
            ctx.rotate(Math.PI * 2 / 3);
            ctx.rect(-this.r * 0.1, -this.r * 0.7, this.r * 0.2, this.r * 0.7);
        }
        ctx.fill();

        // Center Bolt
        ctx.beginPath();
        ctx.arc(0, 0, this.r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = this.palette[2]; // Shine center
        ctx.fill();

        // Decoration Ring
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, this.r * 0.5, 0, Math.PI * 2); ctx.stroke();

        ctx.restore();
    }
}

// Realistic Fire Particle
class FireParticle {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = center.x + (Math.random() - 0.5) * 50; // Emit from center core
        this.y = center.y + (Math.random() - 0.5) * 50;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.life = 0;
        this.size = Math.random() * 20 + 10;
        this.hue = Math.random() * 40 + 10; // Orange/Yellow range
    }
    update() {
        if (isMouseDown) {
            if (this.life === 0) this.life = 1; // Ignite

            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.95; // Drag
            this.vy *= 0.95;
            this.vy -= 0.2; // Heat rises
            this.life -= 0.03;
            this.size *= 0.95;

            if (this.life <= 0) this.reset();
        } else {
            this.life = 0; // Extinguish
        }
    }
    draw() {
        if (this.life <= 0) return;
        ctx.globalCompositeOperation = 'lighter';
        // Fire Gradient: White -> Yellow -> Orange -> Red -> Fade
        const color = `hsla(${this.hue}, 100%, 50%, ${this.life})`;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }
}

let particles = []; // Declare particles array globally

function init() {
    gears = [];
    particles = [];

    // Create Fire Pool
    for (let i = 0; i < 100; i++) {
        particles.push(new FireParticle());
    }

    // Deep Background Gears (Dark Steel)
    for (let i = 0; i < 10; i++) {
        gears.push(new AeroGear(80 + Math.random() * 100, 0.2, 12, 0.002, palettes.steel));
    }
    // Mid Layer (Chrome)
    for (let i = 0; i < 5; i++) {
        gears.push(new AeroGear(50 + Math.random() * 50, 0.5, 16, -0.005, palettes.chrome));
    }
    // Foreground Features (Gold/Hero)
    gears.push(new AeroGear(150, 0.8, 20, 0.008, palettes.gold));
    gears[gears.length - 1].x = width * 0.2;
    gears.push(new AeroGear(150, 0.8, 20, -0.008, palettes.gold));
    gears[gears.length - 1].x = width * 0.8;
}

function animate() {
    requestAnimationFrame(animate);

    // Cinematic Dark Background
    const gradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width);
    gradient.addColorStop(0, isMouseDown ? '#2a0a00' : '#0a101a'); // Red glow on click
    gradient.addColorStop(1, '#000000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Sort gears by depth
    gears.sort((a, b) => a.depth - b.depth);

    gears.forEach(g => { g.update(); g.draw(); });

    // FIRE EFFECT
    if (isMouseDown) {
        // Core Heat
        ctx.globalCompositeOperation = 'lighter';
        const grad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, 400);
        grad.addColorStop(0, 'rgba(255, 200, 0, 0.8)');
        grad.addColorStop(0.4, 'rgba(255, 50, 0, 0.4)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(width / 2, height / 2, 400, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }

    // Draw Particles
    particles.forEach(p => { p.update(); p.draw(); });
}

// UI Handlers
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
if (hamburger) { hamburger.addEventListener('click', () => navLinks.classList.toggle('active')); }
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('active'); entry.target.style.opacity = "1"; entry.target.style.transform = "translateY(0)"; } });
});
document.querySelectorAll('[data-aos]').forEach(el => { el.classList.add('reveal'); observer.observe(el); });

resize();
animate();
