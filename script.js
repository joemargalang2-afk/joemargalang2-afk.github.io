// Year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.getElementById("nav-links");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// Fade sections in as they scroll into view
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// Click a screenshot to see it large
const lb = document.querySelector(".lightbox");
const lbImg = lb.querySelector("img");
document.querySelectorAll(".shot").forEach((btn) =>
  btn.addEventListener("click", () => {
    lbImg.src = btn.dataset.full;
    lbImg.alt = btn.querySelector("img").alt;
    lb.showModal();
  })
);
lb.querySelector(".lb-close").addEventListener("click", () => lb.close());
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Typing line above the headline
const typed = document.getElementById("typed");
if (typed) {
  const lines = [
    "building apps, games and dashboards",
    "turning data into decisions",
    "testing before it ships",
    "shipping to real clients",
  ];
  if (reduceMotion) {
    typed.textContent = lines[0];
  } else {
    let li = 0, ci = 0, deleting = false;
    const tick = () => {
      const line = lines[li];
      ci += deleting ? -1 : 1;
      typed.textContent = line.slice(0, ci);
      let wait = deleting ? 28 : 55;
      if (!deleting && ci === line.length) { deleting = true; wait = 1800; }
      else if (deleting && ci === 0) { deleting = false; li = (li + 1) % lines.length; wait = 350; }
      setTimeout(tick, wait);
    };
    tick();
  }
}

// Data network: drifting points joined by lines when close, like a graph
const canvas = document.getElementById("net");
if (canvas && canvas.getContext) {
  const ctx = canvas.getContext("2d");
  let w, h, dpr, pts = [];
  const mouse = { x: -9999, y: -9999 };
  const LINK = 140;

  const setup = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(90, Math.round((w * h) / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8,
      hot: Math.random() < 0.12,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(70, 140, 255, ${(1 - d / LINK) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 180) {
        ctx.strokeStyle = `rgba(56, 214, 255, ${(1 - md / 180) * 0.5})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (const p of pts) {
      ctx.fillStyle = p.hot ? "rgba(56, 214, 255, 0.95)" : "rgba(120, 170, 255, 0.7)";
      if (p.hot) { ctx.shadowColor = "#38d6ff"; ctx.shadowBlur = 10; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.hot ? p.r + 0.8 : p.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  };

  const step = () => {
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    draw();
    requestAnimationFrame(step);
  };

  setup();
  window.addEventListener("resize", () => { setup(); if (reduceMotion) draw(); });
  if (reduceMotion) {
    draw();
  } else {
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    requestAnimationFrame(step);
  }
}
