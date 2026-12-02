const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = window.matchMedia("(hover: none)").matches;

// 1. Name appears letter by letter
const name = document.getElementById("name");
const text = name.textContent;
name.textContent = "";
[...text].forEach((ch, i) => {
  const s = document.createElement("span");
  s.className = "ch";
  s.textContent = ch === " " ? "\u00A0" : ch;
  s.style.animationDelay = 0.25 + i * 0.07 + "s";
  name.appendChild(s);
});

// 2. Typing text in the hero
const roles = ["Web Developer", "AI Tools User", "Content Creator"];
const typed = document.getElementById("typed");
let r = 0, c = 0, deleting = false;
function type() {
  const word = roles[r];
  typed.textContent = word.slice(0, c);
  if (!deleting && c < word.length) { c++; setTimeout(type, 90); }
  else if (!deleting) { deleting = true; setTimeout(type, 1400); }
  else if (c > 0) { c--; setTimeout(type, 45); }
  else { deleting = false; r = (r + 1) % roles.length; setTimeout(type, 300); }
}
setTimeout(type, 1200);

// 3. Animated dots in the background
const canvas = document.getElementById("dots");
const ctx = canvas.getContext("2d");
let W, H, dots = [];
function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  dots = Array.from({ length: Math.min(70, Math.floor(W / 20)) }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
    s: Math.random() * 1.8 + 0.8
  }));
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  dots.forEach((a, i) => {
    a.x += a.vx; a.y += a.vy;
    if (a.x < 0 || a.x > W) a.vx *= -1;
    if (a.y < 0 || a.y > H) a.vy *= -1;
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.s, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(217, 199, 163, 0.7)";
    ctx.fill();
    for (let j = i + 1; j < dots.length; j++) {
      const b = dots[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = "rgba(140, 169, 140, " + 0.25 * (1 - d / 130) + ")";
        ctx.stroke();
      }
    }
  });
  if (!calm) requestAnimationFrame(draw);
}
window.addEventListener("resize", resize);
resize();
draw();

// 4. Mouse light and cursor ring
const ring = document.getElementById("ring");
window.addEventListener("pointermove", (e) => {
  document.documentElement.style.setProperty("--mx", e.clientX + "px");
  document.documentElement.style.setProperty("--my", e.clientY + "px");
  ring.classList.add("on");
  ring.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
});
document.querySelectorAll("a, button").forEach((el) => {
  el.addEventListener("pointerenter", () => ring.classList.add("big"));
  el.addEventListener("pointerleave", () => ring.classList.remove("big"));
});

// 5. Scroll progress bar
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById("progress").style.width = (window.scrollY / max) * 100 + "%";
});

// 6. Cards tilt toward the mouse, buttons are pulled a little (desktop only)
if (!touch && !calm) {
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const b = card.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      card.style.transform = "perspective(800px) rotateX(" + -y * 7 + "deg) rotateY(" + x * 7 + "deg)";
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
  document.querySelectorAll(".magnet").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const b = btn.getBoundingClientRect();
      btn.style.transform = "translate(" + (e.clientX - b.left - b.width / 2) * 0.2 + "px," + (e.clientY - b.top - b.height / 2) * 0.3 + "px)";
    });
    btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
  });
}

// 7. Show sections smoothly and count up the numbers
function countUp(el) {
  const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, suffix = el.dataset.suffix || "";
  const start = performance.now();
  (function step(now) {
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = (to * p).toFixed(dec) + (p === 1 ? suffix : "");
    if (p < 1) requestAnimationFrame(step);
  })(start);
}
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      entry.target.querySelectorAll("[data-to]").forEach(countUp);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// 8. Skills strip loops without a gap
const track = document.getElementById("track");
track.innerHTML += track.innerHTML;

// 9. Mobile menu
const menu = document.getElementById("menu");
document.getElementById("burger").addEventListener("click", () => menu.classList.toggle("open"));
menu.addEventListener("click", () => menu.classList.remove("open"));

// 10. If there is no background video file, hide the video
const video = document.getElementById("bgvideo");
video.querySelector("source").addEventListener("error", () => (video.style.display = "none"));