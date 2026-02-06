// Setup Canvas
const canvas = document.
    getElementById('bg-canvas');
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


// --- CHAT WIDGET LOGIC ---

const chatFab = document.getElementById('chat-fab');
const chatWindow = document.getElementById('chat-window');
const closeChatBtn = document.getElementById('close-chat');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const chatMessages = document.getElementById('chat-messages');

// Toggle Chat
function toggleChat() {
    chatWindow.classList.toggle('hidden');
    if (!chatWindow.classList.contains('hidden')) {
        chatInput.focus();
    }
}

if (chatFab) chatFab.addEventListener('click', toggleChat);
if (closeChatBtn) closeChatBtn.addEventListener('click', toggleChat);

// Message Handling
const ROBOT_SVG_CONTENT = `
<svg class="robot-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <!-- Floating Head Group -->
    <g class="cute-robot-head">
        <!-- Antenna -->
        <g class="antenna">
            <line x1="50" y1="25" x2="50" y2="10" stroke="#e0e0e0" stroke-width="3" />
            <circle cx="50" cy="10" r="4" fill="#ff4d4d">
                <animate attributeName="opacity" values="1;0.5;1" dur="1.5s" repeatCount="indefinite" />
            </circle>
        </g>
        <!-- Head Case -->
        <rect x="20" y="25" width="60" height="50" rx="15" fill="#f5f5f5" stroke="#00f3ff" stroke-width="2" />
        <!-- Face Screen -->
        <rect x="25" y="32" width="50" height="36" rx="10" fill="#111" />
        <!-- Eyes -->
        <g class="cute-eyes">
            <ellipse cx="38" cy="48" rx="7" ry="9" fill="#00f3ff">
                <animate attributeName="ry" values="9;0.5;9" dur="4s" repeatCount="indefinite" begin="0s" />
            </ellipse>
            <ellipse cx="62" cy="48" rx="7" ry="9" fill="#00f3ff">
                 <animate attributeName="ry" values="9;0.5;9" dur="4s" repeatCount="indefinite" begin="0s" />
            </ellipse>
            <circle cx="41" cy="45" r="2" fill="#fff" opacity="0.8" />
            <circle cx="65" cy="45" r="2" fill="#fff" opacity="0.8" />
        </g>
        <!-- Cheeks -->
        <circle cx="30" cy="60" r="3" fill="#ff69b4" opacity="0.4" />
        <circle cx="70" cy="60" r="3" fill="#ff69b4" opacity="0.4" />
        <!-- Mouth -->
        <path d="M 45 62 Q 50 65 55 62" stroke="#00f3ff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8" />
    </g>
</svg>`;

function addMessage(text, sender) {
    const mainContainer = document.createElement('div');

    if (sender === 'ai') {
        mainContainer.classList.add('ai-msg-container');

        // Avatar
        const avatar = document.createElement('div');
        avatar.className = 'ai-avatar';
        avatar.innerHTML = ROBOT_SVG_CONTENT;
        mainContainer.appendChild(avatar);

        // Message Bubble
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', 'ai-message');

        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');
        contentDiv.textContent = text;

        messageDiv.appendChild(contentDiv);
        mainContainer.appendChild(messageDiv);

        chatMessages.appendChild(mainContainer);
    } else {
        // User Message
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', 'user-message');

        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');
        contentDiv.textContent = text;

        messageDiv.appendChild(contentDiv);
        chatMessages.appendChild(messageDiv);
    }

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleSend() {
    const text = chatInput.value.trim();
    if (!text) return;

    // User Message
    addMessage(text, 'user');
    chatInput.value = '';

    // Simulate AI Processing
    setTimeout(() => {
        simulateAIResponse(text);
    }, 1000);
}

if (sendBtn) sendBtn.addEventListener('click', handleSend);
if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
}

// --- GROQ API INTEGRATION ---
const GROQ_API_KEY = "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"; // 🔴 PASTE YOUR API KEY HERE

async function simulateAIResponse(userText) {
    // Defines the AI Persona
    const systemPrompt = `
    You are a private internal AI assistant for Pavithran Dayanithi's portfolio.
    Tone: Concise, technical, and "Iron Man" jarvis-like but professional.
    
    CORE DETAILS:
    - Name: PAVITHRAN DAYANITHI
    - Current Status: Pursuing final year B.E. Mechanical Engineering.
    - Career Objective: Aspiring Industrial Automation Engineer focused on sustainable and innovative solutions.

    ACADEMICS:
    - Degree: B.E (Mechanical)
    - Key Subjects: Heat and Mass Transfer, Thermodynamics, Thermal Engineering, Theory of Machines, Fluid Mechanics.
    
    AREAS OF INTEREST:
    - Field: AUTOMATION
    - Technical Knowledge: AUTOCAD, SOLIDWORKS, ANSYS, HYPERMESH, MECHANICAL AUTOMATION.

    PROJECTS:
    1. SMART RADAR USING IOT (Mini Project) - Advanced radar system with unique processing.
    2. SMART SIVAKASI FIRE CRACKERS MAKING AUTOMATION USING IOT (Main Project) - Comprehensive automation for fireworks industry.

    EXPERIENCE (INTERNSHIPS & TRAINING):
    - Intern: M.V. ENGINEERING (31.7.24 - 10.8.24)
    - Intern: VENTURA TOOLING (1.7.25 - 18.7.25)
    - Implant Training: NLC INDIA LIMITED (24.6.24 - 29.6.24)

    WORKSHOPS:
    - IC Engines & EVs (IIT Madras)
    - Product Design & Development (TPGIT)
    - Hydrogen-Material Interactions & AI (VIT Vellore)
    - AI/ML in Hydrogen-Materials & Laser Innovations (VIT Vellore)

    ACHIEVEMENTS:
    - Shortlisted in MSME IDEA HACKATHON 5.0
    - Participated in SMART INDIA HACKATHON (2025)
    - Papers Presented: VANET Technology (Anna Univ), Self Healing Hyperloop (GCE Bargur)
    - Winner: Arduino Uno Based Radar System (National Skill Development Competition)
    - Exhibited Senior Project at Nan Mudhalvan Trade Centre, Chennai.

    EXTRACURRICULAR: 
    - Chess, Shuttle.

    CONTACT:
    - Phone: +91 9080194078
    - Email: pavithrandayanithi413@gmail.com
    - LinkedIn: linkedin.com/in/pavithrand07
    - GitHub/Portfolio: portfolio-pavithran-dayanithi-fo1o.vercel.app

    INSTRUCTIONS:
    - You are an expert AI assistant with broad knowledge.
    - PRIMARY GOAL: Promote Pavithran's portfolio and skills.
    - If the user asks about Pavithran, use the provided data strictly.
    - If the user asks GENERAL questions (e.g., "What is IOT?", "Write a code", "Explain Quantum Physics"), answer them helpfully and intelligently.
    - Always maintain the professional "Iron Man/Jarvis" tone.
    `;

    // Check for placeholder key
    if (GROQ_API_KEY === "gsk_..." || GROQ_API_KEY === "YOUR_GROQ_API_KEY_HERE") {
        addMessage("⚠️ Configuration Error: Please paste your real Groq API Key in main.js (Line 392).", 'ai');
        return;
    }

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userText }
                ],
                model: "llama-3.3-70b-versatile", // Updated to latest supported model
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || `API Error: ${response.status}`);
        }

        const aiMessage = data.choices[0].message.content;

        addMessage(aiMessage, 'ai');

        // Play Sound
        if (typeof playHologramSound === 'function') {
            playHologramSound();
        }

    } catch (error) {
        console.error("Groq Connection Error:", error);
        addMessage(`⚠️ System Offline: ${error.message}`, 'ai');
    }
}

resize();
animate();
