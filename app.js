/* ════════════════════════════════════════════════
   1. CONFIGURACIÓN DE DATOS (MODELO DE DOMINIO)
   ════════════════════════════════════════════════ */
const PLANETS = [
  {
    name: "Mercurio",
    emoji: "☄️",
    color: "#8a8d8f",
    orbitRadius: 70,
    size: 6,
    type: "Planeta Rocoso",
    desc: "El mundo más cercano al Sol.",
    longDesc: "Mercurio es el planeta más pequeño de nuestro sistema solar y el más cercano al Sol. No posee atmósfera real, lo que provoca fluctuaciones térmicas extremas entre el día y la noche.",
    facts: ["Sin atmósfera", "Extremo térmico"],
    stats: [
      { icon: "📏", label: "Diámetro", val: "4,879 km" },
      { icon: "☀️", label: "Distancia al Sol", val: "57.9 M km" }
    ]
  },
  {
    name: "Venus",
    emoji: "🪐",
    color: "#e3bb76",
    orbitRadius: 110,
    size: 10,
    type: "Planeta Rocoso",
    desc: "Un infierno de efecto invernadero.",
    longDesc: "Venus posee una atmósfera densa y tóxica rica en dióxido de carbono que atrapa el calor en un efecto invernadero desbocado, convirtiéndolo en el planeta más caliente del sistema.",
    facts: ["Nubes de ácido", "Rotación inversa"],
    stats: [
      { icon: "📏", label: "Diámetro", val: "12,104 km" },
      { icon: "☀️", label: "Distancia al Sol", val: "108.2 M km" }
    ]
  },
  {
    name: "Tierra",
    emoji: "🌍",
    color: "#2f80ed",
    orbitRadius: 160,
    size: 12,
    type: "Planeta Rocoso",
    desc: "Nuestro oasis de agua líquida.",
    longDesc: "La Tierra es el tercer planeta desde el Sol y el único objeto astronómico conocido que alberga vida. Su atmósfera rica en nitrógeno y oxígeno genera las condiciones perfectas.",
    facts: ["Agua líquida", "Escudo magnético"],
    stats: [
      { icon: "📏", label: "Diámetro", val: "12,742 km" },
      { icon: "☀️", label: "Distancia al Sol", val: "149.6 M km" }
    ]
  },
  {
    name: "Marte",
    emoji: "🔴",
    color: "#eb5757",
    orbitRadius: 210,
    size: 9,
    type: "Planeta Rocoso",
    desc: "El planeta rojo cubierto de óxido.",
    longDesc: "Marte es un planeta desértico y frío. Debe su color rojizo al óxido de hierro predominante en su superficie. Cuenta con el volcán más grande del sistema solar: el Monte Olimpo.",
    facts: ["Óxido de hierro", "Agua congelada"],
    stats: [
      { icon: "📏", label: "Diámetro", val: "6,779 km" },
      { icon: "☀️", label: "Distancia al Sol", val: "227.9 M km" }
    ]
  },
  {
    name: "Júpiter",
    emoji: "🟤",
    color: "#f2c94c",
    orbitRadius: 280,
    size: 20,
    type: "Gigante Gaseoso",
    desc: "El coloso protector del sistema.",
    longDesc: "Júpiter es el quinto planeta desde el Sol y el más grande del sistema solar. Es un gigante gaseoso masivo famoso por su Gran Mancha Roja, una tormenta gigante más grande que la Tierra.",
    facts: ["Gran Mancha Roja", "79 lunas"],
    stats: [
      { icon: "📏", label: "Diámetro", val: "139,820 km" },
      { icon: "☀️", label: "Distancia al Sol", val: "778.5 M km" }
    ]
  }
];

/* ════════════════════════════════════════════════
   2. MOTOR DE RENDERIZADO (CANVAS DE ANIMACIÓN)
   ════════════════════════════════════════════════ */
const canvas = document.getElementById('solar-canvas');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('solar-tooltip');

let cx, cy;
let scale = 1;
let hoveredPlanet = null;
let angles = PLANETS.map(() => Math.random() * Math.PI * 2);
const speeds = [0.015, 0.011, 0.008, 0.006, 0.003]; // Velocidades angulares proporcionales

function resizeSolarCanvas() {
  const container = canvas.parentElement;
  canvas.width = container.clientWidth;
  canvas.height = 450;
  cx = canvas.width / 2;
  cy = canvas.height / 2;
  scale = canvas.width < 600 ? 0.6 : 1; 
}

function lighten(hex, amount) {
  const num = parseInt(hex.replace("#",""), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0x00ff) + amount);
  const b = Math.min(255, (num & 0x0000ff) + amount);
  return '#' + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
}

function drawSolarSystem() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Sol Central
  const sunGrd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 25 * scale);
  sunGrd.addColorStop(0, '#fffde7');
  sunGrd.addColorStop(0.4, '#ffb300');
  sunGrd.addColorStop(1, 'rgba(255,143,0,0)');
  
  ctx.beginPath();
  ctx.arc(cx, cy, 35 * scale, 0, Math.PI * 2);
  ctx.fillStyle = sunGrd;
  ctx.fill();

  // Procesar Órbitas y Planetas
  PLANETS.forEach((p, i) => {
    angles[i] += speeds[i]; // Actualización del paso físico

    // Dibujo de línea orbital
    ctx.beginPath();
    ctx.arc(cx, cy, p.orbitRadius * scale, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Ubicación cartesiana
    const x = cx + Math.cos(angles[i]) * p.orbitRadius * scale;
    const y = cy + Math.sin(angles[i]) * p.orbitRadius * scale;
    const r = p.size * scale;
    const isHovered = (hoveredPlanet === i);

    // Esfera del planeta con degradado radial sombreado
    const planetGrd = ctx.createRadialGradient(
      x - r * 0.3, y - r * 0.3, 0,
      x, y, r
    );
    planetGrd.addColorStop(0, lighten(p.color, 40));
    planetGrd.addColorStop(1, p.color);

    ctx.beginPath();
    ctx.arc(x, y, isHovered ? r * 1.2 : r, 0, Math.PI * 2);
    ctx.fillStyle = planetGrd;
    ctx.fill();

    if (isHovered) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Identificador de texto flotante
    ctx.fillStyle = isHovered ? '#ffffff' : 'rgba(255,255,255,0.6)';
    ctx.font = `${Math.max(10, 11 * scale)}px Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(p.name, x, y + r + 15 * scale);
  });

  requestAnimationFrame(drawSolarSystem);
}

/* ════════════════════════════════════════════════
   3. INTERACTIVIDAD Y CAPA DE EVENTOS
   ════════════════════════════════════════════════ */
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  
  hoveredPlanet = null;

  PLANETS.forEach((p, i) => {
    const x = cx + Math.cos(angles[i]) * p.orbitRadius * scale;
    const y = cy + Math.sin(angles[i]) * p.orbitRadius * scale;
    const hitboxRadius = p.size * scale * 2.5; // Margen adaptativo de tolerancia
    
    const dist = Math.sqrt(Math.pow(mouseX - x, 2) + Math.pow(mouseY - y, 2));
    if (dist < hitboxRadius) hoveredPlanet = i;
  });

  if (hoveredPlanet !== null) {
    const p = PLANETS[hoveredPlanet];
    document.getElementById('tooltip-dot').style.backgroundColor = p.color;
    document.getElementById('tooltip-emoji').textContent = p.emoji;
    document.getElementById('tooltip-name').textContent = p.name;
    document.getElementById('tooltip-desc').textContent = p.desc;
    
    document.getElementById('tooltip-facts').innerHTML = p.facts
      .map(f => `<span class="tooltip-fact">${f}</span>`).join('');

    tooltip.classList.add('visible');
    tooltip.style.left = (mouseX + 15) + 'px';
    tooltip.style.top = (mouseY + 15) + 'px';
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.classList.remove('visible');
    canvas.style.cursor = 'crosshair';
  }
});

canvas.addEventListener('click', () => {
  if (hoveredPlanet !== null) openModal(PLANETS[hoveredPlanet]);
});

/* ════════════════════════════════════════════════
   4. VENTANAS MODALES
   ════════════════════════════════════════════════ */
const modalOverlay = document.getElementById('planet-modal');

function openModal(p) {
  document.getElementById('modal-emoji').textContent = p.emoji;
  document.getElementById('modal-title').textContent = p.name;
  document.getElementById('modal-subtitle').textContent = p.type;
  document.getElementById('modal-desc').textContent = p.longDesc;
  
  document.getElementById('modal-stats').innerHTML = p.stats.map(s => `
    <div class="modal-stat">
      <span class="modal-stat-icon">${s.icon}</span>
      <div class="modal-stat-info">
        <div class="modal-stat-label">${s.label}</div>
        <div class="modal-stat-val">${s.val}</div>
      </div>
    </div>
  `).join('');
  
  modalOverlay.classList.add('active');
}

function closeModal() {
  modalOverlay.classList.remove('active');
}

// Cerrar modal al hacer clic fuera del recuadro contenedor
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

/* ════════════════════════════════════════════════
   5. INYECCIÓN DINÁMICA DE TARJETAS Y MÉTRICAS
   ════════════════════════════════════════════════ */
const cardsGrid = document.getElementById('planet-cards-grid');
PLANETS.forEach((p) => {
  const card = document.createElement('div');
  card.className = 'planet-card reveal';
  card.style.setProperty('--card-color', p.color);
  card.innerHTML = `
    <span class="planet-card-emoji">${p.emoji}</span>
    <h3>${p.name}</h3>
    <p>${p.type}</p>
  `;
  card.addEventListener('click', () => openModal(p));
  cardsGrid.appendChild(card);
});

const factsData = [
  { number: "8", label: "Planetas", desc: "Girando constantemente alrededor de una estrella central enana amarilla.", icon: "🪐" },
  { number: "0", label: "Sonido Atmosférico", desc: "El espacio exterior es un vacío absoluto; no existen medios mecánicos para propagar ondas.", icon: "🔇" },
  { number: "1", label: "Año Luz", desc: "Equivale de manera aproximada a 9.46 billones de kilómetros recorridos en el vacío.", icon: "✨" }
];

const factsGrid = document.getElementById('facts-grid');
factsData.forEach(f => {
  const card = document.createElement('div');
  card.className = 'fact-card reveal';
  card.innerHTML = `
    <div class="fact-number">${f.number}</div>
    <div class="fact-label">${f.label}</div>
    <div class="fact-desc">${f.desc}</div>
    <div class="fact-icon">${f.icon}</div>
  `;
  factsGrid.appendChild(card);
});

/* ════════════════════════════════════════════════
   6. LÓGICA DEL MOTOR DE EVALUACIÓN (QUIZ)
   ════════════════════════════════════════════════ */
const questions = [
  { q: "¿Cuál es el planeta más grande de todo el sistema solar?", options: ["Saturno", "Júpiter", "Tierra", "Urano"], answer: 1 },
  { q: "¿Qué cuerpo celeste es conocido popularmente como el Planeta Rojo?", options: ["Venus", "Marte", "Mercurio", "Neptuno"], answer: 1 },
  { q: "¿Cuál es el planeta rocoso que se encuentra más cercano al Sol?", options: ["Venus", "La Tierra", "Mercurio", "Marte"], answer: 2 }
];

let currentQ = 0, score = 0;

function startQuiz() {
  currentQ = 0; 
  score = 0;
  document.getElementById('quiz-score').classList.remove('show');
  document.getElementById('quiz-main').style.display = 'block';
  loadQuestion();
}

function loadQuestion() {
  const q = questions[currentQ];
  document.getElementById('quiz-counter').textContent = `Pregunta ${currentQ + 1} de ${questions.length}`;
  document.getElementById('quiz-question').textContent = q.q;
  document.getElementById('quiz-progress').style.width = `${(currentQ / questions.length) * 100}%`;
  
  const optionsDiv = document.getElementById('quiz-options');
  optionsDiv.innerHTML = '';
  
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(idx, q.answer, btn);
    optionsDiv.appendChild(btn);
  });
  
  document.getElementById('quiz-feedback').className = 'quiz-feedback';
  document.getElementById('quiz-next').classList.remove('show');
}

function checkAnswer(selected, correct, btn) {
  document.querySelectorAll('.quiz-option').forEach(o => o.disabled = true);
  const feedback = document.getElementById('quiz-feedback');
  
  if (selected === correct) {
    btn.classList.add('correct');
    feedback.textContent = '¡Correcto! Respuesta validada en la misión. 🚀';
    feedback.className = 'quiz-feedback show success';
    score++;
  } else {
    btn.classList.add('wrong');
    document.querySelectorAll('.quiz-option')[correct].classList.add('correct');
    feedback.textContent = 'Coordenadas erróneas. Datos recalculados. ☄️';
    feedback.className = 'quiz-feedback show error';
  }
  
  const nextBtn = document.getElementById('quiz-next');
  nextBtn.classList.add('show');
  nextBtn.onclick = () => {
    currentQ++;
    currentQ < questions.length ? loadQuestion() : showScore();
  };
}

function showScore() {
  document.getElementById('quiz-main').style.display = 'none';
  document.getElementById('quiz-score').classList.add('show');
  document.getElementById('score-number').textContent = score;
  document.getElementById('score-title').textContent = score === questions.length ? '¡Misión Perfecta Comandante!' : 'Exploración Finalizada';
  document.getElementById('score-desc').textContent = `Completaste el módulo con un total de ${score} aciertos válidos.`;
  document.getElementById('quiz-progress').style.width = '100%';
}

/* ════════════════════════════════════════════════
   7. INICIALIZACIÓN DE ELEMENTOS ANIMADOS (SCROLL)
   ════════════════════════════════════════════════ */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.05 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Ejecución inicial de entornos
window.addEventListener('resize', resizeSolarCanvas);
resizeSolarCanvas();
startQuiz();
requestAnimationFrame(drawSolarSystem);