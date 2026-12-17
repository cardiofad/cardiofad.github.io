// An enlarged, continuous relief from the short-axis cardiac cine.
// The lossless map stores 25 smoothed phases as 5 x 5 tiles of 56 x 56 samples.
(() => {
  const scene = document.querySelector(".cardiac-scene");
  if (!scene) return;
  const canvas = scene.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const toggle = scene.parentElement.querySelector(".cardiac-motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sheet = new Image();
  const side = 56, phases = 25, levels = 26;
  const pixels = side * side;
  const samples = new Float32Array(pixels * phases);
  const field = new Float32Array(pixels);
  const relief = document.createElement("canvas");
  const surface = relief.getContext("2d");
  let width, height, cols, rows, values, colors, tint;
  let time = 0, previous = 0, request = 0;
  let paused = reduced.matches, visible = true;

  function readPhases() {
    relief.width = sheet.naturalWidth;
    relief.height = sheet.naturalHeight;
    surface.drawImage(sheet, 0, 0);
    const data = surface.getImageData(0, 0, relief.width, relief.height).data;
    for (let i = 0; i < phases; i++) {
      const start = side * (i % 5 + Math.floor(i / 5) * relief.width);
      for (let y = 0; y < side; y++) {
        for (let x = 0; x < side; x++) {
          samples[i * pixels + y * side + x] = data[(start + y * relief.width + x) * 4] / 255;
        }
      }
    }
  }

  // Cubic interpolation preserves the curved boundaries when enlarged.
  function cubic(a, b, c, d, t) {
    return b + .5 * t * (c - a + t * (2*a - 5*b + 4*c - d + t * (3*(b - c) + d - a)));
  }

  function row(i, t) {
    return cubic(field[i - 1], field[i], field[i + 1], field[i + 2], t);
  }

  function sample(x, y) {
    x = Math.max(1, Math.min(side - 3, x));
    y = Math.max(1, Math.min(side - 3, y));
    const u = Math.floor(x), v = Math.floor(y);
    const i = v * side + u, t = x - u;
    return cubic(row(i - side, t), row(i, t), row(i + side, t), row(i + 2 * side, t), y - v);
  }

  function project() {
    const phase = (time / 5.8 % 1) * phases;
    const first = Math.floor(phase);
    const a = ((first + phases - 1) % phases) * pixels, b = first * pixels;
    const c = ((first + 1) % phases) * pixels, d = ((first + 2) % phases) * pixels;
    for (let i = 0; i < pixels; i++) {
      field[i] = cubic(samples[a+i], samples[b+i], samples[c+i], samples[d+i], phase - first);
    }

    // One oblique view across all widths. Portrait screens show a closer crop.
    const portrait = Math.max(0, 1 - width / 1060);
    const zoom = Math.max(width / 40, height / 33);
    const angle = .15 + .018 * Math.sin(time * .26);
    const dx = Math.cos(angle) / zoom, dy = Math.sin(angle) / zoom;
    const ox = Math.max(22.7 + portrait * 9, 21.7 + .085 * height / zoom) + .34 * Math.sin(time * .31);
    const oy = 25.1 + .36 * Math.cos(time * .25);
    for (let j = 0; j < rows; j++) {
      const y = (j / (rows - 1) - .5) * height;
      for (let i = 0; i < cols; i++) {
        const x = (i / (cols - 1) - .5) * width;
        values[j * cols + i] = sample(ox + dx*x + dy*y, oy + dx*y - dy*x);
      }
    }
  }

  // Shade differences in local slope, with a soft pearlescent highlight.
  function shade() {
    const data = colors.data;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const v = values[i];
        const sx = values[x === cols - 1 ? i : i + 1] - values[x ? i - 1 : i];
        const sy = values[y === rows - 1 ? i : i + cols] - values[y ? i - cols : i];
        const normal = Math.tanh(10 * (sy + .74 * sx));
        const glow = Math.cos(10 * v - time * .44 + x / cols * 2);
        const light = normal * 27 + glow * 7;
        const hue = Math.sin(v * 6 + y / rows * 3.2 + .23 * time);
        data[i*4] = 208 + v*12 + light + hue * 12;
        data[i*4 + 1] = 224 - v*4 + light - hue * 4;
        data[i*4 + 2] = 240 + v*3 + light * .51;
        data[i*4 + 3] = 255;
      }
    }
    surface.putImageData(colors, 0, 0);
    ctx.drawImage(relief, 0, 0, width, height);
  }

  // March each grid cell once. Only intersect the levels that cross it.
  function contours() {
    const lines = [new Path2D(), new Path2D()];
    const dx = width / (cols - 1), dy = height / (rows - 1);
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const k = j * cols + i;
        const a = values[k], b = values[k + 1];
        const c = values[k + cols + 1], d = values[k + cols];
        const start = Math.floor(Math.min(a, b, c, d) * levels) + 1;
        const end = Math.max(a, b, c, d) * levels;
        for (let n = start; n <= end; n++) {
          const path = lines[n % 5 === 0 ? 1 : 0];
          const t = n / levels;
          let open = false;
          function point(x, y) {
            if (open) path.lineTo(x * dx, y * dy);
            else path.moveTo(x * dx, y * dy);
            open = !open;
          }
          if ((a < t) !== (b < t)) point(i + (t - a) / (b - a), j);
          if ((b < t) !== (c < t)) point(i + 1, j + (t - b) / (c - b));
          if ((c < t) !== (d < t)) point(i + (t - d) / (c - d), j + 1);
          if ((d < t) !== (a < t)) point(i, j + (t - a) / (d - a));
        }
      }
    }
    ctx.lineCap = "round";
    lines.forEach((path, accent) => {
      ctx.save();
      ctx.translate(0, accent ? 2.1 : 1.1);
      ctx.strokeStyle = tint;
      ctx.lineWidth = accent ? 1.45 : .9;
      ctx.stroke(path);
      ctx.restore();
      ctx.strokeStyle = accent ? "#fffffff0" : "#ffffffa1";
      ctx.lineWidth = accent ? 2.1 : 1.1;
      ctx.stroke(path);
    });
  }

  // A small tangent mark at each sampling point follows the local isoline.
  function hatching() {
    const grid = new Path2D();
    const step = Math.max(width < 720 ? 15 : 18, width / (cols - 1), height / (rows - 1)) + .1;
    for (let y = step / 2; y < height - step / 2; y += step) {
      for (let x = step / 2; x < width - step / 2; x += step) {
        const i = Math.round(y / height * (rows - 1)) * cols + Math.round(x / width * (cols - 1));
        const dx = values[i + cols] - values[i - cols];
        const dy = values[i - 1] - values[i + 1];
        const size = 3.6 / Math.sqrt(.002 + dx*dx + dy*dy);
        grid.moveTo(x - size*dx, y - size*dy);
        grid.lineTo(x + size*dx, y + size*dy);
      }
    }
    ctx.strokeStyle = "#50729855";
    ctx.lineWidth = 1.15;
    ctx.stroke(grid);
  }

  function paint() {
    project();
    shade();
    contours();
    hatching();
  }

  function resize() {
    width = scene.clientWidth;
    height = scene.clientHeight;
    if (!width || !height) return;
    const density = Math.min(devicePixelRatio || 1, 2, 3600 / width);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    const step = Math.max(4, width / 216);
    cols = relief.width = Math.ceil(width / step) + 1;
    rows = relief.height = Math.ceil(height / step) + 1;
    colors = surface.createImageData(cols, rows);
    values = new Float32Array(cols * rows);
    tint = ctx.createLinearGradient(0, 0, width, height);
    tint.addColorStop(0, "#4773937a");
    tint.addColorStop(.48, "#68779966");
    tint.addColorStop(1, "#5863a480");
    paint();
  }

  function tick(now) {
    request = requestAnimationFrame(tick);
    if (now - previous < 1000 / 24 - 1) return;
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
    try {
      readPhases();
    } catch (error) {
      // Browsers may restrict pixel access when opened directly from disk.
      if (error.name === "SecurityError") return;
      throw error;
    }
    new ResizeObserver(resize).observe(scene);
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
    resize();
    sync();
    toggle.hidden = false;
  };
  sheet.src = "static/images/cardio-field.webp";
})();
