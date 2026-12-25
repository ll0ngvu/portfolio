/* Minimal stand-in for the parts of p5.js (v1.11) that the flow field uses, so the
   ~300 KB library is not downloaded. Noise is p5's own algorithm and seeding. */
(function () {
  if (window.p5) return;
  var SIZE = 4095, TWO_PI = Math.PI * 2;
  function p5(sketch, node) {
    var p = this, perlin = null, octaves = 4, falloff = 0.5, canvas, ctx, density = 1;
    var looping = true, running = false, raf = 0, removed = false;
    p.TWO_PI = TWO_PI;
    p.width = p.height = 0;
    function sc(i) { return 0.5 * (1 - Math.cos(i * Math.PI)); }
    p.noiseSeed = function (s) {
      var m = 4294967296, v = s >>> 0;
      perlin = new Array(SIZE + 1);
      for (var i = 0; i < SIZE + 1; i++) { v = (1664525 * v + 1013904223) % m; perlin[i] = v / m; }
    };
    p.noiseDetail = function (o, f) { if (o > 0) octaves = o; if (f > 0) falloff = f; };
    p.noise = function (x, y, z) {
      y = y || 0; z = z || 0;
      if (!perlin) { perlin = new Array(SIZE + 1); for (var k = 0; k < SIZE + 1; k++) perlin[k] = Math.random(); }
      if (x < 0) x = -x; if (y < 0) y = -y; if (z < 0) z = -z;
      var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      var xf = x - xi, yf = y - yi, zf = z - zi, r = 0, a = 0.5;
      for (var o = 0; o < octaves; o++) {
        var of = xi + (yi << 4) + (zi << 8), rx = sc(xf), ry = sc(yf);
        var n1 = perlin[of & SIZE]; n1 += rx * (perlin[(of + 1) & SIZE] - n1);
        var n2 = perlin[(of + 16) & SIZE]; n2 += rx * (perlin[(of + 17) & SIZE] - n2);
        n1 += ry * (n2 - n1);
        of += 256;
        n2 = perlin[of & SIZE]; n2 += rx * (perlin[(of + 1) & SIZE] - n2);
        var n3 = perlin[(of + 16) & SIZE]; n3 += rx * (perlin[(of + 17) & SIZE] - n3);
        n2 += ry * (n3 - n2);
        n1 += sc(zf) * (n2 - n1);
        r += n1 * a; a *= falloff;
        xi <<= 1; xf *= 2; yi <<= 1; yf *= 2; zi <<= 1; zf *= 2;
        if (xf >= 1) { xi++; xf--; } if (yf >= 1) { yi++; yf--; } if (zf >= 1) { zi++; zf--; }
      }
      return r;
    };
    p.pixelDensity = function (d) { density = d; };
    function size(w, h) {
      p.width = w; p.height = h;
      canvas.width = Math.round(w * density); canvas.height = Math.round(h * density);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(density, 0, 0, density, 0, 0);
    }
    p.createCanvas = function (w, h) {
      canvas = document.createElement('canvas');
      ctx = canvas.getContext('2d');
      p.drawingContext = ctx;
      size(w, h);
      node.appendChild(canvas);
      return { elt: canvas };
    };
    p.resizeCanvas = function (w, h) { size(w, h); };
    p.clear = function () {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore();
    };
    function tick() {
      raf = 0;
      if (!looping || removed) { running = false; return; }
      if (p.draw) p.draw();
      raf = requestAnimationFrame(tick);
    }
    p.loop = function () { looping = true; if (!running && !removed) { running = true; raf = requestAnimationFrame(tick); } };
    p.noLoop = function () { looping = false; running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    p.remove = function () { removed = true; p.noLoop(); if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas); };
    sketch(p);
    if (p.setup) p.setup();

  }
  window.p5 = p5;
})();
/* Perlin noise flow field that reacts to the cursor.
   Use: <div id="flow-sketch"></div> plus this script. It loads p5.js itself.
   Your settings are in the block just below. */
// ===== YOUR SETTINGS =====
// To change the look, replace this whole block with "Copy settings" from the playground.
window.FLOW_OPTIONS = {
  "mode": "attract",
  "particles": 24000,
  "trail": 500,
  "speed": 1.5,
  "width": 1,
  "opacity": 0.4,
  "noiseScale": 0.0024,
  "curl": 3,
  "drift": 1.5,
  "radius": 200,
  "pull": 1,
  "strength": 1,
  "colors": ["#4fd1a5", "#6ec6ff", "#a78bfa", "#f9a8d4"],
  "lightColors": ["#a80f2b", "#8e0c24", "#c4122f", "#6d0a1d"]
};
// ===== END OF SETTINGS =====

(function () {
  if (window.flowSketchLoaded) return;
  window.flowSketchLoaded = true;
  var P5_URL = 'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.3/p5.min.js';
  var DEFAULTS = {
    mode: 'attract',     // 'bend' | 'vortex' | 'repel' | 'attract' | 'wake'
    particles: 20100,     // scaled down automatically on small screens
    trail: 500,          // frames a trail lasts; 2000 or more never fades
    speed: 2.5,
    width: 1,          // line thickness, px
    opacity: 0.4,        // low values build up softly
    noiseScale: 0.0022,  // bigger means tighter swirls
    curl: 3,             // how far the noise can turn a line
    drift: 1.3,          // how fast the field itself changes
    radius: 200,         // reach of the cursor, px
    pull: 1,           // how fast lines rush to the cursor in 'attract'
    strength: 1,         // 0 to 2
    colors: ['#4fd1a5', '#6ec6ff', '#a78bfa', '#f9a8d4'],
    theme: 'auto',       // 'auto' | 'light' | 'dark'
    seed: 7
  };

  function mountFlow(el, userOptions) {
    var o = Object.assign({}, DEFAULTS, userOptions || {});
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    var cleanups = [];
    var instance = new p5(function (p) {
      var CELL = 8;
      var W, H, ctx, cnv, cols, rows, fieldX, fieldY;
      var parts = [], ripples = [], z = 0, frame = 0, dark = true, visible = true;
      var m = { x: 0, y: 0, vx: 0, vy: 0, on: false };

      function detectTheme() {
        var was = dark;
        if (o.theme !== 'auto') dark = o.theme === 'dark';
        else {
          var found = false;
          for (var n = el; n && !found; n = n.parentElement) {
            var c = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
            if (c && (c.length < 4 || +c[3] > 0.5)) {
              dark = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 128;
              found = true;
            }
          }
          if (!found) dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return was !== dark;
      }

      function spawn(q) {
        q.x = Math.random() * W;
        q.y = Math.random() * H;
        q.life = 60 + Math.random() * 340;
        return q;
      }

      function resizeList() {
        // fewer lines on small screens
        var size = Math.min(1, Math.max(0.08, W * H / 660000));
        var n = Math.round(o.particles * size);
        while (parts.length < n) parts.push(spawn({}));
        parts.length = n;
      }

      function updateField(first, stride) {
        var s = o.noiseScale;
        for (var j = first; j < rows; j += stride) {
          for (var i = 0; i < cols; i++) {
            var a = p.noise(i * CELL * s, j * CELL * s, z) * p.TWO_PI * o.curl * 2;
            fieldX[j * cols + i] = Math.cos(a);
            fieldY[j * cols + i] = Math.sin(a);
          }
        }
      }

      function build() {
        W = p.width; H = p.height;
        cols = Math.ceil(W / CELL) + 2; rows = Math.ceil(H / CELL) + 2;
        fieldX = new Float32Array(cols * rows);
        fieldY = new Float32Array(cols * rows);
        updateField(0, 1);
        parts = [];
        resizeList();
        p.clear();
      }

      // Fading the whole picture in steps makes it pulse. Instead, every frame
      // fades a different scattering of pixels, so overall brightness stays level.
      var masks = {};
      // Each pixel also takes its occasional stronger fade (which clears faint
      // leftovers) at its own time, so those never arrive all together.
      function mask(every, phase) {
        var key = every + ':' + phase;
        if (masks[key]) return masks[key];
        var size = 128, c = document.createElement('canvas');
        c.width = c.height = size;
        var g = c.getContext('2d'), img = g.createImageData(size, size), seed = 12345;
        for (var i = 0; i < size * size; i++) {
          seed = (seed * 16807) % 2147483647; // same scatter for every phase
          var slot = seed % (every * 6);
          if (slot % every === phase % every) img.data[i * 4 + 3] = slot === phase ? 56 : 18;
        }
        g.putImageData(img, 0, 0);
        return (masks[key] = ctx.createPattern(c, 'repeat'));
      }

      function fade() {
        if (o.trail >= 2000) return;
        var every = Math.max(1, Math.round(o.trail / 40));
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0); // one mask pixel per screen pixel
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        if (o.trail < 40) ctx.fillStyle = 'rgba(0,0,0,' + Math.min(0.5, 3 / o.trail) + ')';
        else ctx.fillStyle = mask(every, frame % (every * 6));
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.restore();
      }

      // Rub out what is under the cursor, so the gap the lines flow around stays open.
      function hollow() {
        if (!m.on || (o.mode !== 'bend' && o.mode !== 'repel') || o.strength <= 0) return;
        var R = o.radius * 0.25;
        var g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, R);
        g.addColorStop(0, 'rgba(0,0,0,' + Math.min(1, 0.35 * o.strength) + ')');
        g.addColorStop(0.65, 'rgba(0,0,0,' + Math.min(1, 0.2 * o.strength) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(m.x - R, m.y - R, R * 2, R * 2);
        ctx.globalCompositeOperation = 'source-over';
      }

      function step() {
        frame++;
        z += 0.0015 * o.drift;
        if (o.drift > 0) updateField(frame % 6, 6);
        fade();
        hollow();

        var colors = (dark ? o.colors : o.lightColors) || o.colors;
        var R = o.radius * 0.25, reach = o.radius * o.radius * 1.6, s = o.strength;
        var on = m.on && s > 0;

        // One path per colour, drawn straight onto the context: no per-frame Path2D or array objects to collect.
        ctx.lineCap = 'butt';
        ctx.lineWidth = o.width;
        ctx.globalAlpha = o.opacity;
        for (var ci = 0; ci < colors.length; ci++) {
        ctx.beginPath();
        for (var i = ci; i < parts.length; i += colors.length) {
          var q = parts[i];
          var gx = q.x / CELL, gy = q.y / CELL, ix = gx | 0, iy = gy | 0;
          var fx = gx - ix, fy = gy - iy, k = iy * cols + ix, l = k + cols;
          var wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, wd = fx * fy;
          var ux = fieldX[k] * wa + fieldX[k + 1] * wb + fieldX[l] * wc + fieldX[l + 1] * wd;
          var uy = fieldY[k] * wa + fieldY[k + 1] * wb + fieldY[l] * wc + fieldY[l + 1] * wd;
          var vx = ux, vy = uy, boost = 1;

          if (on) {
            var dx = q.x - m.x, dy = q.y - m.y, d2 = dx * dx + dy * dy;
            if (d2 < reach * 2) {
              var d = Math.sqrt(d2) || 1, ex = dx / d, ey = dy / d;
              var near = Math.max(0, 1 - d / (o.radius * 1.6));
              var blend = Math.min(1, near * near * 2.5 * s);
              var side = ux * -ey + uy * ex >= 0 ? 1 : -1;
              if (o.mode === 'bend') {
                // like water flowing past a round rock
                var f = Math.min(1, R * R / (d2 || 1)) * s;
                var dot = ux * ex + uy * ey;
                vx += f * (ux - 2 * dot * ex) - ey * side * f * 1.2;
                vy += f * (uy - 2 * dot * ey) + ex * side * f * 1.2;
                if (d < R * s) { q.x += ex * (R * s - d) * 0.25; q.y += ey * (R * s - d) * 0.25; }
              } else if (o.mode === 'vortex') {
                vx += (-ey - ex * 0.15 - vx) * blend; vy += (ex - ey * 0.15 - vy) * blend;
              } else if (o.mode === 'repel') {
                vx += ex * blend * 3; vy += ey * blend * 3;
              } else if (o.mode === 'attract') {
                var close = Math.max(0, 1 - d / o.radius);
                var grip = Math.min(1, Math.sqrt(close) * 0.9 * s); // turns hard, even from far out
                vx += (-ex - ey * 0.3 - vx) * grip; vy += (-ey + ex * 0.3 - vy) * grip;
                boost = 1 + o.pull * grip * (0.4 + close);
                // run the last stretch straight in, so lines finish on the pointer's tip,
                // then start again nearby so the stream never runs dry
                if (d <= o.speed * boost + 2) {
                  ctx.moveTo(q.x, q.y);
                  ctx.lineTo(m.x, m.y);
                  var a = Math.random() * 6.283, rr = o.radius * (0.3 + 0.7 * Math.random());
                  q.x = Math.min(W - 1, Math.max(0, m.x + Math.cos(a) * rr));
                  q.y = Math.min(H - 1, Math.max(0, m.y + Math.sin(a) * rr));
                  continue;
                }
                var straight = Math.max(0, 1 - d / 40);
                vx += (-ex - vx) * straight; vy += (-ey - vy) * straight;
              } else { // wake
                vx += m.vx * blend * 0.25; vy += m.vy * blend * 0.25;
              }
            }
          }
          for (var j = 0; j < ripples.length; j++) {
            var r = ripples[j];
            var rx = q.x - r.x, ry = q.y - r.y, rd = Math.sqrt(rx * rx + ry * ry) || 1;
            var band = Math.max(0, 1 - Math.abs(rd - r.size) / 35) * r.life;
            vx += rx / rd * band * 3; vy += ry / rd * band * 3;
          }

          var x = q.x + vx * o.speed * boost, y = q.y + vy * o.speed * boost;
          if (--q.life < 0 || x < 0 || y < 0 || x >= W || y >= H) { spawn(q); continue; }
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(x, y);
          q.x = x; q.y = y;
        }
        ctx.strokeStyle = colors[ci];
        ctx.stroke();
        }
        ctx.globalAlpha = 1;

        for (var n = ripples.length - 1; n >= 0; n--) {
          ripples[n].size += 7; ripples[n].life *= 0.95;
          if (ripples[n].life < 0.05) ripples.splice(n, 1);
        }
        m.vx *= 0.9; m.vy *= 0.9;
      }

      function still() {
        p.clear();
        for (var i = 0; i < Math.min(o.trail, 250); i++) step();
      }

      function applyMotion() {
        if (reduced.matches) { p.noLoop(); still(); }
        else if (visible) p.loop();
        else p.noLoop();
      }

      function pointer(e) {
        var b = cnv.elt.getBoundingClientRect();
        var x = e.clientX - b.left, y = e.clientY - b.top;
        if (m.on) { m.vx = m.vx * 0.5 + (x - m.x) * 0.5; m.vy = m.vy * 0.5 + (y - m.y) * 0.5; }
        m.x = x; m.y = y; m.on = true;
      }

      p.setup = function () {
        p.noiseSeed(o.seed);
        p.noiseDetail(3, 0.5);
        p.pixelDensity(Math.min(1.5, window.devicePixelRatio || 1));
        cnv = p.createCanvas(el.clientWidth || 800, el.clientHeight || 500);
        cnv.elt.style.display = 'block';
        cnv.elt.style.touchAction = 'pan-y';
        cnv.elt.setAttribute('role', 'img');
        cnv.elt.setAttribute('aria-label', 'Flowing Perlin noise lines that react to your cursor');
        ctx = p.drawingContext;
        cnv.elt.addEventListener('pointermove', pointer);
        cnv.elt.addEventListener('pointerdown', function (e) {
          m.on = false; pointer(e);
          if (!reduced.matches) ripples.push({ x: m.x, y: m.y, size: 0, life: 1 });
        });
        ['pointerleave', 'pointercancel'].forEach(function (n) {
          cnv.elt.addEventListener(n, function () { m.on = false; });
        });
        cnv.elt.addEventListener('pointerup', function (e) {
          if (e.pointerType !== 'mouse') m.on = false;
        });
        detectTheme();
        build();

        var sizes = new ResizeObserver(function () {
          var w = el.clientWidth, h = el.clientHeight;
          if (!w || !h || (w === p.width && h === p.height)) return;
          p.resizeCanvas(w, h);
          build();
          if (reduced.matches) still();
        });
        sizes.observe(el);
        var seen = new IntersectionObserver(function (entries) {
          visible = entries[entries.length - 1].isIntersecting;
          applyMotion();
        });
        seen.observe(el);
        var retheme = function () {
          setTimeout(function () {
            if (detectTheme()) { p.clear(); if (reduced.matches) still(); }
          }, 60);
        };
        var mo = new MutationObserver(retheme);
        [document.documentElement, document.body].forEach(function (n) {
          mo.observe(n, { attributes: true });
        });
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);
        reduced.addEventListener('change', applyMotion);
        cleanups.push(function () {
          sizes.disconnect(); seen.disconnect(); mo.disconnect();
          window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', retheme);
          reduced.removeEventListener('change', applyMotion);
        });

        p.update = function (next) {
          var recolor = next.colors && String(next.colors) !== String(o.colors);
          var refield = ['noiseScale', 'curl'].some(function (k) { return next[k] !== undefined && next[k] !== o[k]; });
          Object.assign(o, next);
          resizeList();
          if (detectTheme() || recolor || refield) p.clear();
          if (refield) updateField(0, 1);
          if (reduced.matches) still();
        };
        p.restart = function (seed) {
          if (seed !== undefined) { o.seed = seed; p.noiseSeed(seed); }
          build();
          if (reduced.matches) still();
        };
        applyMotion();
      };

      p.draw = function () {
        if (!reduced.matches) step();
      };
    }, el);

    instance.dispose = function () {
      cleanups.forEach(function (f) { f(); });
      instance.remove();
    };
    return instance;
  }

  window.mountFlow = mountFlow;

  // Sites that swap pages without reloading (such as Astro's ClientRouter)
  // need the sketch started and stopped on each visit.
  var current = null;
  function boot() {
    var el = document.getElementById('flow-sketch');
    if (!el || (current && current.el === el)) return;
    if (!window.p5) {
      if (!document.querySelector('script[data-flow-p5]')) {
        var tag = document.createElement('script');
        tag.src = P5_URL;
        tag.setAttribute('data-flow-p5', '');
        tag.onload = boot;
        document.head.appendChild(tag);
      }
      return;
    }
    stop();
    current = { el: el, sketch: mountFlow(el, window.FLOW_OPTIONS) };
  }
  function stop() {
    if (current) current.sketch.dispose();
    current = null;
  }
  document.addEventListener('astro:before-swap', stop);
  document.addEventListener('astro:page-load', boot);
  boot();
})();
