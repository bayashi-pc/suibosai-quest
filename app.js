"use strict";
const $ = (s) => document.querySelector(s);
const screenBox = $("#screen"),
  layer = $("#layer");
const paths = {
  sliders: "M4 7h4m4 0h8M4 17h8m4 0h4M8 5h4v4H8zM12 15h4v4h-4z",
  voice: "M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4",
  stop: "M6 6h12v12H6z",
  sound: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m6 0 4-1",
  play: "M4 2h4v2h3v2h3v2h3v2h3v4h-3v2h-3v2h-3v2H8v2H4z",
  rain: "M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 4 4 0 0 1 1 8M9 13l-2 5m7-5-3 8m6-4-1 3",
  water: "M2 9q2 2 5 0t5 0 5 0 5 0M2 14q2 2 5 0t5 0 5 0 5 0M2 19q2 2 5 0t5 0 5 0 5 0",
  camera: "M2 6h13v12H2zM15 10l7-4v12l-7-4z",
  time: "M12 3a9 9 0 1 0 .01 0M12 7v5l3 2",
  bolt: "M14 2 4 14h7l-1 8 10-13h-7z",
  warn: "M12 2 1.5 21h21zM12 9v5m0 3v.2",
  map: "m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6 3V5",
  flag: "M5 22V3c5-3 9 4 15 0v11c-6 4-10-3-15 0",
  bag: "M9 5V2h6v3M4 20V10a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v10q0 2-2 2H6q-2 0-2-2M8 21v-7h8v7M10 9h4",
  home: "M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9",
  walk: "M14 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 1 0 0 3M6 12l2-4 5-1-2 7 4 3v5M12 9l4 3h4M10 14l-2 5-4 2",
  up: "M2 21h7v-5h6v-5h6V5M4 12l9-9m-7 0h7v7",
  call: "M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5c-1 5-21-2-17-17z",
  next: "m9 6 6 6-6 6",
  close: "M5 5l14 14M5 19 19 5",
  check: "M4 12l5 5L20 6",
  external: "M13 3h8v8m0-8L10 14m0-9H3v16h16v-7",
  help: "M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2",
  trophy: "M6 3h12v6q0 7-6 7T6 9zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-5 0h10",
};
function icon(id, size = 23) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${id === "play" || id === "stop" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${id === "play" ? 0 : 2}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
}
function seed(n) {
  return (k) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return Math.floor((k * n) / 4294967296);
  };
}
function drawing(canvas) {
  const c = canvas.getContext("2d");
  function r(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(x, y, u, v, color, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))));
    for (let i = 0; i <= n; i++) r(x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w, color);
  }
  function poly(points, color) {
    for (let i = 2; i < points.length; i += 2) line(points[i - 2], points[i - 1], points[i], points[i + 1], color);
  }
  function grad(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    r(0, y, canvas.width, h, g);
  }
  function glow(x, y, s, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, s);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    r(x - s, y - s, 2 * s, 2 * s, g);
  }
  return { c, r, line, poly, grad, glow };
}
function buffer(w, h) {
  const b = document.createElement("canvas");
  b.width = w;
  b.height = h;
  return b;
}

// Block lettering is built on a pixel grid so the logo needs no font download.
function drawLogo() {
  const { c, r, line, poly } = drawing($("#logo"));
  const ink = "#031437";
  function star(x, y, s) {
    r(x - s, y, s * 2 + 1, 1, "#fff49b");
    r(x, y - s, 1, s * 2 + 1, "#fff49b");
    r(x - 1, y - 1, 3, 3, "white");
  }
  for (let j = 0; j < 2; j++) {
    c.save();
    if (j) {
      c.translate(240, 0);
      c.scale(-1, 1);
    }
    const points = [
      [9, 26, 12, 7],
      [15, 30, 11, 10],
      [20, 35, 16, 12],
      [27, 41, 13, 13],
      [26, 16, 5, 9],
      [5, 39, 6, 4],
      [14, 48, 8, 6],
      [33, 25, 5, 9],
    ];
    for (let a = 2; a >= 0; a--)
      for (const [x, y, w, h] of points) {
        const col = ["#36dfff", "#0376e6", ink][a];
        r(x - a, y - a, w + a * 2, h + a * 2, col);
        if (!a) {
          r(x, y, w, 2, "#edffff");
          r(x, y, 2, h - 2, "#94faff");
        }
      }
    c.restore();
  }
  // Stroke rectangles for 水・防・災 and ク・エ・ス・ト.
  const glyphs = [
    [
      [20, 0, 10, 44],
      [11, 37, 17, 8],
      [1, 9, 17, 8],
      [11, 16, 7, 8],
      [8, 22, 8, 6],
      [5, 27, 8, 6],
      [0, 32, 9, 8],
      [29, 16, 7, 9],
      [35, 10, 8, 9],
      [40, 5, 7, 9],
      [32, 22, 8, 8],
      [37, 28, 8, 8],
      [41, 33, 6, 8],
    ],
    [
      [0, 1, 8, 44],
      [7, 1, 11, 7],
      [11, 6, 7, 7],
      [9, 12, 7, 8],
      [11, 18, 6, 5],
      [13, 22, 6, 11],
      [7, 29, 9, 7],
      [29, 0, 9, 8],
      [20, 6, 27, 8],
      [25, 12, 8, 16],
      [24, 18, 22, 7],
      [38, 22, 8, 20],
      [32, 38, 11, 7],
      [22, 27, 9, 9],
      [19, 34, 9, 6],
      [15, 39, 9, 6],
    ],
    [
      [5, 0, 9, 6],
      [2, 4, 9, 5],
      [0, 8, 9, 5],
      [4, 12, 9, 5],
      [8, 15, 8, 4],
      [20, 0, 9, 6],
      [17, 5, 9, 6],
      [16, 9, 9, 4],
      [20, 12, 9, 5],
      [24, 15, 7, 3],
      [36, 0, 9, 6],
      [33, 5, 9, 6],
      [31, 9, 9, 4],
      [35, 12, 9, 5],
      [39, 15, 8, 4],
      [20, 20, 9, 10],
      [17, 27, 10, 8],
      [12, 32, 10, 7],
      [6, 36, 11, 6],
      [0, 39, 11, 6],
      [26, 29, 7, 7],
      [29, 33, 9, 6],
      [35, 36, 6, 6],
      [38, 39, 9, 6],
      [5, 21, 8, 6],
      [2, 26, 8, 5],
      [37, 21, 8, 5],
      [34, 25, 8, 5],
    ],
    [
      [10, 0, 10, 9],
      [7, 5, 32, 8],
      [4, 10, 11, 7],
      [0, 15, 10, 7],
      [30, 10, 9, 10],
      [27, 18, 10, 7],
      [23, 23, 10, 6],
      [17, 27, 11, 6],
      [6, 31, 17, 7],
    ],
    [
      [2, 3, 34, 8],
      [14, 9, 10, 23],
      [0, 28, 39, 9],
    ],
    [
      [2, 2, 33, 8],
      [25, 8, 10, 8],
      [21, 14, 10, 8],
      [16, 20, 10, 7],
      [10, 25, 10, 7],
      [0, 30, 14, 8],
      [26, 21, 7, 8],
      [30, 26, 7, 7],
      [33, 31, 7, 7],
    ],
    [
      [3, 0, 11, 38],
      [13, 12, 8, 9],
      [19, 15, 8, 9],
      [25, 18, 8, 9],
      [31, 21, 6, 9],
    ],
  ];
  const starts = [45, 97, 149, 33, 78, 123, 168];
  function paint(pad, offset, col) {
    glyphs.forEach((glyph, i) => {
      for (const [x, y, w, h] of glyph) {
        const y0 = i < 3 ? 4 : 54;
        r(starts[i] + x - pad, y0 + y - pad + offset, w + 2 * pad, h + 2 * pad, col || fills[+(i >= 3)]);
      }
    });
  }
  const fills = [
    ["#ffffff", "#f5ffff", "#acf4ff", "#5ad8ff"],
    ["#fffbb1", "#ffec55", "#ffcf1a", "#ffa30a"],
  ].map((cols, i) => {
    const g = c.createLinearGradient(0, i ? 54 : 4, 0, i ? 92 : 49);
    [0, 0.47, 0.48, 1].forEach((k, n) => g.addColorStop(k, cols[n]));
    return g;
  });
  paint(4, 5, "#1598d8");
  paint(4, 3, ink);
  paint(4, 0, ink);
  paint(2, 3, "#114391");
  paint(1, 2, "#0471ae");
  paint(0, 0);
  for (const [x, y] of [
    [45, 17],
    [66, 4],
    [119, 10],
    [172, 4],
    [43, 54],
    [80, 57],
    [125, 56],
    [171, 54],
  ])
    r(x, y, 9, 2, "#fff");
  star(30, 7, 5);
  star(210, 57, 6);
  star(20, 77, 4);
  star(206, 21, 3);
  star(161, 48, 3);
}
function cityArt() {
  const b = buffer(240, 480),
    { r, line, poly, grad, glow } = drawing(b),
    rand = seed(81);
  grad(0, 280, "#041436", "#0b306e", "#1557a8", "#30a7df", "#ffbb95");
  // Overlapping storm clouds with illuminated edges.
  for (const [base, col, edge] of [
    [206, "#2070bd", "#57c5f9"],
    [179, "#154f99", "#2993de"],
    [130, "#0c377d", "#1058b3"],
    [82, "#08245a", "#0e478c"],
    [32, "#05183c", "#0b2c65"],
  ]) {
    let h = 0;
    for (let x = 0; x < 240; x += 2) {
      if (x % 12 === 0) h = rand(10);
      const y =
        base +
        Math.floor(
          7 * Math.sin(x * 0.09 + base) + Math.abs(120 - x) * 0.14 + 4 * Math.cos(x * 0.23) + h + 2 * rand(3),
        );
      r(x, 0, 2, y, col);
      r(x, y, 2, rand(6), edge);
      if (!rand(3)) r(x, y + 6, rand(14), 1, edge);
    }
  }
  glow(120, 232, 97, "#42dcff77");
  for (const bolt of [
    [0, 66, 16, 86, 14, 91, 34, 109, 24, 108, 45, 139, 35, 138, 50, 159, 44, 158, 66, 196, 59, 197, 78, 223],
    [239, 11, 222, 36, 225, 39, 204, 68, 214, 65, 197, 93, 221, 128, 211, 128, 235, 163],
    [43, 143, 29, 149, 25, 159, 17, 161, 9, 176],
    [219, 128, 201, 151, 200, 159, 182, 175],
  ]) {
    for (let i = 0; i < bolt.length; i += 4) glow(bolt[i], bolt[i + 1], 19, "#51cfff70");
    poly(bolt, "#c5f5ff");
  }
  for (let i = 0; i < 90; i++)
    r(rand(240), 203 + rand(52), rand(18), 1, ["#abedff", "#70d5ff", "#ffc8b2"][rand(3)] + "75");
  function buildings(back) {
    for (let x = -2; x < 240;) {
      const w = 7 + rand(back ? 10 : 17),
        h = rand(29) + Math.floor(Math.abs(x - 118) * 0.28) + (back ? 23 : 10);
      const y = 277 - h,
        col = (back ? ["#3272ac", "#478bc0", "#326095"] : ["#112e61", "#153668", "#0a204d"])[rand(3)];
      r(x, y, w, h, col);
      r(x + 2, y - rand(5), w - 5, 6, col);
      r(x, y, 2, h, "#8ee5ff3a");
      if (!rand(3)) {
        r(x + 3, y - 9, 1, 9, col);
        r(x + 3, y - 9, 1, 1, "#ff7251");
      }
      for (let a = 2; a < w - 1; a += 4)
        for (let k = y + 3; k < 274; k += 5) {
          r(
            x + a,
            k,
            2,
            2,
            (back ? ["#72cbef", "#519ccf", "#ffc894"] : ["#26477c", "#64caff", "#ffe497", "#173568", "#ffad59"])[
              rand(back ? 3 : 5)
            ],
          );
        }
      x += w + rand(3);
    }
  }
  buildings(true);
  // Tokyo's illuminated lattice tower.
  const tx = 169;
  glow(tx, 220, 42, "#ff884750");
  r(tx, 176, 1, 31, "#fff4ce");
  for (let i = 178; i < 204; i += 6) r(tx - 1, i, 3, 3, "#ff5030");
  for (let y = 201; y < 268; y++) {
    const w = Math.floor(1 + Math.pow((y - 201) / 67, 2.65) * 21);
    for (let d of [-1, 1]) {
      r(tx + d * w - 1, y, 3, 1, y < 229 && Math.floor(y / 6) % 2 ? "#ffefc4" : "#fc482c");
      r(tx + d * w, y, 1, 1, "#ffcc5d");
    }
    if (!(y % 6)) {
      r(tx - w, y, w * 2, 1, "#ff8d42");
      line(tx - w, y, tx + w, y + 6, "#ff6737");
      line(tx + w, y, tx - w, y + 6, "#ffc356");
    }
  }
  for (let [y, w] of [
    [204, 4],
    [226, 8],
    [235, 10],
  ]) {
    r(tx - w, y, w * 2 + 1, 4, "#912441");
    r(tx - w, y + 1, w * 2 + 1, 2, "#fff3a8");
  }
  glow(tx, 176, 8, "#ff4939");
  r(tx, 175, 1, 2, "#fff");
  buildings(false);
  // Bridge, clearance lights and abutments.
  grad(277, 122, "#378dd2", "#125795", "#08265f", "#041633");
  for (let i = 0; i < 1900; i++) {
    const y = rand(104),
      x = rand(240);
    r(x, 277 + y, 1 + rand(4 + y / 6), 1, ["#001e5088", "#93faff66", "#126dd28f", "#04163b99"][rand(4)]);
  }
  for (const [x, col] of [
    [17, "#53edff"],
    [46, "#ff9b34"],
    [90, "#ffd385"],
    [117, "#85f7ff"],
    [169, "#ff982d"],
    [183, "#ffeea1"],
    [213, "#5ce0ff"],
  ]) {
    for (let y = 0; y < 89; y += 1 + rand(3))
      r(x + rand(6 + y / 5) - 4 - y / 9, 278 + y, 1 + rand(6), 1, col + (y > 46 ? "75" : "cd"));
  }
  const dark = "#051533";
  for (let x = 6; x < 240; x += 74) {
    r(x, 271, 9, 15, dark);
    for (let t = 0; t <= 74; t++) {
      const y = 270 - Math.round(Math.sin((t * Math.PI) / 74) * 16);
      r(x + t, y, 1, 3, "#05183f");
      r(x + t, y, 1, 1, "#5ac4e9");
      if (t % 6 === 0) r(x + t, y + 2, 1, 270 - y, dark);
    }
  }
  r(0, 270, 240, 5, dark);
  r(0, 270, 240, 1, "#78d3fc");
  for (let i = 0; i < 240; i += 15) {
    r(i, 265, 1, 5, dark);
    glow(i, 265, 5, "#ffb345cd");
    r(i - 1, 265, 3, 1, "#fff5ac");
    r(i, 273, 2, 1, "#ffc356");
  }
  for (let s = 0; s < 2; s++)
    for (let i = 0; i < 57; i++) {
      const x = s ? 239 - i : i,
        h = rand(9) + Math.floor((57 - i) * 0.22);
      r(x, 279 - h, 1, h + 4, ["#06193a", "#092652", "#0c3158"][rand(3)]);
      line(x, 282, x, 309 - i * 0.45, dark);
      if (!rand(3)) r(x, 281, 2, 1, "#ffde83");
    }
  // Near rooftops, power pole and cables.
  for (const [x, w, y] of [
    [-2, 17, 218],
    [13, 16, 244],
    [218, 22, 230],
    [232, 12, 207],
  ]) {
    r(x, y, w, 74, dark);
    r(x - 1, y, w + 2, 2, "#315785");
    for (let k = y + 6; k < 279; k += 8)
      for (let a = 2; a < w - 2; a += 5) r(x + a, k, 3, 4, ["#2368a4", "#10254c", "#ffce6b", "#123268"][rand(4)]);
  }
  for (let j = 0; j < 5; j++)
    for (let x = 0; x < 240; x++) {
      const y = 197 + j * 4 + (x - 29) * 0.38 - (x - 29) ** 2 * 0.0017;
      if (x < 101 - j * 8) r(x, y, 1, 1, dark);
    }
  r(28, 186, 3, 117, dark);
  r(28, 188, 1, 99, "#235087");
  for (let i = 0; i < 3; i++) {
    r(18, 196 + i * 8, 22, 2, dark);
    for (let x = 20; x < 40; x += 8) r(x, 193 + i * 8, 2, 4, dark);
  }
  r(0, 356, 240, 124, dark);
  for (let i = 0; i < 600; i++)
    r(rand(240), 356 + rand(74), rand(17), rand(3), ["#18529a", "#112f66", "#41bce8", "#0c3073"][rand(4)] + "99");
  for (let x = -15; x < 265; x += 38) line(x, 357, x * 1.9 - 86, 421, dark, 2);
  for (let y of [363, 375, 392]) r(0, y, 240, 2, dark);
  for (let x = 0; x < 240; x += 13) r(x, 321, 2, 38, dark);
  for (let y of [320, 343]) {
    r(0, y, 240, 4, dark);
    r(0, y, 240, 1, "#3a94c9");
  }
  for (let x = 10; x < 240; x += 52) {
    r(x, 316, 5, 45, dark);
    r(x, 316, 5, 1, "#64c1e9");
    r(x - 1, 356, 7, 5, dark);
  }
  return b;
}
const traveler = [
  "............kkkkkkkkkk...........",
  "..........kkhhhhhhhhhhkk.........",
  "........kkhwwwwhhhhhhhyyk........",
  ".......khwwhhyyyyyyyyyhyyk.......",
  "......khwhyyyyyyyyyyyyyhyyk......",
  "......khhyyyyyyyyyyyyyyyhhyk.....",
  ".....khhyyyyyyyyyyyyyyyyyhyk.....",
  ".....khyyyyyyyyyyyyyyyyyyyhyk....",
  "....khhyyyyyyyyyyyyyyyyyyyyhk....",
  "....khyyyyyyyyyyyyyyyyyyyyyhk....",
  "....khyyyyyyyyyyyyyyyyyyyyyhk....",
  "....kyyyyyyyyyyyyyyyyyyyyyyhk....",
  "....kyyyyyyyoyyyyyyyyyyyyyyok....",
  "....koyyyyyyyooyyyoyyyyyyyook....",
  ".....kooyyyyyyyoooyyyyyyyook.....",
  ".....kboyyyooyyyyyyyyyyyooyk.....",
  "......kboooooyyyyyyyyoooyok......",
  ".....kykbbbooooooooooobbbkyk.....",
  "....khyykkkbbbbbbbbbbkkkyyhhk....",
  "....kyykddkkkkkkkkkkkkddkyyhk....",
  "...khykkddkdddddddddkdddkkyyhk...",
  "...kyykddkssssssssssskddkyyyhk...",
  "..khyokkksdddddddddddskkkoyyyk...",
  "..khyokkdddddpppppdddddkboyyhk...",
  "..khyokdddpppaaaaapppdddkoyyhk...",
  "..khyokddpaaaaaaaaaaapddkoyyyhk..",
  "..kyyokddpaacccccccaapddkboyyhk..",
  "..koybkddpaacwwwwccaapddkboyyyk..",
  ".khyybkddpaacwwwwccaapddkbyyyok..",
  ".khyybkddpaacccccccaapddkbyoyyk..",
  ".khyybkddpaaaaaaaaaaapddkboyyhk..",
  ".kyyybkddpppppppppppppddkbhyhhk..",
  ".koookkddsdddddddddddsddkkyoook..",
  "..kddkksdsssssssssssssddkkdddk...",
  "..ksskkykkdddddddddddkkkyksssk...",
  "...kkkoyyykkkkkkkkkkkyyyookkk....",
  ".....koyyyyyyyyyyyyyyyyoook......",
  ".....kbooooooooyooooooooobk......",
  "......kkkkkkkkkkkkkkkkkkkk.......",
  ".......kssdddk....kssdddk........",
  ".......kssdddk....kssdddk........",
  ".......kdddddk....kdddddk........",
  "......kcccccck....kcccccck.......",
  "......kbbbbbbk....kbbbbbbk.......",
  "......kssddddd....kddssdddk......",
  ".....kssdddddk....kddsdddddk.....",
  ".....kkkkkkkkk....kkkkkkkkkk.....",
];
function sprite(r, pic, x, y, scale, colors) {
  pic.forEach((row, j) =>
    [...row].forEach((a, i) => {
      if (colors[a]) r(x + i * scale, y + j * scale, scale, scale, colors[a]);
    }),
  );
}
function rain(p, t, w, h, count, speed) {
  const random = seed(737);
  for (let i = 0; i < count; i++) {
    const l = 1 + random(5),
      y = ((random(900) + t * speed * (l + 3)) % (h + 20)) - 9,
      x = ((random(900) - y * 0.31 + w) % (w + 12)) - 5;
    p.line(x, y, x - l * 0.34, y + l, ["#bef6ff47", "#bef6ff66", "#82e1ff4a", "#edffff99"][random(4)]);
  }
}
let animation;
function loop(canvas, paint) {
  cancelAnimationFrame(animation);
  let prev = -100;
  function frame(now) {
    if (!canvas.isConnected) return;
    if (now - prev >= 42) {
      if (paint(now / 1000) === false) return;
      prev = now;
    }
    animation = requestAnimationFrame(frame);
  }
  frame(performance.now());
}
function titleArt() {
  drawLogo();
  const b = cityArt(),
    canvas = $("#sky"),
    p = drawing(canvas);
  const { r, c, glow } = p;
  loop(canvas, (t) => {
    c.drawImage(b, 0, 0);
    const random = seed(427);
    for (let i = 0; i < 105; i++) {
      let x = 54 + random(136),
        y = 279 + random(41);
      r(x + Math.sin(t * 4 + i) * 3, y, random(7) + 1, 1, Math.sin(t * 5 + i) > 0.2 ? "#96f6ffb0" : "#09295988");
    }
    glow(169, 176, 5, "#ff5743" + (t % 2 < 1 ? "ee" : "66"));
    rain(p, t, 240, 480, 336, 28);
    r(40, 372, 67, 3, "#040d2a");
    r(48, 375, 50, 2, "#09142e");
    sprite(r, traveler, 39, 280, 2, {
      k: "#070f2b",
      h: "#ffea60",
      w: "#ffffc7",
      y: "#ffc518",
      o: "#ee8213",
      b: "#a44416",
      s: "#416091",
      d: "#162349",
      p: "#8a2f21",
      a: "#e8551e",
      c: "#ff9635",
    });
    for (let i = 0; i < 16; i++) {
      let x = random(240),
        y = 359 + random(24),
        v = (t * 4 + i * 0.15) % 2;
      if (v < 1) {
        r(x - v * 4, y, 8 * v, 1, "#77d8ff");
        r(x - 2, y - 2, 1, 1, "#c5ecff");
      }
    }
    rain(p, t, 240, 480, 46, 40);
  });
}
// Audio clips are indexed by the displayed Japanese text.
// Only the current voice line is decoded. Cancelling a scene invalidates pending decodes.
let muted = false,
  ctx,
  master,
  bed,
  bgmBuffer,
  track,
  themeTicket = 0;
let voiceEnabled = true,
  bgmEnabled = true,
  voiceSource,
  voiceTicket = 0,
  playing = false,
  voiceGroup = "";
const musicVolume = 0.32,
  voiceVolume = 1;
let helpAudio;
const soundReady = new Promise((resolve) => {
  if (window.questAudio) return resolve(window.questAudio);
  const pack = document.createElement("script");
  pack.src = "./soundtrack.js?v=5";
  pack.onload = () => resolve(window.questAudio);
  pack.onerror = () => resolve(null);
  document.head.append(pack);
});
function initSound() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  if (!ctx) {
    ctx = new AudioEngine();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
    bed = ctx.createGain();
    bed.gain.value = 0;
    bed.connect(master);
  }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
}
function decode(data) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  return new Promise((done, fail) => ctx.decodeAudioData(bytes.buffer, done, fail));
}
function mix() {
  if (!ctx) return;
  const t = ctx.currentTime;
  bed.gain.cancelScheduledValues(t);
  bed.gain.setTargetAtTime(bgmEnabled ? musicVolume * (playing ? 0.26 : 1) : 0, t, playing ? 0.035 : 0.19);
  master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.015);
}
function stopMusic() {
  themeTicket++;
  if (track) {
    track.stop();
    track.disconnect();
    track = null;
  }
}
async function music() {
  stopMusic();
  if (!ctx) return;
  const ticket = themeTicket;
  try {
    const pack = await soundReady;
    if (!pack || ticket !== themeTicket) return;
    bgmBuffer ??= decode(pack.music);
    const buffer = await bgmBuffer;
    if (ticket !== themeTicket) return;
    track = ctx.createBufferSource();
    track.buffer = buffer;
    track.loop = true;
    track.loopEnd = Math.min(buffer.duration, 45);
    track.connect(bed);
    track.start();
    mix();
  } catch (err) {
    bgmBuffer = null;
    console.warn("BGMを再生できませんでした", err);
  }
}
function voiceButton(group = "page") {
  return `<button class="square listen" data-act="listen" data-group="${group}" aria-label="音声を再生">${icon("voice")}</button>`;
}
function updateVoiceUI() {
  document.querySelectorAll(".listen").forEach((b) => {
    const on = playing && voiceGroup === b.dataset.group && (layer.hidden || layer.contains(b));
    b.classList.toggle("on", on);
    b.setAttribute("aria-label", on ? "読み上げを止める" : "音声を再生");
    b.innerHTML = icon(on ? "stop" : "voice", 23);
  });
}
function stopVoice() {
  voiceTicket++;
  if (voiceSource) {
    voiceSource.onended = null;
    voiceSource.stop();
    voiceSource.disconnect();
    voiceSource = null;
  }
  if (helpAudio) {
    helpAudio.onended = null;
    helpAudio.pause();
  }
  if (fallbackSpeaking) window.speechSynthesis?.cancel();
  fallbackSpeaking = false;
  playing = false;
  voiceGroup = "";
  $(".voicing")?.classList.remove("voicing");
  updateVoiceUI();
  mix();
}
let fallbackSpeaking = false;
function readLines(parts, group = "page", manual = false) {
  stopVoice();
  if (muted || (!manual && !voiceEnabled) || document.hidden) return;
  const ticket = voiceTicket;
  let queue = parts.filter(Boolean).map((item) =>
    typeof item === "string"
      ? { text: item }
      : {
          node: item,
          text: item.dataset.spoken || item.textContent.trim(),
        },
  );
  if (!queue.length) return;
  playing = true;
  voiceGroup = group;
  updateVoiceUI();
  mix();
  async function next() {
    if (ticket !== voiceTicket) return;
    $(".voicing")?.classList.remove("voicing");
    const part = queue.shift();
    if (!part) {
      stopVoice();
      return;
    }
    const { text, node } = part;
    if (node?.matches(".real .tag") && voiceGroup !== "real") {
      voiceGroup = "real";
      updateVoiceUI();
      // Leave readers in control if they have already scrolled into the action log.
      const result = $(".result.win");
      if (result && result.scrollTop === 0) {
        $(".real").scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }
    }
    try {
      const pack = await soundReady;
      if (ticket !== voiceTicket) return;
      if (!pack?.lines[text]) throw new Error("音声未収録 " + text);
      if (!ctx) {
        // An explicit help replay can precede the first Start tap.
        helpAudio ??= new Audio();
        helpAudio.src = "data:audio/mpeg;base64," + pack.lines[text];
        helpAudio.onended = next;
        await helpAudio.play();
        return;
      }
      const buffer = await decode(pack.lines[text]);
      if (ticket !== voiceTicket) return;
      node?.classList.add("voicing");
      const source = ctx.createBufferSource(),
        volume = ctx.createGain();
      voiceSource = source;
      source.buffer = buffer;
      volume.gain.value = voiceVolume;
      source.connect(volume);
      volume.connect(master);
      source.onended = () => {
        source.disconnect();
        volume.disconnect();
        if (ticket !== voiceTicket) return;
        voiceSource = null;
        setTimeout(next, 105);
      };
      source.start();
    } catch (err) {
      if (ticket !== voiceTicket) return;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        stopVoice();
        return;
      }
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = "ja-JP";
      speech.rate = 1.05;
      fallbackSpeaking = true;
      speech.onend = speech.onerror = () => {
        if (ticket === voiceTicket) {
          fallbackSpeaking = false;
          next();
        }
      };
      window.speechSynthesis.speak(speech);
    }
  }
  next();
}
function readPage(manual = false, group = "page", announceStation = false) {
  const all = (selector) => [...document.querySelectorAll(selector)];
  let lines = [];
  if (!layer.hidden) {
    lines = [$("#dialogTitle"), ...all(".sheetBody h3,.sheetBody p:not(.credits)")];
  } else if ($(".result")) {
    if (group === "log") {
      lines = [
        "行動ログ",
        ...all(".report li").map(
          (li) => li.querySelector("strong").textContent + "。" + li.querySelector("p").textContent,
        ),
      ];
    } else {
      const mission = all(".real .tag, .real h2, .real p, .real a");
      if (group === "real") lines = mission;
      else {
        lines = [$(".result>h2"), $(".score").firstChild.textContent.trim() + "点！", $(".result>p")];
        if (!manual) lines.push(...mission);
      }
    }
  } else if ($(".quest")) {
    lines = [$(".talk p"), $(".quest>.note"), "訓練です。", $(".alert strong"), "どうする？", ...all(".action")];
    if (manual) lines.unshift("ステージ" + g.id, $(".heading h2"));
  } else if ($(".map")) {
    lines = ["水防災システム。地図で雨量計、水位計、カメラを選んでね。", observation(0)];
    if (manual)
      lines.push(
        "水位の目安は、平常、50パーセント水位、80パーセント水位、氾濫危険水位、氾濫発生の順です。",
        $("#view .note"),
      );
  } else if ($("#cameraNote")) {
    const prev = $('[data-act="previous"]').getAttribute("aria-pressed") === "true";
    lines = [$("#cameraNote p"), observation(prev ? 1 : 0), $("#view .note")];
    if (manual || announceStation) lines.unshift($(".feed span"));
  }
  readLines(lines, group, manual);
}
function observation(back) {
  return `水位${value("level", back)}パーセント。時間雨量${value("rain", back)}ミリ。`;
}
function settings() {
  return `<div class="mixer"><button data-act="voiceToggle" aria-pressed="${voiceEnabled}">ボイス <b>${voiceEnabled ? "ON" : "OFF"}</b></button><button data-act="musicToggle" aria-pressed="${bgmEnabled}">BGM <b>${bgmEnabled ? "ON" : "OFF"}</b></button></div>`;
}
function settingsButton() {
  return `<button class="square" aria-label="音声設定" data-act="settings">${icon("sliders")}</button>`;
}
function audioSettings() {
  stopVoice();
  modal(
    "音声設定",
    `${settings()}<p class="credits note">音声合成　Irodori-TTS v5 Small MF<br>ミナトと案内役は合成音声です。</p><button class="primary" data-act="close">ゲームに戻る</button>`,
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopVoice();
    ctx?.suspend().catch(() => {});
  } else if (ctx && !muted) initSound();
});
function tone(f, len, delay = 0, vol = 0.045, type = "triangle") {
  if (!ctx || muted || document.hidden) return;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    when = ctx.currentTime + delay;
  osc.type = type;
  osc.frequency.value = f;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(vol, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + len);
  osc.connect(gain);
  gain.connect(master);
  osc.start(when);
  osc.stop(when + len + 0.01);
}
function soundButton() {
  return `<button class="square" data-act="sound" aria-label="${muted ? "音をオン" : "ミュート"}" aria-pressed="${muted}">${icon(muted ? "mute" : "sound", 24)}</button>`;
}
function title() {
  stopMusic();
  screenBox.innerHTML = `<section class="title">
    <canvas id="sky" width="240" height="480" aria-hidden="true"></canvas>
    <div class="tools">${settingsButton()}${soundButton()}</div>
    <h1 class="brand"><span class="sr">水防災クエスト</span><canvas id="logo" width="240" height="104" aria-hidden="true"></canvas>
    <span class="subtitle">東京リバー・サバイバル</span></h1>
    <div class="titleActions"><button class="primary start" data-act="start">${icon("play", 24)}クエスト開始</button>
    <button class="how" data-act="help">${icon("book", 22)}遊び方</button></div>
    </section>`;
  titleArt();
}
title();

// All observations and place names below are fictional. Time moves only on commands.
const stages = [
  {
    name: "ゲリラ豪雨と急増水",
    river: "都澄川",
    reading: "みやすみがわ",
    bridge: "星渡橋",
    bridgeReading: "ほしわたりばし",
    step: 10,
    rain: [1, 2, 2, 4, 9, 17, 38, 56, 74, 92],
    level: [16, 17, 18, 19, 22, 28, 44, 61, 78, 100],
    events: [
      ["14:10", "レベル2大雨注意報", ""],
      ["14:20", "レベル3大雨警報", "高齢者等避難"],
      ["14:30", "レベル4大雨危険警報", "避難指示"],
      ["14:40", "レベル5大雨特別警報", "緊急安全確保"],
    ],
  },
  {
    name: "大型台風の接近",
    river: "東雲川",
    reading: "しののめがわ",
    bridge: "月灯橋",
    bridgeReading: "つきあかりばし",
    step: 30,
    rain: [4, 6, 8, 9, 12, 17, 26, 39, 44, 50, 57, 64, 72],
    level: [13, 15, 18, 21, 28, 36, 52, 68, 73, 77, 81, 86, 92],
    events: [
      ["15:00", "レベル3氾濫警報", "高齢者等避難"],
      ["15:30", "レベル3氾濫警報", "高齢者等避難"],
      ["18:00", "レベル4氾濫危険警報", "避難指示"],
    ],
  },
];
let g,
  firstResult = null;
const stage = () => stages[g.id - 1];
const night = () => g.id === 2 && g.turn >= 2;
const eventNow = () => stage().events[g.turn];
const now = () => eventNow()[0];
function timeBefore(minutes) {
  const [h, m] = now().split(":").map(Number),
    v = h * 60 + m - minutes;
  return [Math.floor(v / 60), v % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
function value(key, back = 0) {
  const data = stage();
  const [h, m] = data.events[0][0].split(":").map(Number);
  const [hh, mm] = now().split(":").map(Number);
  return data[key][6 + ((hh - h) * 60 + mm - m) / data.step - back];
}
function initStage(id) {
  if (id === 1) firstResult = null;
  g = {
    id,
    turn: 0,
    ap: 3,
    ready: false,
    informed: false,
    tab: "act",
    news: ["system", "live"],
    seen: {},
    log: [],
    waits: 0,
  };
  music();
  render();
  [392, 523, 659].forEach((f, i) => tone(f, 0.3, i * 0.1));
}
const evidenceKey = () => (g.id === 1 ? "rain" : "level");
const dataName = () => (g.id === 1 ? "時間雨量" : "水位");
const informed = () => g.seen[evidenceKey()] && g.seen.live;
function log(label, note, points = 0) {
  g.log.push({ time: now(), label, note, points });
}
function record(key) {
  if (g.seen[key]) return;
  g.seen[key] = true;
  const rainChange = `10分前の${value("rain", 1)} mm から ${value("rain")} mm に増加。雨の強まりは急増水のサイン。`;
  const levelChange = `${stage().step}分前の ${value("level", 1)}% から ${value("level")}% へ。${night() ? "氾濫の危険が迫っている。" : "低い段階でも上がる速さに注意。"}`;
  const msg =
    key === "live"
      ? ["カメラで川を確認", "川に近づかず、茶色く濁った速い流れを確認できた。"]
      : key === "level"
        ? ["水位グラフを確認", levelChange]
        : [
            "時間雨量を確認",
            g.id === 1 ? rainChange : `直近1時間に ${value("rain")} mm の雨。上流の雨にも注意しよう。`,
          ];
  log(...msg, (key === evidenceKey() || key === "live") && !g.log.some((e) => e.label === msg[0]) ? 10 : 0);
  $("#announce").textContent = msg[0] + "しました";
}
function modal(title, html) {
  layer.hidden = false;
  layer.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="dialogTitle">
  <div class="row"><h2 id="dialogTitle">${title}</h2>${title === "音声設定" ? "" : voiceButton()}<button class="square" aria-label="閉じる" data-act="close">${icon("close")}</button></div>
  <div class="sheetBody">${html}</div></section>`;
  screenBox.inert = true;
  layer.querySelector('[data-act="close"]').focus({ preventScroll: true });
}
function closeModal() {
  if (layer.hidden) return;
  stopVoice();
  layer.hidden = true;
  layer.innerHTML = "";
  screenBox.inert = false;
}
function help() {
  modal(
    "遊び方",
    `${settings()}<p>東京の架空の街で、豪雨と台風の２つのクエストに挑戦。安全な場所を目指そう！</p>
  <h3>${icon("map")} 観測データを調べる</h3><p>「水防災システム」の地図で雨量計や水位計をタップ。グラフの傾きに注目しよう。</p>
  <h3>${icon("camera")} 川の変化を見る</h3><p>「水防ライブカメラ」で水の色や流れを見比べよう。赤い点が付いたタブには新しい情報があるよ。</p>
  <h3>${icon("bolt")} ３つの行動ポイント</h3><p>情報の確認は無料。「行動選択」で１回行動すると１ AP を使い、時間が進むよ。情報を集め、早めに動けば各ステージで最高 50 点！</p>
  <p class="note">数値・映像・発表はすべて訓練用。実際は情報収集で避難を遅らせず、自治体の避難情報と周囲の状況に応じて行動してください。</p>
  <p class="note credits">音声合成　Irodori-TTS v5 Small MF</p><button class="primary" data-act="close">わかった</button>`,
  );
}
function render() {
  closeModal();
  cancelAnimationFrame(animation);
  const [time, weather, alert] = eventNow();
  const tabs = [
    ["act", "flag", "行動選択"],
    ["system", "map", "水防災システム"],
    ["live", "camera", "水防ライブカメラ"],
  ];
  screenBox.innerHTML = `<div class="game">
    <header>
      <div class="row status"><b class="clock">${icon("time", 20)}${time}</b>
      <b>${icon("rain")}${value("rain")}<small>mm/h</small></b>
      <b class="ap" aria-label="残り${g.ap} AP">AP ${[1, 2, 3].map((i) => `<i class="${i <= g.ap ? "charged" : ""}"></i>`).join("")}</b>
      ${soundButton()}</div>
      <div class="alert ${alert ? "danger" : ""}">${icon("warn", 18)}<strong>${weather}${alert ? " ・ " + alert : ""}</strong><small>訓練</small></div>
    </header>
    <main id="view" tabindex="-1">${g.tab === "act" ? quest() : g.tab === "system" ? systemView() : liveView()}</main>
    <nav>${tabs.map(([key, id, label]) => `<button data-act="${key}" aria-current="${key === g.tab ? "page" : "false"}"><span>${icon(id, 25)}${g.news.includes(key) ? '<i class="dot" aria-label="更新あり"></i>' : ""}</span>${label}</button>`).join("")}</nav>
  </div>`;
  if (g.tab === "act") {
    homeArt();
    avatar();
  }
  if (g.tab === "live") cameraArt(0);
  readPage(false, "page", g.tab === "live");
}
function heading(title, tag) {
  return `<div class="row heading"><div><div class="tag">${tag}</div><h2>${title}</h2></div>${voiceButton()}<button class="square" data-act="help" aria-label="遊び方">${icon("help")}</button></div>`;
}
function action(key, id, label) {
  return `<button class="action" data-act="${key}"><span>${icon(id)}</span>${label}${icon("next", 19)}</button>`;
}
function quest() {
  let speech,
    actions = "";
  if (g.id === 1) {
    speech = g.ready
      ? "準備できた！ 高台の避難所までの道はまだ通れるよ。"
      : informed()
        ? "雨量が急増して、川も茶色く濁ってる。今のうちに動こう！"
        : g.seen.rain
          ? "雨量の線が急に上がった！ 川の様子もカメラで見てみよう。"
          : g.seen.live
            ? "すごい濁流だね。上流の雨量計も調べよう。"
            : g.turn
              ? `雨が強くなってきた。${stage().river}の水位はどうなってる？`
              : `急に雨が強くなったよ！ 近所の${stage().river}、大丈夫かな？`;
    actions += g.ready
      ? action("go", "walk", "高台の指定避難所へ移動する")
      : action("prep", "bag", "避難の準備をする");
    actions +=
      action("bridge", "water", "近くの橋まで川を見に行く") + action("wait", "time", "もう10分、様子を見る");
  } else if (night()) {
    speech = "外は真っ暗で、道路はもう冠水してる！ １階に水が迫ってきたよ。";
    actions =
      action("go", "walk", "外の避難所へ歩いて向かう") +
      action("up", "up", "崖から離れた自宅３階へ移る") +
      action("stay", "time", "１階で雨がやむのを待つ");
  } else {
    speech = g.ready
      ? "おばあちゃんも準備できたって。まだ明るくて、高台までの道に水はないよ。"
      : informed()
        ? "川の流れが速くなったね。水位が80%になるまで待っていいのかな？"
        : "台風が来るよ。おばあちゃんは歩くのに時間がかかるし、家族と相談しよう。";
    if (!g.ready) actions = action("call", "call", "祖母と家族に連絡を取る");
    actions +=
      action("go", "walk", "高台の指定避難所へ移動する") + action("wait", "time", "夕方まで自宅で様子を見る");
  }
  const checklist = [
    [evidenceKey(), dataName() + "グラフ"],
    ["live", "ライブ映像"],
  ];
  return `<section class="quest">
    ${heading(stage().name, `STAGE 0${g.id} <span>/ 02</span>`)}
    <div class="scene"><canvas id="room" width="208" height="86" role="img" aria-label="${night() ? "夜の冠水した道路" : "雨の降る街"}が見える自宅"></canvas>
      <span>${icon("home", 16)}自宅・１階</span></div>
    <div class="talk"><canvas id="face" width="24" height="24" aria-hidden="true"></canvas><div><b>ミナト</b><p>${speech}</p></div></div>
    ${night() ? '<p class="note">自宅は家屋倒壊等氾濫想定区域外の頑丈な建物。３階は想定浸水深より高く、水・食料・薬の備蓄あり。</p>' : ""}
    <div class="checks">${checklist.map(([key, name]) => `<button data-act="${key === "live" ? "live" : "system"}" class="${g.seen[key] ? "done" : ""}"><i>${g.seen[key] ? icon("check", 15) : ""}</i>${name}</button>`).join("")}</div>
    <div class="commands"><div class="row"><h3>どうする？</h3><small>１行動 −1 AP</small></div>${actions}</div>
  </section>`;
}
function avatar() {
  const { r } = drawing($("#face"));
  sprite(
    r,
    [
      "........kkkkkkkk........",
      "......kkwwwwwhhhkk......",
      ".....kwwhhhhhhyywwk.....",
      "....kwhhyyyyyyyyyhwk....",
      "...khhyyyyyyyyyyyyyhk...",
      "..khyyookkkkkkkkooyyhk..",
      "..kyyokkbbbbbbbbkkoyyk..",
      ".khykbbaabbbbbbbbbkoyhk.",
      ".kykbaabbbbabbbbabbbkyk.",
      ".kykbbbbbkbsbksbksbbkyk.",
      ".kykbbkbkssssskssskbkyo.",
      ".kokbksssssssssssssbkok.",
      ".kokbssskksssssskksskook",
      ".kokbssskwsssssskwsskok.",
      ".kokbssskksssssskksskok.",
      ".kookspppsssskssssppskok.",
      "..kokssssskssssksssskok..",
      "...kokssssskkksssskok...",
      "....kokksssssssskkok....",
      "...kyyyokkkkkkkkoyyyk...",
      "..kyyybboyykkyyobbyyyk..",
      ".khyykbbbyywwyybbbkyyhk.",
      ".kyyykbbbyykkyybbbkyyyk.",
      ".kkkkkkkkkkkkkkkkkkkkkk.",
    ],
    0,
    0,
    1,
    {
      k: "#07152d",
      o: "#e58322",
      h: "#ffeb7a",
      y: "#ffc92f",
      p: "#fb8e68",
      w: "white",
      b: "#422949",
      s: "#ffddb0",
      a: "#744456",
    },
  );
}
function homeArt() {
  const canvas = $("#room"),
    p = drawing(canvas),
    { r, grad, line, c, glow } = p;
  const random = seed(23),
    dark = night(),
    wood = "#321e3a";
  grad(0, 86, ...(dark ? ["#0b1536", "#193468", "#1a5085"] : ["#2661a4", "#8fd7f2", "#456092"]));
  for (let x = 0; x < 208; x += 13) {
    let y = random(32) + 13;
    r(x, y, 12, 58, dark ? "#091735" : "#456a9c");
    r(x + 3, y - 3, 6, 4, "#385382");
    for (let j = y + 3; j < 64; j += 6)
      for (let a = 0; a < 2; a++)
        r(x + 2 + a * 5, j, 3, 3, random(3) ? (dark ? "#224171" : "#91bddb") : "#ffdd91");
  }
  for (let x = 17; x < 182; x += 38) {
    r(x, 50, 32, 18, "#234377");
    for (let i = 0; i < 16; i++) r(x + i, 50 - i, 33 - 2 * i, 1, "#142e62");
    r(x + 4, 54, 7, 10, "#8fcfea");
    r(x + 16, 54, 11, 10, "#ffda8b");
    r(x + 21, 54, 1, 10, "#453960");
  }
  if (dark) {
    r(0, 57, 208, 16, "#16548a");
    for (let i = 0; i < 65; i++) r(random(208), 57 + random(14), random(8), 1, "#4d9cc5");
  }
  const bg = buffer(208, 86);
  bg.getContext("2d").drawImage(canvas, 0, 0);
  loop(canvas, (t) => {
    c.drawImage(bg, 0, 0);
    rain(p, t, 208, 77, value("rain") * 2, 28);
    r(0, 0, 208, 5, wood);
    r(0, 69, 208, 17, wood);
    r(0, 70, 208, 2, "#d28258");
    for (let x of [47, 102, 159]) {
      r(x, 0, 4, 70, wood);
      r(x, 5, 1, 64, "#965267");
    }
    for (let i of [0, 1]) {
      c.save();
      if (i) {
        c.translate(208, 0);
        c.scale(-1, 1);
      }
      r(0, 0, 32, 86, "#633753");
      for (let y = 0; y < 76; y++) {
        let x = Math.floor(46 - 10 * Math.sin(y / 32));
        r(31, y, x - 30, 1, "#193461");
        r(x - 4, y, 3, 1, "#3f6094");
        r(x - 9, y, 3, 1, "#2e4579");
      }
      r(28, 47, 10, 4, "#dda056");
      c.restore();
    }
    r(0, 55, 32, 29, "#46213c");
    r(0, 55, 32, 2, "#fd9961");
    r(14, 31, 2, 24, "#ffbe58");
    r(9, 54, 12, 1, "#ffda7a");
    glow(15, 34, 35, "#ff9d32bb");
    for (let i = 0; i < 12; i++) r(6 - i / 3, 24 + i, 18 + (2 * i) / 3, 1, i < 10 ? "#ffce58" : "#fffc97");
    r(180, 33, 28, 47, wood);
    for (let j of [37, 53, 69]) {
      for (let i = 0; i < 5; i++)
        r(183 + i * 5, j + (i % 3), 4, 12, ["#da6040", "#fab85b", "#805578", "#5a97ae", "#d18d6a"][i]);
      r(180, j + 12, 29, 2, "#9e5551");
    }
    r(188, 24, 11, 9, "#fc9563");
    r(186, 22, 15, 3, "#ffbd73");
    for (let i = 0; i < 5; i++)
      line(193, 22, 181 + i * 5, 11 + Math.abs(2 - i) * 3, i % 2 ? "#26877e" : "#57ac82", 3);
    r(43, 79, 105, 8, "#a55549");
    r(40, 77, 111, 4, "#e59255");
    r(40, 77, 111, 1, "#ffce7e");
    r(61, 68, 10, 9, "#f6d7af");
    r(70, 70, 4, 5, "#f6d7af");
    r(71, 71, 2, 3, "#522335");
    r(101, 74, 17, 3, "#131932");
    r(103, 74, 13, 1, "#73e2ff");
    // Emergency bag beside the table
    r(151, 60, 22, 24, "#9f3130");
    r(154, 56, 16, 24, "#f3672e");
    r(154, 68, 16, 12, "#c64325");
    r(154, 69, 16, 2, "#ffbc45");
    r(159, 73, 6, 2, "white");
    r(161, 71, 2, 6, "white");
  });
}

function systemView() {
  const level = value("level");
  const stations = [
    ["rain", "rain", "雨量計"],
    ["level", "water", "水位計"],
    ["cam", "camera", "カメラ"],
  ];
  const ranks = ["平常", "50%水位", "80%水位（避難判断の目安）", "氾濫危険水位", "氾濫発生"];
  const chosen = [0, 50, 80, 90, 100].filter((v) => level >= v).length - 1;
  return `<section>${heading("水防災システム", "東京都水防災総合情報システム・模擬")}
    <div class="row mapTitle"><b><ruby>${stage().river}<rt>${stage().reading}</rt></ruby> 流域（架空）</b><small>観測所をタップ</small></div>
    <div class="map">
      <svg viewBox="0 0 360 194" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
        <defs><pattern id="road" width="47" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(-19)">
        <rect width="47" height="36" fill="#d1dfeb"/><path d="M0 0H47V36H0Z M25 0V36M0 19H25" fill="none" stroke="#f7fbfe" stroke-width="4"/></pattern></defs>
        <rect width="360" height="194" fill="url(#road)"/>
        <path fill="#94cfac" d="m203 8 57-18 11 34-57 18zM0 129l42-14 12 33-54 17zM290 185l50-18 10 27h-58z"/>
        <path d="M45 194L360 14M115-5l73 205M0 98L360 147" stroke="white" stroke-width="8" fill="none"/>
        <path d="M-20 41Q73 186 163 94T381 153" fill="none" stroke="#62bfe9" stroke-width="26"/>
        <path d="M-20 41Q73 186 163 94T381 153" fill="none" stroke="#279ad7" stroke-width="16"/>
        <path d="M75 97L62 148M212 26l21 57M345 86l-34 41" stroke="#fff7cc" stroke-width="10"/>
      </svg>
      ${stations.map(([key, id, name]) => `<button data-act="${key}" class="pin ${key}">${icon(id, 22)}${name}</button>`).join("")}
      <span>${icon("home", 17)} 自宅</span>
    </div>
    <div class="dataPair">${["rain", "level"].map((key, i) => `<button data-act="${key}"><span>${i ? "現在の水位" : "時間雨量"}</span><b>${value(key)}<small> ${i ? "%" : "mm"}</small></b>${icon("next", 18)}</button>`).join("")}</div>
    <div class="legend"><h3>水位の凡例 <small>訓練用</small></h3>
      ${ranks.map((label, i) => `<div class="rank ${i === chosen ? "current" : ""}"><i style="background:${["#389bff", "#ffe246", "#ff8b40", "#bb77fc", "#030409"][i]}"></i>${label}${i === chosen ? "<b>現在</b>" : ""}</div>`).join("")}
    </div>
    <p class="note">このゲームでは護岸高を100%とした架空の目盛りを使用。実際の80%水位と氾濫危険水位は河川ごとに適用が異なります。特定の水位まで避難を待たないでください。</p>
  </section>`;
}
function station(key) {
  if (key === "cam") {
    modal(
      "河川カメラ",
      `<p>${stage().river}・${stage().bridge}　${now()} 時点</p><canvas id="preview" width="240" height="144" aria-label="河川のプレビュー"></canvas><button class="primary" data-act="live">${icon("camera")}ライブ映像を見る</button>`,
    );
    cameraArt(0, "#preview");
    return;
  }
  record(key);
  const level = key === "level",
    v = value(key),
    unit = level ? "%" : "mm",
    prev = value(key, 1);
  const pts = Array.from({ length: 7 }, (_, i) => [39 + i * 45, 146 - value(key, 6 - i) * 1.3]);
  const line = pts.map((xy) => xy.join(",")).join(" ");
  modal(
    level ? "水位グラフ" : "時間雨量グラフ",
    `<p>${stage().river}・${level ? stage().bridge + " 水位計" : "上流 雨量計"}</p>
    <div class="row metric"><strong>${v} ${unit}</strong><span>${stage().step}分で +${v - prev}${level ? "ポイント" : " mm"}</span></div>
    <svg viewBox="0 0 338 178" class="graph" role="img" aria-label="${stage().step}分ごとの${level ? "水位" : "時間雨量"}の推移 ${pts.map((_, i) => value(key, 6 - i)).join("、")} ${unit}">
    ${[0, 25, 50, 75, 100].map((n) => `<g transform="translate(0 ${146 - n * 1.3})"><path d="M36 0H318" stroke="#31517a"/><text x="30" y="5" text-anchor="end">${n}</text></g>`).join("")}
    <polygon points="39,146 ${line} 309,146" fill="#30c9ff27"/>
    <polyline points="${line}" fill="none" stroke="#51dfff" stroke-width="4"/>
    ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 6 ? 6 : 4}" fill="${i === 6 ? "#ffdb46" : "#adf7ff"}"/>${i % 2 ? "" : `<text x="${x}" y="168" text-anchor="middle">${timeBefore((6 - i) * stage().step)}</text>`}`).join("")}</svg>
    <p>${level ? `水位は護岸高の${prev}%から${v}%${night() ? "へ。氾濫危険水位に達した。道路も冠水している。" : "へ上昇中だ。80%に届く前でも、早めに避難を判断しよう。"}` : `各時刻までの１時間に降った雨の量だよ。${prev} mm から ${v} mm に増えたね。線が急なほど、短時間で雨が強まっているよ。`}</p>
    <button class="primary" data-act="close">${icon("check")}確認した</button>
  `,
  );
}
function liveView() {
  record("live");
  return `<section>${heading("水防ライブカメラ", "東京都水防チャンネル・模擬")}
    <div class="feed">
      <canvas id="river" width="240" height="144" aria-label="護岸の水位標と河川の流れ"></canvas>
      <b id="badge">● LIVE</b><time id="stamp"></time>
      <span data-spoken="${stage().river}　${stage().bridge}"><ruby>${stage().river}<rt>${stage().reading}</rt></ruby>　<ruby>${stage().bridge}<rt>${stage().bridgeReading}</rt></ruby></span>
    </div>
    <div class="switch"><button data-act="previous" aria-pressed="false">${stage().step}分前</button><button data-act="replay" aria-pressed="false">${icon("play", 15)}変化を再生</button><button data-act="current" aria-pressed="true">現在</button></div>
    <div class="analysis" id="cameraNote"></div>
    <button class="primary" data-act="act">行動選択に戻る ${icon("next")}</button>
    <p class="note">増水時は絶対に川へ近づかないでください。安全な場所から東京都水防チャンネルで確認しましょう。</p>
  </section>`;
}
function cameraArt(back, selector = "#river", replay = false) {
  const canvas = $(selector),
    p = drawing(canvas),
    { c, r, line, grad, glow } = p;
  const n = night(),
    water = value("level", back),
    amount = value("rain", back),
    mud = amount >= 25;
  const stamp = $("#stamp"),
    start = performance.now() / 1000;
  if (stamp) {
    $("#badge").textContent = replay ? "早送り" : back ? "録画" : "● LIVE";
    $("#badge").classList.toggle("past", !!back || replay);
    const active = replay ? "replay" : back ? "previous" : "current";
    for (const key of ["previous", "current", "replay"])
      $(`[data-act="${key}"]`).setAttribute("aria-pressed", String(key === active));
    $("#cameraNote").innerHTML =
      `<div class="row"><b>水位 ${water}%</b><b>時間雨量 ${amount} mm</b></div><p>${!mud ? "まだ青みが残り、流れは比較的穏やかだ。水位標の下の方まで水面が来ている。" : water >= 90 ? "激しい雨で視界が悪い。茶色い濁流が護岸の上端すれすれまで迫っている！" : "水が茶色く濁り、流れが速くなった。水位標の目盛りが次々と水に隠れていくよ。"}</p>`;
  }
  if (replay)
    $("#cameraNote").innerHTML =
      `<div class="row"><b>水位 ${value("level", 1)} → ${water}%</b><b>雨量 ${value("rain", 1)} → ${amount} mm</b></div><p>直近${stage().step}分間の変化を早送り中。護岸の水位標と川の色に注目！</p>`;
  grad(0, 84, ...(n ? ["#06122e", "#485578"] : ["#516d86", "#d5e4e8"]));
  const random = seed(344);
  for (let x = 0; x < 240; x += 12) {
    let h = random(28) + 8;
    r(x, 55 - h, 11, h, n ? "#162037" : "#4c6577");
    for (let y = 58 - h; y < 54; y += 5)
      for (let a = 0; a < 2; a++) r(x + 2 + a * 5, y, 3, 3, random(3) ? "#7896ac" : "#ffd784");
  }
  for (let i = 0; i < 65; i++) {
    const x = random(240);
    if (x < 88 || x > 152) r(x, 35 + random(11), random(13), 19, ["#1e4147", "#2c554f", "#113143"][random(3)]);
  }
  r(0, 49, 240, 6, "#1b313f");
  r(0, 49, 240, 1, "#cce0e8");
  for (let i = 0; i < 240; i += 6) r(i, 45, 1, 4, "#314957");
  r(0, 45, 240, 1, "#314957");
  r(96, 54, 6, 12, "#25324a");
  r(142, 54, 6, 12, "#25324a");
  for (let s of [-1, 1]) {
    for (let i = 0; i < 120; i++) {
      const x = 120 + s * i,
        h = Math.round(i * 0.72);
      r(x, 55, 1, h + 8, n ? "#283342" : "#596878");
      r(x, 55, 1, Math.floor(h * 0.16), "#293f51");
      if (i % 14 === 0) r(x, 55, 1, h + 7, "#304556");
    }
    for (let k = 0; k < 7; k++) line(120, 56, 120 + s * 120, 65 + k * 15, "#394656");
    line(120, 55, 120 + s * 120, 64, "#bbd1d9", 2);
    line(120, 54, 120 + s * 120, 50, "#0d2032");
    for (let x = 30; x < 120; x += 14) r(120 + s * x, 51, 1, 5 + x * 0.07, "#0d2032");
    r(120 + s * 62, 29, 2, 31, "#233443");
    glow(120 + s * 62, 30, 15, "#ffcf6188");
    r(119 + s * 62, 29, 4, 2, "#ffebb3");
  }
  const bg = buffer(240, 144);
  bg.getContext("2d").drawImage(canvas, 0, 0);
  const previousLevel = value("level", 1),
    previousAmount = value("rain", 1);
  const clear = ["#133f64", "#43a0ad", "#235a76", "#aadddf", "#1b5974"];
  const brown = ["#603621", "#df9654", "#b06f44", "#ecb26d", "#562e20"];
  const waveSeed = seed(138);
  const waves = Array.from({ length: 1450 }, () => ({
    depth: waveSeed(10000) / 10000,
    side: waveSeed(480) - 240,
    size: waveSeed(10),
    hue: waveSeed(5),
    foam: waveSeed(15) === 1,
  }));
  let motion = 0,
    last = start;
  loop(canvas, (t) => {
    const fraction = replay ? Math.min(1, (t - start) / 4) : 1;
    if (replay && fraction === 1) {
      cameraArt(0);
      return false;
    }
    const level = previousLevel + (water - previousLevel) * fraction;
    const intensity = previousAmount + (amount - previousAmount) * fraction;
    const remaining = replay ? Math.ceil((1 - fraction) * stage().step * 60) : back * stage().step * 60;
    if (stamp)
      stamp.textContent =
        timeBefore(Math.ceil(remaining / 60)) +
        ":" +
        String(replay ? (60 - (remaining % 60)) % 60 : Math.floor(t - start) % 60).padStart(2, "0");
    c.drawImage(bg, 0, 0);
    const surface = 128 - level * 0.68 + Math.sin(t * 2) * 1.2;
    // Perspective of the two retaining walls and a fixed staff gauge.
    r(195, 57, 15, 80, "#152135");
    r(196, 58, 12, 77, "#fff7d9");
    for (let i = 0; i < 36; i++) r(196, 60 + i * 2, i % 5 ? 5 : 10, 1, i < 10 ? "#d32324" : "#0b1728");
    r(206, 60, 2, 14, "#da2828");
    r(206, 74, 2, 20, "#ffb527");
    motion += (t - last) * (0.044 + level * 0.0032);
    last = t;
    const murk = Math.max(0, Math.min(1, (intensity - 18) / 7));
    const base = n ? "#634638" : "#8d5032";
    for (let x = 0; x < 240; x++) {
      const top = 55 + ((surface - 55) * Math.abs(x - 120)) / 81 + Math.sin(t * 3 + x * 0.37);
      r(x, top, 1, 145 - top, "#2c7390");
      c.globalAlpha = murk;
      r(x, top, 1, 145 - top, base);
      c.globalAlpha = 1;
    }
    for (const [i, wave] of waves.entries()) {
      const q = (wave.depth + motion) % 1,
        dx = wave.side * q;
      const x = 120 + dx,
        y = 56 + q * 90;
      if (x < 0 || x > 240 || y < 59 + ((surface - 55) * Math.abs(dx)) / 81) continue;
      const palette = i % 50 < 50 * murk ? brown : clear;
      const col = wave.foam ? "#fff4c4" : palette[wave.hue];
      r(x, y, 1 + q * wave.size, 1, col);
      if (i % 11 === 0) line(x, y, x + dx * 0.05, y + q * 6, col);
    }
    rain(p, t, 240, 144, intensity * 4, 38);
    if (n) r(0, 0, 240, 144, "#00133254");
  });
}

function advance(turn) {
  g.turn = turn;
  g.news = ["system", "live"];
  render();
  [740, 590].forEach((v, i) => tone(v, 0.23, 0.18 * i, 0.024, "square"));
  $("#announce").textContent = now() + " " + eventNow().slice(1).join(" ");
}
function takeAction(key) {
  const second = g.id === 2;
  g.ap--;
  if (key === "bridge") {
    log("橋まで見に行った", "増水した川に接近。橋の上でも危険です。");
    return finish(
      false,
      "川に近づいてしまった",
      "都内の中小河川は短い豪雨でも一気に増水します。絶対に川へ近づかず、安全な場所から東京都水防チャンネルのライブカメラで確認しましょう。",
    );
  }
  if (key === "stay") {
    log("１階で待機", "上階に移る機会を逃しました。");
    return finish(
      false,
      "１階が浸水！",
      "道路冠水後は外へ出ず、すぐに浸水の及ばない上階など、少しでも安全な場所へ移りましょう。",
    );
  }
  if (key === "wait") {
    g.waits++;
    log(
      "自宅で様子を見た",
      second ? "明るいうちに安全な道を通れる機会を逃しました。" : "中小河川はわずか10分でも急増水します。",
    );
    if (second) {
      g.checkedBeforeNight = !!informed();
      g.seen = {};
      return advance(2);
    }
    if (!g.ap || (!g.ready && g.turn === 1)) {
      g.turn = 3;
      return finish(
        false,
        "川が氾濫、道路が冠水",
        "準備と移動を終える時間が足りませんでした。早めの行動が大切です。すでに外が危険なら、無理に出ず、より安全な上階などへ移ってください。",
      );
    }
    return advance(g.turn + 1);
  }
  if (key === "prep" || key === "call") {
    g.ready = true;
    g.informed = !!informed();
    log(
      second ? "祖母と家族に連絡" : "持ち出し袋と経路を確認",
      second
        ? "移動に時間がかかる人と早めに連絡し、開設済みの避難先を共有しました。"
        : "水・薬・携帯電話を用意し、川や地下道を避ける経路を選びました。",
      10,
    );
    return advance(g.turn + 1);
  }
  if (key === "go" && night()) {
    log("冠水した道へ出た", "水面下の段差や開いたマンホールは見えません。");
    return finish(
      false,
      "冠水路で足を取られた",
      "夜間の豪雨で道路が冠水しています。外を歩くのは危険です。この家では、想定浸水深より高く、崖から離れた３階へ直ちに移るのがより安全です。",
    );
  }
  if (!informed() && !(key === "up" && g.checkedBeforeNight)) {
    const missing = [!g.seen[evidenceKey()] ? dataName() + "グラフ" : "", !g.seen.live ? "ライブ映像" : ""]
      .filter(Boolean)
      .join("と");
    log(key === "up" ? "３階への移動を選んだ" : "避難所への移動を選んだ", missing + "を確認できていません。");
    return finish(
      false,
      "情報収集ミッション未達",
      `訓練では${missing}も見て、行動の根拠を確かめよう。実際に危険が迫ったら、情報の確認を待たずに、すぐ安全確保を優先してください。`,
    );
  }
  if (key === "up") {
    log("自宅３階へ垂直避難", "移動中の被災を避け、想定浸水深より高い部屋へ移れました。", 12);
    return finish(
      true,
      "上階へ避難できた！",
      "道路が冠水した今は、頑丈な自宅での垂直避難が最善です。屋内安全確保には家の立地・浸水深・孤立に備えた備蓄の確認が必要です。逃げ遅れた場合の緊急安全確保で、必ず助かるとは限りません。",
    );
  }
  if (!g.ready) {
    log("ひとりで移動を選んだ", "祖母や家族と避難先を共有できていません。");
    return finish(
      false,
      "家族と合流できなかった",
      "移動に時間がかかる家族には早めに連絡し、安全なうちに一緒に避難しましょう。危険な中を迎えに戻るのは避けてください。",
    );
  }
  log(
    second ? "家族と水平避難" : "高台の避難所へ移動",
    g.informed
      ? "観測情報をもとに、道路が安全なうちに移動できました。"
      : "避難前に根拠を確認できました。次は準備段階でも観測情報を活用しよう。",
    20 - (g.informed ? 0 : 5) - 5 * g.waits,
  );
  return finish(
    true,
    second ? "家族全員、避難完了！" : "高台に到着！",
    second
      ? "明るく、道路が冠水する前に、洪水時に使える高台の指定避難所へ水平避難できました。夜間に道路が冠水していたら、無理に外へ出ず上階などで安全を確保しましょう。"
      : "都市の中小河川は舗装された街から雨水が集まり、一気に増水します。時間雨量の急増と茶色い濁流は警戒のサイン。水位が低くても油断せず、早めに行動しましょう。",
  );
}
function realQuest() {
  const links = [
    ["東京都水防災総合情報システム", "スマホ版", "https://www.kasen-suibo.metro.tokyo.lg.jp/s/tsim0401g.html"],
    [
      "東京都水防災総合情報システム",
      "PC版",
      "https://www.kasen-suibo.metro.tokyo.lg.jp/im/uryosuii/tsim0102g.html",
    ],
    ["東京都水防チャンネル", "YouTube ライブ配信", "https://www.youtube.com/@TokyoSuibou/streams"],
  ];
  return `<section class="real"><div class="row"><div class="tag">リアルクエスト</div>${voiceButton("real")}</div><h2>あなたの街の観測所を確認しよう</h2><p>今のうちに、自宅の近くの雨量計・水位計と河川カメラを探してみよう。</p>
  ${links.map(([a, b, url]) => `<a data-spoken="${a}、${b}" href="${url}" target="_blank" rel="noopener noreferrer"><span>${a}<small>${b}</small></span>${icon("external", 19)}</a>`).join("")}
  <p class="note">公式サイトを新しいタブで開きます。ゲーム内の地名・観測値・映像は架空です。実際の避難先と経路は自治体のハザードマップで確認してください。</p></section>`;
}
function report(result) {
  return `<section class="report"><div class="row"><h3>STAGE 0${result.id}　行動ログ</h3><b>${result.score} / 50 点</b></div>
    <ol>${result.log.map((e) => `<li><div class="row"><time>${e.time}</time><strong>${e.label}</strong>${e.points ? `<b>+${e.points}</b>` : ""}</div><p>${e.note}</p></li>`).join("")}</ol></section>`;
}
function finish(ok, name, reason) {
  stopMusic();
  cancelAnimationFrame(animation);
  (ok ? [523, 659, 784, 1047] : [392, 311, 196]).forEach((v, i) => tone(v, 0.55, i * 0.14, 0.07));
  const result = { id: g.id, score: g.log.reduce((n, e) => n + e.points, 0), log: g.log };
  const complete = ok && g.id === 2,
    next = ok && !complete;
  if (next) firstResult = result;
  const total = result.score + (complete ? firstResult.score : 0);
  screenBox.innerHTML = `<main class="result ${ok ? "win" : "loss"}">
    <div class="row"><b class="tag">${complete ? "QUEST CLEAR" : next ? "STAGE 01 CLEAR" : "GAME OVER"}</b>${voiceButton()}${settingsButton()}${soundButton()}</div>
    <div class="medal">${icon(ok ? "trophy" : "warn", 44)}</div>
    <h2>${name}</h2>
    <div class="score">${total}<small> / ${complete ? 100 : 50} 点</small></div>
    <p>${reason}</p>
    <button class="primary" data-act="${next ? "next" : "retry"}">${next ? "ステージ２へ" : complete ? "ステージ２の別の道を試す" : "このステージに再挑戦"}${icon("next")}</button>
    <div class="logSpeaker row"><strong>行動ログを聞く</strong>${voiceButton("log")}</div>${report(result)}${complete ? report(firstResult) : ""}
    ${next ? "" : realQuest()}
    <button class="secondary" data-act="title">タイトルに戻る</button>
  </main>`;
  readPage();
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".real a")) stopVoice();
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const key = btn.dataset.act;
  if (key === "listen") {
    const group = btn.dataset.group;
    if (playing && voiceGroup === group) {
      stopVoice();
      return;
    }
    if (muted) {
      muted = false;
      document.querySelectorAll('[data-act="sound"]').forEach((b) => (b.outerHTML = soundButton()));
    }
    if (ctx) initSound();
    readPage(true, group);
    return;
  }
  if (key === "settings") {
    audioSettings();
    return;
  }
  if (key === "voiceToggle" || key === "musicToggle") {
    if (key === "musicToggle") bgmEnabled = !bgmEnabled;
    else {
      voiceEnabled = !voiceEnabled;
      if (!voiceEnabled) stopVoice();
    }
    $(".mixer").outerHTML = settings();
    mix();
    return;
  }
  if (key === "sound") {
    muted = !muted;
    if (ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.01);
      if (!muted) initSound();
    }
    btn.outerHTML = soundButton();
    if (muted) stopVoice();
    else {
      tone(740, 0.2);
      if (!$(".title")) readPage();
    }
    return;
  }
  if (key === "start") {
    try {
      initSound();
    } catch {
      ctx = null;
    }
    initStage(1);
    return;
  }
  if (ctx && !muted && ctx.state !== "running") initSound();
  stopVoice();
  tone(620, 0.09, 0, 0.025);
  switch (key) {
    case "title":
      title();
      break;
    case "help":
      help();
      if (ctx) readPage();
      break;
    case "close":
      closeModal();
      break;
    case "next":
      initStage(2);
      break;
    case "retry":
      initStage(g.id);
      break;
    case "rain":
    case "level":
    case "cam":
      station(key);
      readPage();
      break;
    case "current":
    case "previous":
      cameraArt(key === "current" ? 0 : 1);
      readPage();
      break;
    case "replay":
      cameraArt(0, "#river", true);
      readLines([$("#cameraNote p")]);
      break;
    case "act":
    case "system":
    case "live":
      g.tab = key;
      g.news = g.news.filter((n) => n !== key);
      render();
      break;
    default:
      takeAction(key);
  }
});
document.addEventListener("keydown", (e) => {
  if (layer.hidden) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "Tab") {
    const items = layer.querySelectorAll("button"),
      a = items[0],
      b = items[items.length - 1];
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      b.focus();
    } else if (!e.shiftKey && document.activeElement === b) {
      e.preventDefault();
      a.focus();
    }
  }
});
layer.addEventListener("click", (e) => {
  if (e.target === layer) closeModal();
});
