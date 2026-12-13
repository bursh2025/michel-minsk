// Coordinates refer to the 1280 × 720 restaurant photo. All transient surfaces
// and real garnish cutouts live in one 800 × 2380 WebP atlas.
const fragments = [
  [521,363,54,46], [575,410,62,47], [564,326,50,45], [641,390,32,49],
  [487,391,40,49], [532,439,26,51], [747,431,31,37], [784,561,34,41],
  [698,575,51,39], [814,235,48,38], [852,225,59,44], [640,349,75,38],
  [786,353,75,118], [476,419,41,38], [833,290,43,34], [690,367,21,24],
  [784,274,27,25], [629,373,22,22], [730,338,18,23], [760,389,20,23],
  [703,326,37,29], [485,405,21,23], [812,341,32,23], [542,416,17,21],
];

export function ease(t: number, start: number, end: number) {
  const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

function flight(t: number, lag = 0) {
  // The lightest pieces leave first and land last. The same curves play in reverse.
  return ease(t, .228 + lag, .462 + lag * .45) - ease(t, .566 - lag * .45, .758 - lag);
}

export function createToast(stack: HTMLElement, invalidate: () => void) {
  const porcelain = stack.parentElement!.querySelector<HTMLElement>('.porcelain')!;
  const patch = document.createElement('span');
  patch.className = 'plate-patch';
  patch.hidden = true;
  porcelain.appendChild(patch);
  let ready = false;
  let loading = false;
  const image = new Image();
  function load() {
    if (loading) return;
    loading = true;
    image.fetchPriority = 'low';
    image.src = stack.dataset.textures!;
    image.decode().then(() => {
      stack.parentElement!.style.setProperty('--textures', `url("${image.src}")`);
      ready = true;
      invalidate();
    }).catch(() => { loading = false; }); // Leave the complete photograph in place on error.
  }

  function sprite(u: number, v: number, w: number, h: number, x: number, y: number, width: number, height: number) {
    const node = document.createElement('span');
    const horizontal = w === 800 ? 0 : 100 * u / (800 - w);
    node.style.cssText = `left:${100 * x / 1280}%;top:${100 * y / 720}%;
      width:${100 * width / 1280}%;height:${100 * height / 720}%;
      background-position:${horizontal}% ${100 * v / (2380 - h)}%;
      background-size:${80000 / w}% ${238000 / h}%`;
    stack.appendChild(node);
    return { node, x: x + width / 2 - 640, y: y + height / 2 - 360 };
  }

  patch.appendChild(sprite(0, 0, 800, 450, 300, 195, 800, 450).node);
  const shadow = document.createElement('i');
  patch.appendChild(shadow);
  const layers = [
    { ...sprite(0, 450, 800, 458, 400, 302, 566, 324), lag: .058, tilt: 38, roll: 14, depth: 190 },
    { ...sprite(0, 908, 800, 390, 416, 275, 548, 257), lag: .038, tilt: 46, roll: 14, depth: 174 },
    { ...sprite(0, 1298, 800, 420, 422, 230, 534, 285), lag: .019, tilt: 37, roll: 12, depth: 205 },
  ];
  const original = sprite(0, 1718, 590, 420, 395, 210, 590, 420);
  const chips = [...fragments.keys(), 15, 16, 2, 6, 8, 3, 5, 0, 7, 1, 21, 22, 18, 19, 20, 23];
  const pieces = chips.map((id, i) => {
    const [x, y, w, h] = fragments[id];
    const u = 10 + (id % 8) * 100;
    const v = 2142 + Math.floor(id / 8) * 80 + (id === 20 ? 42 : 0);
    // Two crumbs from the rim start in the topping, leaving the rim untouched.
    const extra = i >= fragments.length;
    const size = extra ? .57 : id === 12 ? .7 : 1;
    const pos = sprite(u, v, w, h, id === 7 ? 622 : id === 8 ? 715 : x, id === 7 ? 375 : id === 8 ? 310 : y, w * size, h * size);
    const lane = extra ? Math.cos(i * 5.34) * .85 : ((i * 13) % fragments.length + .5) / 12 - 1;
    return {
      ...pos, drift: 312 * lane, arc: Math.sin(2.4 * i + .4),
      spin: (i % 2 ? 1 : -1) * (65 + (i * 83) % 212), depth: 135 + 166 * Math.cos(i * 3.8),
    };
  });

  function draw(t: number, initialWidth: number, scale: number, height: number, offset: number, rows: number[]) {
    const air = ready ? flight(t) : 0;
    if (!air) {
      stack.hidden = patch.hidden = true;
      porcelain.style.transform = '';
      return;
    }
    stack.hidden = patch.hidden = false;
    stack.style.opacity = patch.style.opacity = String(ease(air, 0, .024));
    const unit = initialWidth / 1280;
    const camera = 1230 * unit;
    const reveal = ease(t, .253, .293) * (1 - ease(t, .708, .736));
    const drop = flight(t, .018);
    porcelain.style.transform = `perspective(${camera * 2.4}px) rotateX(${drop * 46}deg) scale(${1 - drop * .14})`;
    const drift = (t - .51) * 2;
    const heightAt = (row: number) => height * (row - .5) / scale;
    const vertical = offset / scale;
    shadow.style.opacity = String(.58 - .48 * air);
    shadow.style.transform = `rotate(-15deg) scale(${1 + .16 * air})`;

    for (const [i, layer] of layers.entries()) {
      const p = flight(t, layer.lag);
      const arc = Math.sin(p * Math.PI);
      const side = i === 1 ? -1 : 1;
      const x = unit * (-layer.x * p + side * (44 * arc + 28 * drift * p));
      const y = (heightAt(rows[3 - i]) - layer.y * unit) * p - vertical;
      const roll = layer.roll * p + side * 4 * arc + 3 * drift * p;
      layer.node.style.transform = `translate3d(${x}px,${y}px,0) perspective(${camera}px)
        translateZ(${layer.depth * p * unit}px) rotateX(${p * layer.tilt}deg)
        rotateY(${side * (arc * 9 + p * 3)}deg) rotateZ(${roll}deg)`;
      layer.node.style.opacity = String(Math.min(1, reveal * 4));
    }

    // Register the original silhouette over the new top surfaces until separation.
    original.node.style.opacity = String(1 - reveal);
    original.node.style.transform = `translateY(${-vertical}px)`;
    for (const [i, piece] of pieces.entries()) {
      const p = flight(t, .004 * (i % 4));
      const arc = Math.sin(p * Math.PI);
      const side = piece.drift < 0 ? -1 : 1;
      const spread = rows[0] > .2 ? .84 : 1;
      const x = unit * ((piece.drift * spread - piece.x + 52 * drift) * p + side * 95 * arc);
      const y = (heightAt(rows[0] + piece.arc * .032 + drift * .03) - piece.y * unit) * p - vertical;
      piece.node.style.transform = `translate3d(${x}px,${y}px,0) perspective(${camera}px)
        translateZ(${unit * p * piece.depth}px) rotateZ(${p * piece.spin + 48 * drift * p}deg)
        rotateX(${piece.arc * (48 * p + 120 * arc)}deg) rotateY(${p * 27 * side}deg)`;
      piece.node.style.opacity = String(ease(p, 0, .12));
    }
  }

  return { load, draw, drop: (t: number) => ready ? flight(t, .018) : 0 };
}
