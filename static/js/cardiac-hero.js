// A single sheet holds three neighboring short-axis slices, then an echo cine.
// Each band has 30 frames in six columns. No video controls or audio are needed.
(() => {
  const scene = document.querySelector(".cardiac-scene");
  if (!scene) return;
  const canvas = scene.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const toggle = document.querySelector(".cardiac-motion");
  const title = document.querySelector(".paper-title");
  const sheet = new Image();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  let w, h, scale, x, y, compact;
  let time = 0, previous = 0, request = 0;
  let visible = true, paused = reduced.matches;

  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fill();
  }

  function stroke(path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }

  function frame(band, phase, crop, left, top, size) {
    const i = Math.floor(phase * 30) % 30;
    const sx = (i % 6) * 112 + crop;
    const sy = (band * 5 + Math.floor(i / 6)) * 112 + crop;
    const side = 112 - crop * 2;
    ctx.drawImage(sheet, sx, sy, side, side, left, top, size, size);
  }

  // Draw parallel cine planes in oblique projection, back to front.
  const plane = new Path2D("M-85 -98 H85 Q98 -98 98 -85 V85 Q98 98 85 98 H-85 Q-98 98 -98 85 V-85 Q-98 -98 -85 -98Z");
  function mri(phase) {
    const spacing = 34 + 3 * Math.sin(time * .84);
    for (let layer = -1; layer <= 1; layer++) {
      ctx.save();
      ctx.translate(layer * spacing, layer * 15);
      ctx.transform(.78, -.19 + .025 * Math.sin(time * .73), 0, .95, 0, 0);
      ctx.globalAlpha = [.27, .49, .85][layer + 1];
      stroke(plane, "#ed819f", 7);
      stroke(plane, "white", 5);
      ctx.clip(plane);
      frame(layer + 1, phase, 8, -98, -98, 196);
      // A band of light travels across all three slices.
      const pos = 130 * Math.sin(time * .76 - .13 * layer);
      const light = ctx.createLinearGradient(pos - 35, 0, pos + 15, 0);
      light.addColorStop(0, "#ffffff00");
      light.addColorStop(.67, "#fff6f63d");
      light.addColorStop(.69, "#ffffffaa");
      light.addColorStop(.73, "#ffffff17");
      light.addColorStop(1, "#ffffff00");
      ctx.fillStyle = light;
      ctx.fillRect(-98, -98, 196, 196);
      ctx.restore();
    }
  }

  function echo(phase) {
    ctx.save();
    ctx.rotate(.09 + .03 * Math.cos(time * .73));
    ctx.translate(0, -105);
    const axis = Math.PI / 2;
    const edge = .586;
    function arc(radius, spread) {
      const path = new Path2D();
      path.arc(0, 0, radius, axis - spread, axis + spread);
      return path;
    }
    const sector = arc(200, edge);
    sector.arc(0, 0, 8, axis + edge, axis - edge, true);
    sector.closePath();
    stroke(sector, "#7e9ee8", 6);
    stroke(sector, "#fff", 4);
    ctx.save();
    ctx.clip(sector);
    ctx.globalAlpha = .81;
    frame(3, phase, 0, -112, -14, 224);
    for (let r = 40; r < 200; r += 40) stroke(arc(r, edge), "#ffffff38", .9);
    ctx.rotate(edge * Math.sin(time * 1.14));
    const beam = new Path2D();
    beam.moveTo(0, 0);
    beam.arc(0, 0, 202, axis - .12, axis);
    ctx.fillStyle = "#b3eaff33";
    ctx.fill(beam);
    ctx.fillStyle = "#d8fcffbb";
    ctx.fillRect(-.7, 0, 1.4, 202);
    ctx.restore();

    stroke(arc(211, edge + .035), "#6684e5b0", 1.25);
    ctx.setLineDash([1.2, 5]);
    stroke(arc(220, edge + .05), "#7d80daaa", 2);
    ctx.setLineDash([]);
    dot(0, 0, 10, "#95b0ff55");
    dot(0, 0, 5, "#6985ee");
    dot(0, 0, 2.5, "white");
    ctx.restore();
  }

  function scan(right, phase) {
    ctx.save();
    const angle = time * .7 + (right ? 2.1 : 0);
    const color = right ? "#6489ec" : "#e96e93";
    ctx.translate(right ? w - x : x, y + scale * Math.sin(angle) * 5);
    ctx.scale(scale, scale);

    // Fine orbital marks around each scan, with an open center for the anatomy.
    ctx.save();
    ctx.rotate(angle * .32);
    const ring = new Path2D();
    ring.arc(0, 0, 154, 0, tau);
    stroke(ring, color + "38", 1);
    ctx.setLineDash([1, 8]);
    stroke(ring, color + "85", 2);
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const a = angle * .32 + i * 2.4;
      const r = i % 2 ? 174 : 154;
      const px = r * Math.cos(a), py = r * Math.sin(a);
      dot(px, py, 8, color + "22");
      dot(px, py, 3.3, color + "cc");
    }
    if (right) echo(phase);
    else mri(phase);
    ctx.restore();
  }

  // Decorative pulse and flowing dotted contours fade out before the text.
  const signal = new Path2D("M-1200 0 H-80 C-70 0 -70 -12 -62 -12 S-54 0 -44 0 H-20 L-11 9 L0 -57 L11 29 L21 0 H39 C57 0 55 -19 73 -19 S92 0 109 0 H1200");
  function waves(right, phase) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(right ? w / 2 : 0, 0, w / 2, h);
    ctx.clip();
    const sign = right ? -1 : 1;
    const color = right ? "#547dea" : "#e55980";
    const unit = Math.min(w / 1350, 1.22);
    const lift = Math.min(20, Math.max(0, (w - 1100) / 8));
    ctx.translate(right ? w - x : x, h - 79 - lift);
    ctx.scale(unit, Math.min(unit, .89));
    ctx.lineCap = "round";
    for (let i = 0; i < 13; i++) {
      const line = new Path2D();
      const offset = time * .74 - i * .105;
      for (let p = -x / unit - 8; p <= (w * .38 - x) / unit + 8; p += 8) {
        const height = 4 * i + 25 * Math.sin(p * .014 + offset)
          + 21 * Math.cos(p * .009 - offset) - p * .055 - 13 + lift * .65;
        line.lineTo(sign * p, height);
      }
      ctx.setLineDash(i % 4 ? [0, 6] : []);
      stroke(line, color + (i % 4 ? "48" : "2b"), i % 4 ? 1.8 : 1);
    }
    ctx.setLineDash([]);
    stroke(signal, "#ffffffbb", 4);
    stroke(signal, color + "99", 1.7);
    ctx.setLineDash([84, 2600]);
    ctx.lineDashOffset = 84 - (phase * 780 + 980);
    stroke(signal, color, 2.7);
    ctx.restore();
  }

  function paint() {
    const phase = (time / 1.8) % 1;
    ctx.clearRect(0, 0, w, h);
    if (!compact) {
      waves(false, phase);
      waves(true, phase);
    }
    scan(false, phase);
    scan(true, phase);
  }

  function resize() {
    w = scene.clientWidth;
    h = scene.clientHeight;
    if (!w || !h) return;
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    compact = w <= 760;
    if (compact) {
      scale = Math.min(.35, w / 1190);
      x = w * .13;
      y = 57;
    } else {
      x = Math.min(w * .18, Math.max(w * .112, Math.min(w * .135, 164), (w - 1760) / 2 + 200));
      scale = Math.min(1.02, w / 1620);
      // Fit beside or above each rendered line, even after font substitution.
      const bounds = scene.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(title);
      for (const line of text.getClientRects()) {
        if (!line.width) continue;
        const gap = Math.min(line.left - bounds.left, bounds.right - line.right);
        const beside = (gap - x - 22) / 135;
        const above = (line.top - bounds.top - 12) / 340;
        scale = Math.min(scale, Math.max(beside, above));
      }
      y = 180 * scale;
    }
    paint();
  }

  function tick(now) {
    request = requestAnimationFrame(tick);
    if (now - previous < 1000 / 30 - 1) return;
    if (previous) time += Math.min(now - previous, 100) / 1000;
    previous = now;
    paint();
  }

  function sync() {
    cancelAnimationFrame(request);
    previous = 0;
    if (!paused && visible && !document.hidden) request = requestAnimationFrame(tick);
    const label = paused ? "Play background animation" : "Pause background animation";
    toggle.classList.toggle("is-paused", paused);
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
  }

  sheet.onload = () => {
    resize();
    new ResizeObserver(resize).observe(scene);
    document.fonts.ready.then(resize);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(scene);
    toggle.addEventListener("click", () => {
      paused = !paused;
      sync();
    });
    reduced.addEventListener("change", () => {
      paused = reduced.matches;
      sync();
    });
    document.addEventListener("visibilitychange", sync);
    sync();
    toggle.hidden = false;
  };
  sheet.src = "static/images/cardiac-cycles.webp";
})();
