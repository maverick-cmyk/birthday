const body = document.body;
const cursorGlow = document.querySelector('.cursor-glow');
const progressBar = document.querySelector('.progress-bar');
const musicToggle = document.getElementById('music-toggle');
const envelope = document.getElementById('envelope');
const letterText = document.getElementById('letter-text');
const galleryCards = document.querySelectorAll('.gallery-card');
const modal = document.getElementById('gallery-modal');
const modalTitle = document.getElementById('modal-title');
const modalCaption = document.getElementById('modal-caption');
const modalClose = document.getElementById('modal-close');
const toast = document.getElementById('toast');
const countdownNumber = document.getElementById('countdown-number');
const wishStar = document.getElementById('wish-star');
const cake = document.getElementById('cake');
const candles = document.querySelectorAll('.candle');
const heartCards = document.querySelectorAll('.heart-card');
const finalHeart = document.querySelector('.final-heart');

let audioContext;
let musicStarted = false;
const letterMessage = "My love,\n\nOn your 18th birthday, I want you to know how deeply you have changed my world. Every moment with you feels like a soft melody drifting through moonlight. The distance between us is real, but so is the love that keeps finding its way back to me.\n\nYou are the gentlest star in my sky, the warmest dream in my heart, and the most beautiful reason I believe in forever. Today, I celebrate the woman you are and the love that grows stronger with every day.\n\nHappy 18th birthday, my beautiful princess. I love you more than every star in every galaxy.\n\nAlways yours,\nYour love";

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 1800);
}

function initLenis() {
  try {
    const lenis = new Lenis({ smoothWheel: true, lerp: 0.12 });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    const updateBar = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateBar, { passive: true });
    updateBar();
  } catch (error) {
    console.warn('Lenis unavailable', error);
  }
}

function initGsap() {
  try {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-content > *', { y: 36, opacity: 0, duration: 1.2, stagger: 0.16, ease: 'power3.out' });
    gsap.from('.moon', { y: 70, opacity: 0, duration: 1.2, ease: 'power3.out' });
    gsap.utils.toArray('.section').forEach((section) => {
      gsap.from(section.querySelectorAll('.glass-card, .section-heading, .gallery-card, .reason-card, .heart-card, .wish-star, .final-copy'), {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%'
        }
      });
    });
    gsap.to(finalHeart, {
      scale: 1.04,
      boxShadow: '0 0 100px rgba(255, 154, 182, 0.3)',
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      duration: 2.2
    });
  } catch (error) {
    console.warn('GSAP unavailable', error);
  }
}

function initStarfield() {
  const canvas = document.getElementById('stars-canvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const stars = [];
  const trails = [];
  let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  function resize() {
    width = canvas.width = window.innerWidth * devicePixelRatio;
    height = canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    stars.length = 0;
    for (let i = 0; i < 180; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.6 + 0.3,
        a: Math.random() * 0.7 + 0.2,
        drift: Math.random() * 0.008 + 0.002
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const star of stars) {
      star.y += star.drift;
      if (star.y > window.innerHeight + 2) {
        star.y = -2;
        star.x = Math.random() * window.innerWidth;
      }
      const glow = 0.4 + Math.sin(Date.now() * 0.001 + star.x * 0.01) * 0.25;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${Math.min(star.a + glow * 0.35, 1)})`;
      ctx.fill();
    }

    if (pointer.active) {
      const x = pointer.x;
      const y = pointer.y;
      ctx.beginPath();
      ctx.arc(x, y, 22 + Math.sin(Date.now() * 0.004) * 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fill();
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      const trail = trails[i];
      trail.life -= 1;
      trail.x += trail.vx;
      trail.y += trail.vy;
      ctx.beginPath();
      ctx.arc(trail.x, trail.y, trail.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 217, 176, ${trail.life / 60})`;
      ctx.fill();
      if (trail.life <= 0) trails.splice(i, 1);
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    trails.push({ x: event.clientX, y: event.clientY, vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5, size: Math.random() * 2.5 + 1, life: 60 });
  });
  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  resize();
  draw();
}

function initCountdown() {
  let value = 18;
  const timer = setInterval(() => {
    countdownNumber.textContent = value;
    value -= 1;
    if (value < 0) {
      clearInterval(timer);
      countdownNumber.textContent = 'Happy Birthday';
      countdownNumber.style.fontSize = 'clamp(1.8rem, 4vw, 2.6rem)';
      countdownNumber.style.maxWidth = '12rem';
      countdownNumber.style.textAlign = 'center';
      countdownNumber.style.lineHeight = '1.2';
    }
  }, 500);
}

function startMusic() {
  if (musicStarted) return;
  musicStarted = true;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  audioContext = new AudioContextClass();
  const master = audioContext.createGain();
  master.gain.value = 0.04;
  master.connect(audioContext.destination);

  const notes = ['C4', 'E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'C4'];
  let time = audioContext.currentTime + 0.2;

  notes.forEach((note, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = noteToFrequency(note);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.08, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.5);
    oscillator.connect(gain).connect(master);
    oscillator.start(time);
    oscillator.stop(time + 0.55);
    time += 0.6 + index * 0.01;
  });

  musicToggle.textContent = 'Music On';
}

function noteToFrequency(note) {
  const scale = { C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0 };
  return scale[note] || 440;
}

function initLetter() {
  envelope.addEventListener('click', () => {
    envelope.classList.add('open');
    startMusic();
    typeLetter(letterMessage);
  });
}

function typeLetter(text) {
  let index = 0;
  letterText.textContent = '';
  const speed = 18;
  const interval = setInterval(() => {
    letterText.textContent += text[index] || '';
    index += 1;
    if (index >= text.length) clearInterval(interval);
  }, speed);
}

function initGallery() {
  galleryCards.forEach((card) => {
    card.addEventListener('click', () => {
      modalTitle.textContent = card.dataset.title;
      modalCaption.textContent = card.dataset.caption;
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
}

function closeModal() {
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
}

function initHeartMessages() {
  heartCards.forEach((card) => {
    card.addEventListener('click', () => {
      showToast(card.dataset.message);
    });
  });
}

function initWishStar() {
  wishStar.addEventListener('click', () => {
    wishStar.classList.add('launch');
    showToast('A little wish has been sent into the stars.');
    createFireworks();
    setTimeout(() => {
      wishStar.classList.remove('launch');
    }, 1200);
  });
}

function createFireworks() {
  const bursts = 14;
  for (let i = 0; i < bursts; i++) {
    const piece = document.createElement('div');
    piece.className = 'firework';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.top = `${Math.random() * 60}vh`;
    piece.style.setProperty('--x', `${(Math.random() - 0.5) * 220}px`);
    piece.style.setProperty('--y', `${(Math.random() - 0.5) * 220}px`);
    piece.style.setProperty('--color', `hsla(${Math.random() * 360}, 85%, 70%, 0.9)`);
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 1200);
  }
}

function initCake() {
  cake.addEventListener('click', () => {
    candles.forEach((candle) => candle.classList.add('blow'));
    showToast('The candles glow out and the room erupts in celebration.');
    createConfetti();
  });
}

function createConfetti() {
  for (let i = 0; i < 32; i++) {
    const confetti = document.createElement('span');
    confetti.className = 'confetti';
    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.top = '-20px';
    confetti.style.setProperty('--drift', `${Math.random() * 180 - 90}deg`);
    confetti.style.setProperty('--color', `hsl(${Math.random() * 360}, 85%, 74%)`);
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 2200);
  }
}

function initThreeEarth() {
  const container = document.getElementById('earth-canvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  camera.position.z = 5;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const geometry = new THREE.SphereGeometry(1.4, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    color: 0x5f8cff,
    roughness: 0.8,
    metalness: 0.15,
    emissive: 0x10264d,
    emissiveIntensity: 0.25
  });
  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  const pointLight = new THREE.PointLight(0xffd9b0, 4, 20);
  pointLight.position.set(3, 2, 4);
  scene.add(pointLight);

  const stars = new THREE.Group();
  for (let i = 0; i < 400; i++) {
    const starGeo = new THREE.SphereGeometry(0.01, 8, 8);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20);
    stars.add(star);
  }
  scene.add(stars);

  function animate() {
    requestAnimationFrame(animate);
    sphere.rotation.y += 0.003;
    stars.rotation.y -= 0.0003;
    renderer.render(scene, camera);
  }
  animate();
}

function initDreamEffects() {
  const spawnParticle = () => {
    const kind = Math.random() > 0.55 ? 'heart' : 'petal';
    const element = document.createElement(kind === 'heart' ? 'div' : 'div');
    element.className = kind === 'heart' ? 'floating-heart' : 'petal';
    element.textContent = kind === 'heart' ? '♥' : '';
    element.style.left = `${Math.random() * window.innerWidth}px`;
    element.style.top = `${window.innerHeight + 20}px`;
    element.style.animationDuration = `${8 + Math.random() * 6}s`;
    element.style.animationDelay = `${Math.random() * 1.5}s`;
    document.body.appendChild(element);
    setTimeout(() => element.remove(), 15000);
  };

  const spawnShootingStar = () => {
    const star = document.createElement('div');
    star.className = 'shooting-star';
    star.style.left = `${Math.random() * 70 + 10}vw`;
    star.style.top = `${Math.random() * 30 + 8}vh`;
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 1300);
  };

  setInterval(spawnParticle, 900);
  setInterval(spawnShootingStar, 4200);
}

function initVisuals() {
  initLenis();
  initGsap();
  initStarfield();
  initDreamEffects();
  initCountdown();
  initLetter();
  initGallery();
  initHeartMessages();
  initWishStar();
  initCake();
  initThreeEarth();
}

musicToggle.addEventListener('click', startMusic);
window.addEventListener('load', initVisuals);

const style = document.createElement('style');
style.textContent = `
  .firework {
    position: fixed;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--color);
    box-shadow: 0 0 20px var(--color);
    transform: translate(-50%, -50%);
    animation: burst 1.1s ease-out forwards;
    z-index: 70;
  }
  .firework::before,
  .firework::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    transform: translate(var(--x), var(--y));
    background: var(--color);
  }
  .firework::after { transform: translate(calc(-1 * var(--x)), calc(-1 * var(--y))); }
  .confetti {
    position: fixed;
    width: 10px;
    height: 18px;
    background: var(--color);
    border-radius: 999px;
    animation: fall 2.2s linear forwards;
    z-index: 65;
  }
  @keyframes burst {
    0% { opacity: 1; transform: translate(-50%, -50%) scale(0.3); }
    100% { opacity: 0; transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) scale(1.4); }
  }
  @keyframes fall {
    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
    100% { transform: translateY(110vh) rotate(var(--drift)); opacity: 0; }
  }
`;
document.head.appendChild(style);
