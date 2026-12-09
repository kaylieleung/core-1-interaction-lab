const projects = {
  1: { name: "journal a walk", url: "projects/journal-walk/index.html", color: "#ea58c1", brief: "a september walk from soho to union square to central park, journaled in html." },
  2: { name: "i create therefore i am", url: "projects/interview/index.html", color: "#6645f6", brief: "seven conversations about making, recorded and set as a webpage." },
  3: { name: "one man's trash", url: "projects/recipe/index.html", color: "#ec6546", brief: "a design recipe: collect, cut, collage. then two other people made it." },
  4: { name: "staring at a rothko", url: "projects/visual-only/index.html", color: "#4390f7", brief: "a page for staring at a rothko until the colors start to blur." },
  5: { name: "cmyk layers", url: "projects/museum/index.html", color: "#b156f6", brief: "monet's agapanthus, screenprinted in css one layer at a time as you scroll." },
  6: { name: "grid re-creation", url: "projects/grid-recreation/index.html", color: "#6deb8a", brief: "a portfolio grid rebuilt 1:1 with css grid and flexbox, no manual positioning." },
  7: { name: "mince", url: "projects/magazine-homepage/index.html", color: "#9fc21a", brief: "issue 02, the time capsule issue, mocked up as a magazine home page." }
};

const gray = "#9a9a9a";
const palette = Object.values(projects).map(function (p) {
  return p.color;
});
const shapes = ["circle", "square", "triangle", "diamond", "star"];

const holes = {
  1: [0.3254, -0.1959],
  2: [0.2014, -0.3239],
  3: [0.0255, -0.3804],
  4: [-0.1562, -0.3523],
  5: [-0.3092, -0.2369],
  6: [-0.3825, -0.071],
  7: [-0.3733, 0.1049],
  8: [-0.2898, 0.2525],
  9: [-0.1557, 0.3501],
  0: [0.0082, 0.3777]
};

const stopAngle = 48;
const holeSize = 0.073;

const root = document.documentElement;
const phone = document.querySelector(".phone");
const dial = document.querySelector(".dial");
const wheel = document.querySelector(".wheel");
const glow = document.querySelector(".glow");
const status = document.querySelector(".status");
const brief = document.querySelector(".brief");
const slot = document.querySelector(".slot");
const preview = document.querySelector(".preview");
const frame = document.querySelector("iframe");
const mode = document.querySelector(".mode");

let turn = 0;
let drag = null;
let busy = false;
let calling = false;
let idle = true;
let tick = 0;
let trailX = 0;
let trailY = 0;
let trailN = 0;

function fit() {
  const w = phone.offsetWidth;
  const h = phone.offsetHeight;
  const p = corners.map(function (c) {
    return [c[0] * w, c[1] * h];
  });
  const dx1 = p[1][0] - p[2][0];
  const dx2 = p[3][0] - p[2][0];
  const dx3 = p[0][0] - p[1][0] + p[2][0] - p[3][0];
  const dy1 = p[1][1] - p[2][1];
  const dy2 = p[3][1] - p[2][1];
  const dy3 = p[0][1] - p[1][1] + p[2][1] - p[3][1];
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const k = (dx1 * dy3 - dx3 * dy1) / den;
  const s = 1000;
  const m = [
    (p[1][0] - p[0][0] + g * p[1][0]) / s, (p[1][1] - p[0][1] + g * p[1][1]) / s, 0, g / s,
    (p[3][0] - p[0][0] + k * p[3][0]) / s, (p[3][1] - p[0][1] + k * p[3][1]) / s, 0, k / s,
    0, 0, 1, 0,
    p[0][0], p[0][1], 0, 1
  ];
  dial.style.transform = "matrix3d(" + m.join(",") + ")";

  const r = slot.getBoundingClientRect();
  const w2 = r.width / 0.965;
  const h2 = r.height / 0.955;
  preview.style.setProperty("--x", r.left - w2 * 0.0175 + "px");
  preview.style.setProperty("--y", r.top - h2 * 0.0225 + "px");
  preview.style.setProperty("--sx", w2 / innerWidth);
  preview.style.setProperty("--sy", h2 / innerHeight);
}

function pointer(e) {
  const box = phone.getBoundingClientRect();
  const flat = new DOMMatrix(getComputedStyle(dial).transform).inverse();
  const p = flat.transformPoint(new DOMPoint(e.clientX - box.left, e.clientY - box.top));
  const x = p.x / p.w / 1000 - 0.5;
  const y = p.y / p.w / 1000 - 0.5;
  return { x: x, y: y, r: Math.hypot(x, y), a: Math.atan2(y, x) * 180 / Math.PI };
}

function holeAt(p) {
  for (const d in holes) {
    if (Math.hypot(p.x - holes[d][0], p.y - holes[d][1]) < holeSize) {
      return d;
    }
  }
  return null;
}

function distance(d) {
  const a = Math.atan2(holes[d][1], holes[d][0]) * 180 / Math.PI;
  return ((stopAngle - a) % 360 + 360) % 360;
}

function light(d) {
  if (d === null) {
    glow.classList.remove("on");
    return;
  }
  root.style.setProperty("--accent", projects[d] ? projects[d].color : gray);
  glow.style.left = (50 + holes[d][0] * 100) + "%";
  glow.style.top = (50 + holes[d][1] * 100) + "%";
  glow.classList.add("on");
}

function hover(d) {
  if (calling) return;
  light(d);
  idle = d === null;
  if (d === null) {
    status.textContent = "";
    preview.classList.remove("show");
    brief.classList.remove("show");
    return;
  }
  if (!projects[d]) {
    status.textContent = "not in service.";
    preview.classList.remove("show");
    brief.classList.remove("show");
    return;
  }
  brief.textContent = projects[d].brief;
  brief.classList.add("show");
  status.innerHTML = "<span>call <span class=\"accent\">project " + d + ": " + projects[d].name + "?</span></span>";
  if (frame.getAttribute("src") !== projects[d].url) {
    frame.src = projects[d].url;
  }
  preview.classList.add("show");
}

function spin(deg, ms, ease) {
  wheel.style.transition = ms ? "rotate " + ms + "ms " + ease : "none";
  wheel.style.rotate = deg + "deg";
  turn = deg;
}

function letGo() {
  const ms = turn / 360 * 1100 + 150;
  spin(0, ms, "cubic-bezier(.3,.6,.4,1)");
  setTimeout(function () {
    busy = false;
  }, ms);
}

function refuse(d) {
  const from = turn;
  idle = false;
  light(d);
  status.textContent = "not in service.";
  preview.classList.remove("show");
  brief.classList.remove("show");
  spin(0, 0);
  wheel.animate([
    { rotate: from + "deg" },
    { rotate: "-3deg" },
    { rotate: "2deg" },
    { rotate: "-1deg" },
    { rotate: "0deg" }
  ], { duration: 420, easing: "ease-out" });
  busy = false;
}

function connect(d) {
  const project = projects[d];
  calling = true;
  idle = false;
  light(d);
  if (frame.getAttribute("src") !== project.url) {
    frame.src = project.url;
  }
  preview.classList.add("show");
  brief.textContent = project.brief;
  brief.classList.add("show");
  const dots = [".", "..", "...", ".", "..", "..."];
  const name = "<span class=\"accent\">project " + d + "</span>";
  dots.forEach(function (dot, i) {
    setTimeout(function () {
      status.innerHTML = "<span>connecting to " + name + dot + "</span>";
    }, i * 380);
  });
  setTimeout(function () {
    const a = "connected to ";
    const b = "project " + d;
    const hop = function (text, cls, start) {
      return text.split("").map(function (ch, i) {
        return "<span class=\"" + cls + "\" style=\"animation-delay:" + (start + i) * 18 + "ms\">" + (ch === " " ? "&nbsp;" : ch) + "</span>";
      }).join("");
    };
    status.innerHTML = "<span class=\"connected\">" + hop(a, "", 0) + hop(b, "accent", a.length) + hop("!", "", a.length + b.length) + "</span>";
  }, dots.length * 380);
  setTimeout(function () {
    preview.classList.add("full");
  }, dots.length * 380 + 800);
  setTimeout(function () {
    location.href = project.url;
  }, dots.length * 380 + 800 + 1350);
}

function answer() {
  document.body.classList.remove("ringing");
}

wheel.addEventListener("pointerenter", answer);

wheel.addEventListener("pointerdown", function (e) {
  answer();
  if (busy || calling) return;
  const p = pointer(e);
  if (p.r < 0.27 || p.r > 0.49) return;
  let nearest = "1";
  for (const d in holes) {
    if (Math.hypot(p.x - holes[d][0], p.y - holes[d][1]) < Math.hypot(p.x - holes[nearest][0], p.y - holes[nearest][1])) {
      nearest = d;
    }
  }
  drag = {
    d: nearest,
    last: p.a,
    sum: 0
  };
  idle = false;
  light(nearest);
  wheel.setPointerCapture(e.pointerId);
});

wheel.addEventListener("pointermove", function (e) {
  const p = pointer(e);
  if (!drag) {
    if (!busy) {
      hover(holeAt(p));
    }
    return;
  }
  drag.sum += ((p.a - drag.last + 540) % 360) - 180;
  drag.last = p.a;
  if (!projects[drag.d]) {
    spin(Math.max(0, 5 * Math.tanh(drag.sum / 40)), 0);
    return;
  }
  spin(Math.min(Math.max(drag.sum, 0), distance(drag.d)), 0);
});

wheel.addEventListener("pointerleave", function () {
  if (!drag && !busy) {
    hover(null);
  }
});

function release() {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (!projects[d.d]) {
    refuse(d.d);
    return;
  }
  if (Math.abs(d.sum) < 3) {
    hint();
    return;
  }
  busy = true;
  if (turn >= distance(d.d) - 4) {
    connect(d.d);
  }
  letGo();
}

wheel.addEventListener("pointerup", release);
wheel.addEventListener("pointercancel", release);

document.addEventListener("keydown", answer);

mode.addEventListener("click", function () {
  document.body.classList.toggle("dark");
  try {
    localStorage.setItem("mode", document.body.classList.contains("dark") ? "dark" : "light");
  } catch (err) {}
});

try {
  if (localStorage.getItem("mode") === "dark") {
    document.body.classList.add("dark");
  }
} catch (err) {}

function drop(x, y) {
  const dot = document.createElement("span");
  dot.className = "trail " + shapes[trailN % shapes.length];
  dot.style.left = x + "px";
  dot.style.top = y + "px";
  dot.innerHTML = "<i></i>";
  dot.firstChild.style.background = palette[trailN % palette.length];
  trailN++;
  document.body.appendChild(dot);
  dot.addEventListener("animationend", function () {
    dot.remove();
  });
}

document.addEventListener("pointermove", function (e) {
  const size = 20;
  let gap = Math.hypot(e.clientX - trailX, e.clientY - trailY);
  if (gap > 200) {
    trailX = e.clientX;
    trailY = e.clientY;
    return;
  }
  while (gap >= size) {
    trailX += (e.clientX - trailX) / gap * size;
    trailY += (e.clientY - trailY) / gap * size;
    drop(trailX, trailY);
    gap -= size;
  }
});

setInterval(function () {
  if (!idle) return;
  tick++;
  root.style.setProperty("--accent", palette[tick % palette.length]);
}, 1800);

addEventListener("resize", fit);
document.fonts.ready.then(fit);
addEventListener("pageshow", function () {
  calling = false;
  preview.classList.remove("full", "show");
  brief.classList.remove("show");
  status.textContent = "";
  light(null);
  idle = true;
});
root.style.setProperty("--accent", palette[0]);
fit();

const callScreen = document.querySelector(".call-screen");
const lines = document.querySelectorAll(".caller-text .line");

function type(el, words, start) {
  words.split("").forEach(function (ch, i) {
    setTimeout(function () {
      el.textContent += ch;
    }, start + i * 70);
  });
  return start + words.length * 70;
}

const typed = type(lines[0], "fall 2026 is calling", 2600);
const prompted = type(lines[1], "answer the phone?", typed + 700);

setTimeout(function () {
  callScreen.classList.add("ready");
}, prompted);

function sprite(shape, color, size, ratio) {
  const pad = 10;
  const c = document.createElement("canvas");
  c.width = (size + pad * 2) * ratio;
  c.height = (size + pad * 2) * ratio;
  const ctx = c.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.translate(pad - 1000, pad);
  ctx.shadowColor = color;
  ctx.shadowBlur = 6 * ratio;
  ctx.shadowOffsetX = 1000 * ratio;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size;
  if (shape === "circle") {
    ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
  } else if (shape === "square") {
    ctx.rect(0, 0, s, s);
  } else if (shape === "triangle") {
    ctx.moveTo(s / 2, 0);
    ctx.lineTo(s, s);
    ctx.lineTo(0, s);
  } else if (shape === "diamond") {
    ctx.moveTo(s / 2, 0);
    ctx.lineTo(s, s / 2);
    ctx.lineTo(s / 2, s);
    ctx.lineTo(0, s / 2);
  } else {
    const star = [[50, 0], [61, 35], [98, 35], [68, 57], [79, 91], [50, 70], [21, 91], [32, 57], [2, 35], [39, 35]];
    star.forEach(function (p, i) {
      if (i === 0) {
        ctx.moveTo(p[0] * s / 100, p[1] * s / 100);
      } else {
        ctx.lineTo(p[0] * s / 100, p[1] * s / 100);
      }
    });
  }
  ctx.closePath();
  ctx.fill();
  return c;
}

function dissolve() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const size = 24;
  const box = size + 20;
  const canvas = document.createElement("canvas");
  canvas.className = "dissolve";
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);

  const sprites = [];
  shapes.forEach(function (shape) {
    palette.forEach(function (color) {
      sprites.push(sprite(shape, color, size, ratio));
    });
  });

  const bits = [];
  const reach = Math.hypot(innerWidth / 2, innerHeight / 2);
  for (let y = 0; y < innerHeight + 20; y += 20) {
    for (let x = 0; x < innerWidth + 20; x += 20) {
      const far = Math.hypot(x - innerWidth / 2, y - innerHeight / 2) / reach;
      bits.push({
        x: x + Math.random() * 8,
        y: y + Math.random() * 8,
        img: sprites[Math.floor(Math.random() * sprites.length)],
        grow: far * 0.6 + Math.random() * 0.12,
        fade: 0.8 + far * 1.1 + Math.random() * 0.5
      });
    }
  }

  const start = performance.now();
  function frame(now) {
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    bits.forEach(function (b) {
      if (t < b.grow) return;
      let scale = Math.min(1, (t - b.grow) / 0.22);
      let alpha = 1;
      if (t > b.fade) {
        alpha = 1 - (t - b.fade) / 0.6;
        if (alpha <= 0) return;
        scale = scale * (0.5 + alpha * 0.5);
      }
      const w = box * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(b.img, b.x - w / 2, b.y - w / 2, w, w);
    });
    if (t < 3.1) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  }
  requestAnimationFrame(frame);
}

function pickUp() {
  if (!callScreen.classList.contains("ready")) return;
  dissolve();
  document.body.classList.remove("waiting");
  callScreen.classList.add("answered");
  answer();
}

document.querySelector(".caller").addEventListener("click", pickUp);
document.querySelector(".caller-text").addEventListener("click", pickUp);
