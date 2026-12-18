/* =========================================================
   1. CARRUSELES (Leen las fotos puestas en index.html)
   ========================================================= */
document.querySelectorAll(".carousel-wrapper").forEach((wrapper) => {
  const track = wrapper.querySelector(".carousel-track");
  const slides = Array.from(track.children);
  const prevBtn = wrapper.querySelector(".carousel-btn.prev");
  const nextBtn = wrapper.querySelector(".carousel-btn.next");

  let offset = 0;

  const getVisibleSlides = () => {
    if (window.innerWidth <= 650) return 1;
    if (window.innerWidth <= 900) return 2;
    return 3;
  };

  const updateCarousel = () => {
    const visible = getVisibleSlides();
    const maxOffset = Math.max(0, slides.length - visible);
    if (offset > maxOffset) offset = 0;
    if (offset < 0) offset = maxOffset;
    const slideWidth = slides[0].getBoundingClientRect().width + 16;
    track.style.transform = `translateX(-${offset * slideWidth}px)`;
  };

  prevBtn.addEventListener("click", () => { offset--; updateCarousel(); });
  nextBtn.addEventListener("click", () => { offset++; updateCarousel(); });
  window.addEventListener("resize", updateCarousel);
});

/* =========================================================
   2. LIGHTBOX (Se arma automáticamente desde las <img> del HTML)
   ========================================================= */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxImages = Array.from(document.querySelectorAll("img[data-lightbox]"));
let currentLightboxIdx = 0;

function openLightbox(index) {
  currentLightboxIdx = index;
  const targetImg = lightboxImages[index];
  lightboxImg.src = targetImg.src;
  lightboxCaption.textContent = targetImg.alt || `Recuerdo #${index + 1}`;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

lightboxImages.forEach((img, index) => {
  img.addEventListener("click", () => openLightbox(index));
});

document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
document.getElementById("lightbox-prev").addEventListener("click", () => {
  currentLightboxIdx = (currentLightboxIdx - 1 + lightboxImages.length) % lightboxImages.length;
  openLightbox(currentLightboxIdx);
});
document.getElementById("lightbox-next").addEventListener("click", () => {
  currentLightboxIdx = (currentLightboxIdx + 1) % lightboxImages.length;
  openLightbox(currentLightboxIdx);
});
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

/* =========================================================
   3. MENÚ MÓVIL Y ANIMACIONES DE SCROLL
   ========================================================= */
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => navLinks.classList.remove("open"))
);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* =========================================================
   4. CONFETI ANIMADO (CANVAS)
   ========================================================= */
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function launchConfetti(amount = 110) {
  const colors = ["#e87a90", "#d4a359", "#fadadd", "#ff9eb5", "#ffe0a3", "#ffffff"];
  for (let i = 0; i < amount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * 120,
      size: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: 2.5 + Math.random() * 4,
      speedX: (Math.random() - 0.5) * 3,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 8
    });
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.y < canvas.height + 20);
  particles.forEach((p) => {
    p.x += p.speedX;
    p.y += p.speedY;
    p.rotation += p.rotSpeed;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  });
  requestAnimationFrame(animateConfetti);
}
animateConfetti();

document.getElementById("confetti-btn").addEventListener("click", () => launchConfetti(140));
document.getElementById("footer-confetti-btn").addEventListener("click", () => launchConfetti(160));
setTimeout(() => launchConfetti(80), 600);

/* =========================================================
   5. MÚSICA (Usa el <audio> del HTML y, si falla, melodía backup)
   ========================================================= */
const bgAudio = document.getElementById("bg-audio");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");
const volumeSlider = document.getElementById("volume-slider");

let audioCtx = null;
let isPlaying = false;
let usingSynth = false;
let melodyTimer = null;

bgAudio.volume = parseFloat(volumeSlider.value);

volumeSlider.addEventListener("input", () => {
  bgAudio.volume = parseFloat(volumeSlider.value);
});

const melody = [
  [261.63, 0.35], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
  [261.63, 0.35], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [392.00, 0.5], [349.23, 0.9],
  [261.63, 0.35], [261.63, 0.2], [523.25, 0.5], [440.00, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.8],
  [466.16, 0.35], [466.16, 0.2], [440.00, 0.5], [349.23, 0.5], [392.00, 0.5], [349.23, 1.0]
];

function playMelodyLoop() {
  if (!isPlaying || !usingSynth) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  let time = audioCtx.currentTime + 0.05;
  const vol = parseFloat(volumeSlider.value) * 0.25;

  melody.forEach(([freq, dur]) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(vol, 0.002), time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.05);
    time += dur + 0.08;
  });

  const totalMs = (time - audioCtx.currentTime) * 1000;
  melodyTimer = setTimeout(playMelodyLoop, totalMs);
}

musicToggle.addEventListener("click", () => {
  isPlaying = !isPlaying;
  musicToggle.classList.toggle("playing", isPlaying);
  musicIcon.textContent = isPlaying ? "⏸" : "🎵";

  if (isPlaying) {
    bgAudio.play().then(() => {
      usingSynth = false;
    }).catch(() => {
      usingSynth = true;
      playMelodyLoop();
    });
  } else {
    bgAudio.pause();
    clearTimeout(melodyTimer);
  }
});