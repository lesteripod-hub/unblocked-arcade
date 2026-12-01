const modal = document.getElementById('gameModal');
const stage = document.getElementById('gameStage');
const title = document.getElementById('gameTitle');
let activeCleanup = null;

document.querySelectorAll('.game-card').forEach(card => {
  card.querySelector('.card-info').addEventListener('click', () => openGame(card.dataset.game, card.dataset.title));
});

document.getElementById('backButton').addEventListener('click', closeGame);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeGame();
});
modal.addEventListener('click', e => { if (e.target === modal) closeGame(); });
document.getElementById('searchInput').addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  document.querySelectorAll('.game-card').forEach(card => card.style.display = card.dataset.title.toLowerCase().includes(q) ? '' : 'none');
});
document.querySelectorAll('.nav-link').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  if (button.dataset.view === 'favorites') {
    const fav = localStorage.getItem('favoriteGame');
    document.querySelectorAll('.game-card').forEach(card => card.style.display = card.dataset.game === fav ? '' : 'none');
  } else document.querySelectorAll('.game-card').forEach(card => card.style.display = '');
}));

const favButton = document.getElementById('favoriteButton');
favButton.addEventListener('click', () => {
  const game = modal.dataset.game;
  const isFav = localStorage.getItem('favoriteGame') === game;
  localStorage.setItem('favoriteGame', isFav ? '' : game);
  favButton.textContent = isFav ? '♡' : '♥';
});

function openGame(game, name) {
  if (activeCleanup) activeCleanup();
  modal.dataset.game = game;
  title.textContent = name.toUpperCase();
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  favButton.textContent = localStorage.getItem('favoriteGame') === game ? '♥' : '♡';
  stage.innerHTML = '';
  if (game === 'snake') activeCleanup = snakeGame();
  if (game === 'tetris') activeCleanup = tetrisGame();
  if (game === 'memory') activeCleanup = memoryGame();
  if (game === 'pong') activeCleanup = pongGame();
  if (game === 'cars') activeCleanup = carsGame();
  if (game === 'pulse') activeCleanup = pulseGame();
  if (game === 'runner') activeCleanup = runnerGame();
  if (game === 'tiny-blocks') activeCleanup = tinyBlocksGame();
}
function closeGame() {
  if (activeCleanup) activeCleanup();
  activeCleanup = null;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  stage.innerHTML = '';
}

function makeCanvas(size = 600) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  stage.appendChild(canvas);
  return canvas;
}
function overlay(html) {
  const el = document.createElement('div');
  el.className = 'game-overlay';
  el.innerHTML = html;
  stage.appendChild(el);
  return el;
}

function snakeGame() {
  const canvas = makeCanvas(600), ctx = canvas.getContext('2d');
  const cell = 30, cols = 20;
  let snake, dir, food, timer, score, ended;
  function reset() {
    snake = [{x:10,y:10},{x:9,y:10},{x:8,y:10}]; dir = {x:1,y:0};
    food = {x:15,y:10}; score = 0; ended = false;
  }
  reset();
  function key(e) {
    const map = {ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
    if (!map[e.key]) return;
    e.preventDefault();
    const next = map[e.key];
    if (next[0] !== -dir.x || next[1] !== -dir.y) dir = {x:next[0],y:next[1]};
  }
  function loop() {
    if (ended) return;
    const head = {x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if (head.x<0||head.y<0||head.x>=cols||head.y>=cols||snake.some(p=>p.x===head.x&&p.y===head.y)) {
      ended=true; clearInterval(timer);
      const o=overlay(`<h2>GAME OVER</h2><p>Score: ${score}</p><button>PLAY AGAIN</button>`);
      o.querySelector('button').onclick=()=>{o.remove();reset();timer=setInterval(loop,100);draw();};
      return;
    }
    snake.unshift(head);
    if (head.x===food.x&&head.y===food.y) {
      score++;
      do { food={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*cols)}; } while(snake.some(p=>p.x===food.x&&p.y===food.y));
    } else snake.pop();
    draw();
  }
  function draw() {
    ctx.fillStyle='#171722'; ctx.fillRect(0,0,600,600);
    ctx.strokeStyle='#26262e'; ctx.lineWidth=1;
    for(let i=0;i<=cols;i++){ctx.beginPath();ctx.moveTo(i*cell,0);ctx.lineTo(i*cell,600);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*cell);ctx.lineTo(600,i*cell);ctx.stroke();}
    ctx.fillStyle='#ff7043'; ctx.fillRect(food.x*cell+6,food.y*cell+6,18,18);
    snake.forEach((p,i)=>{ctx.fillStyle=i?'#b7ff32':'#dfff91';ctx.fillRect(p.x*cell+3,p.y*cell+3,24,24);});
    ctx.fillStyle='#f3f1eb';ctx.font='900 20px Arial';ctx.fillText('SCORE '+score,15,28);
  }
  window.addEventListener('keydown',key); draw(); timer=setInterval(loop,100);
  return ()=>{clearInterval(timer);window.removeEventListener('keydown',key);};
}

function carsGame() {
  const canvas = makeCanvas(600), ctx = canvas.getContext('2d');
  const lanes = [170, 275, 380, 485];
  let lane = 1, enemies = [], score = 0, speed = 5, timer, ended = false;

  function spawn() {
    const used = new Set(enemies.filter(car => car.y < 180).map(car => car.lane));
    let available = lanes.map((_, i) => i).filter(i => !used.has(i));
    if (!available.length) available = lanes.map((_, i) => i);
    const index = available[Math.floor(Math.random() * available.length)];
    enemies.push({ lane: index, y: -100, color: ['#ff7043', '#7c5cff', '#59d8dc'][Math.floor(Math.random() * 3)] });
  }

  function key(e) {
    if (!['ArrowLeft', 'a', 'A', 'ArrowRight', 'd', 'D'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') lane = Math.max(0, lane - 1);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') lane = Math.min(lanes.length - 1, lane + 1);
  }

  function reset() {
    lane = 1; enemies = []; score = 0; speed = 5; ended = false;
    clearInterval(timer); timer = setInterval(loop, 16); draw();
  }

  function loop() {
    if (ended) return;
    if (Math.random() < 0.018) spawn();
    enemies.forEach(car => car.y += speed);
    enemies = enemies.filter(car => {
      if (car.y > 620) { score += 10; speed = Math.min(11, 5 + score / 250); return false; }
      return true;
    });

    const playerY = 470;
    const hit = enemies.some(car => car.lane === lane && car.y + 80 > playerY && car.y < playerY + 100);
    if (hit) {
      ended = true;
      clearInterval(timer);
      const o = overlay(`<h2>CRASH!</h2><p>Score: ${score}</p><button>RACE AGAIN</button>`);
      o.querySelector('button').onclick = () => { o.remove(); reset(); };
    }
    draw();
  }

  function draw() {
    ctx.fillStyle = '#171722';
    ctx.fillRect(0, 0, 600, 600);
    ctx.fillStyle = '#34343d';
    ctx.fillRect(100, 0, 400, 600);
    ctx.fillStyle = '#b7ff32';
    ctx.fillRect(92, 0, 8, 600);
    ctx.fillRect(500, 0, 8, 600);

    ctx.fillStyle = '#f3f1eb';
    for (let y = -40 + (score * 2 % 100); y < 600; y += 100) {
      for (let x = 205, i = 0; i < 3; x += 105, i++) ctx.fillRect(x, y, 6, 48);
    }

    enemies.forEach(car => drawCar(lanes[car.lane], car.y, car.color));
    drawCar(lanes[lane], 470, '#b7ff32');

    ctx.fillStyle = '#f3f1eb';
    ctx.font = '900 20px Arial';
    ctx.fillText('SCORE ' + score, 118, 35);
  }

  function drawCar(x, y, color) {
    ctx.fillStyle = '#111116';
    ctx.fillRect(x - 28, y - 3, 56, 106);
    ctx.fillStyle = color;
    ctx.fillRect(x - 25, y, 50, 100);
    ctx.fillStyle = '#25252d';
    ctx.fillRect(x - 19, y + 18, 38, 31);
    ctx.fillStyle = '#fff45c';
    ctx.fillRect(x - 20, y + 82, 12, 8);
    ctx.fillRect(x + 8, y + 82, 12, 8);
  }

  window.addEventListener('keydown', key);
  timer = setInterval(loop, 16);
  draw();
  return () => { clearInterval(timer); window.removeEventListener('keydown', key); };
}

function pulseGame() {
  const canvas = makeCanvas(600), ctx = canvas.getContext('2d');
  canvas.height = 400;

  const ground = 320, size = 34, playerX = 105, speed = 280;
  let player, obstacles, score, running, gameOver, frame, lastTime, prompt;

  function reset() {
    player = { y: ground - size, velocity: 0, rotation: 0, grounded: true };
    obstacles = [{ x: 590, type: 'spike', width: 38, height: 38 }];
    score = 0;
    gameOver = false;
    running = true;
    lastTime = 0;
    prompt?.remove();
    frame = requestAnimationFrame(loop);
    draw();
  }

  function start() {
    if (!running && !gameOver) reset();
  }

  function jump() {
    if (player.grounded && running) {
      player.velocity = -570;
      player.grounded = false;
    }
  }

  function key(e) {
    if (e.code !== 'Space' && e.code !== 'ArrowUp' && e.code !== 'KeyW') return;
    e.preventDefault();
    if (!running && !gameOver) start();
    else jump();
  }

  function pointer() {
    if (!running && !gameOver) start();
    else jump();
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.032);
    lastTime = now;
    score += dt * 10;

    player.velocity += 1650 * dt;
    player.y += player.velocity * dt;
    if (player.y >= ground - size) {
      player.y = ground - size;
      player.velocity = 0;
      player.grounded = true;
      player.rotation = 0;
    } else {
      player.rotation += dt * 7;
    }

    obstacles.forEach(obstacle => { obstacle.x -= speed * dt; });
    obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.width > -10);
    const last = obstacles[obstacles.length - 1];
    if (last.x < 620) {
      const gap = 270 + Math.random() * 145;
      const type = Math.random() < 0.72 ? 'spike' : 'block';
      obstacles.push({
        x: last.x + gap,
        type,
        width: type === 'spike' ? 38 : 40,
        height: type === 'spike' ? 38 : 46
      });
    }

    const hit = obstacles.some(obstacle => {
      const obstacleTop = ground - obstacle.height;
      return playerX + size - 5 > obstacle.x + 5 &&
        playerX + 5 < obstacle.x + obstacle.width - 5 &&
        player.y + size - 4 > obstacleTop;
    });
    if (hit) {
      finish();
      return;
    }

    draw();
    frame = requestAnimationFrame(loop);
  }

  function finish() {
    running = false;
    gameOver = true;
    const result = overlay(`<h2>RUN OVER</h2><p>Score: ${Math.floor(score)}</p><button>TRY AGAIN</button>`);
    result.querySelector('button').onclick = () => { result.remove(); reset(); };
  }

  function draw() {
    ctx.fillStyle = '#171722';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#29283a';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ground);
      ctx.stroke();
    }
    for (let y = 0; y < ground; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#302751';
    ctx.fillRect(0, ground, canvas.width, canvas.height - ground);
    ctx.fillStyle = '#59d8dc';
    ctx.fillRect(0, ground, canvas.width, 4);

    obstacles.forEach(obstacle => {
      ctx.fillStyle = obstacle.type === 'spike' ? '#ff7043' : '#7c5cff';
      ctx.strokeStyle = '#f3f1eb';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (obstacle.type === 'spike') {
        ctx.moveTo(obstacle.x, ground);
        ctx.lineTo(obstacle.x + obstacle.width / 2, ground - obstacle.height);
        ctx.lineTo(obstacle.x + obstacle.width, ground);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(obstacle.x, ground - obstacle.height, obstacle.width, obstacle.height);
        ctx.strokeRect(obstacle.x, ground - obstacle.height, obstacle.width, obstacle.height);
      }
    });

    ctx.save();
    ctx.translate(playerX + size / 2, player.y + size / 2);
    ctx.rotate(player.rotation);
    ctx.fillStyle = '#b7ff32';
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = '#f3f1eb';
    ctx.lineWidth = 3;
    ctx.strokeRect(-size / 2, -size / 2, size, size);
    ctx.restore();

    ctx.fillStyle = '#f3f1eb';
    ctx.font = '900 20px Arial';
    ctx.fillText(`SCORE ${Math.floor(score)}`, 18, 30);
    ctx.font = '700 14px Arial';
    ctx.fillText('SPACE / ↑ / TAP TO JUMP', 18, 54);
  }

  canvas.addEventListener('pointerdown', pointer);
  window.addEventListener('keydown', key);
  player = { y: ground - size, velocity: 0, rotation: 0, grounded: true };
  obstacles = [{ x: 590, type: 'spike', width: 38, height: 38 }];
  score = 0;
  running = false;
  gameOver = false;
  prompt = overlay('<h2>PULSE RUN</h2><p>Jump over the blocks and spikes.</p><button>START RUN</button>');
  prompt.querySelector('button').onclick = start;
  draw();

  return () => {
    running = false;
    cancelAnimationFrame(frame);
    canvas.removeEventListener('pointerdown', pointer);
    window.removeEventListener('keydown', key);
    prompt?.remove();
  };
}

function runnerGame() {
  const canvas = makeCanvas(640);
  canvas.height = 420;
  canvas.classList.add('runner-canvas');
  const gl = canvas.getContext('webgl', { antialias: true });
  if (!gl) {
    stage.innerHTML = '<div class="game-overlay"><h2>3D GRAPHICS UNAVAILABLE</h2><p>This browser could not start WebGL.</p></div>';
    return () => {};
  }

  const vertexSource = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    uniform mat4 uModel;
    uniform mat4 uView;
    uniform mat4 uProjection;
    varying vec3 vNormal;
    void main() {
      vNormal = mat3(uModel) * aNormal;
      gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
    }
  `;
  const fragmentSource = `
    precision mediump float;
    uniform vec3 uColor;
    varying vec3 vNormal;
    void main() {
      float light = 0.38 + 0.62 * max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.9, 0.7))), 0.0);
      gl_FragColor = vec4(uColor * light, 1.0);
    }
  `;
  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Neon Runner shader error: ${error}`);
    }
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Neon Runner WebGL link error: ${gl.getProgramInfoLog(program)}`);
  }
  gl.useProgram(program);

  const faces = [
    [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
    [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]],
    [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]]],
    [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]],
    [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]],
    [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]
  ];
  const cubeVertices = [];
  faces.forEach(([normal, corners]) => {
    [0, 1, 2, 0, 2, 3].forEach(index => {
      cubeVertices.push(...corners[index], ...normal);
    });
  });
  const cubeBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cubeVertices), gl.STATIC_DRAW);
  const positionLocation = gl.getAttribLocation(program, 'aPosition');
  const normalLocation = gl.getAttribLocation(program, 'aNormal');
  gl.enableVertexAttribArray(positionLocation);
  gl.enableVertexAttribArray(normalLocation);
  gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(normalLocation, 3, gl.FLOAT, false, 24, 12);

  const modelLocation = gl.getUniformLocation(program, 'uModel');
  const viewLocation = gl.getUniformLocation(program, 'uView');
  const projectionLocation = gl.getUniformLocation(program, 'uProjection');
  const colorLocation = gl.getUniformLocation(program, 'uColor');
  function perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) / (near - far), -1,
      0, 0, 2 * far * near / (near - far), 0
    ]);
  }
  function normalize(vector) {
    const length = Math.hypot(vector[0], vector[1], vector[2]);
    return vector.map(value => value / length);
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function lookAt(eye, target) {
    const z = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
    const x = normalize(cross([0, 1, 0], z));
    const y = cross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
    ]);
  }
  function colorVector(hex) {
    const value = parseInt(hex.slice(1), 16);
    return [(value >> 16 & 255) / 255, (value >> 8 & 255) / 255, (value & 255) / 255];
  }
  function box(x, y, z, width, height, depth, color) {
    gl.uniformMatrix4fv(modelLocation, false, new Float32Array([
      width / 2, 0, 0, 0,
      0, height / 2, 0, 0,
      0, 0, depth / 2, 0,
      x, y, z, 1
    ]));
    gl.uniform3fv(colorLocation, colorVector(color));
    gl.drawArrays(gl.TRIANGLES, 0, 36);
  }

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniformMatrix4fv(projectionLocation, false, perspective(Math.PI / 3.4, canvas.width / canvas.height, 0.1, 70));

  const maxTrainingSpeed = 10;
  const courses = [
    {
      name: 'Candy Climb',
      sky: '#17202d', floor: '#49331f', platform: '#d0b38b', hazard: '#ed684d', portal: '#f38cbe',
      start: { x: 0, y: 0.5, z: 5 }, goal: { x: 0, y: 1, z: -16 },
      platforms: [
        { x: 0, y: 0.25, z: 5, w: 6, h: 0.5, d: 7 },
        { x: 0, y: 0.75, z: -2, w: 4.5, h: 0.5, d: 4 },
        { x: 2, y: 1, z: -6, w: 4, h: 0.5, d: 4 },
        { x: -2, y: 1.15, z: -10, w: 4, h: 0.5, d: 4, checkpoint: true },
        { x: 0, y: 0.75, z: -16, w: 6, h: 0.5, d: 5, finish: true }
      ],
      hazards: [
        { x: 0, y: 1.55, z: -2, w: 1, h: 1.1, d: 1 },
        { x: 2, y: 1.8, z: -6, w: 1, h: 1.1, d: 1 }
      ]
    },
    {
      name: 'Neon Steps',
      sky: '#111b35', floor: '#243c67', platform: '#54d8e6', hazard: '#ff5b83', portal: '#a796ff',
      start: { x: 0, y: 0.5, z: 5 }, goal: { x: 1, y: 1.75, z: -21 },
      platforms: [
        { x: 0, y: 0.25, z: 5, w: 6, h: 0.5, d: 7 },
        { x: -2, y: 0.75, z: -1, w: 3.4, h: 0.5, d: 3.2 },
        { x: 2, y: 1, z: -6, w: 3.4, h: 0.5, d: 3.2 },
        { x: 0, y: 1.25, z: -11, w: 4, h: 0.5, d: 3.6, checkpoint: true },
        { x: -2, y: 1.55, z: -16, w: 3.4, h: 0.5, d: 3.2 },
        { x: 1, y: 1.5, z: -21, w: 5, h: 0.5, d: 4.5, finish: true }
      ],
      hazards: [
        { x: -2, y: 1.55, z: -1, w: 0.9, h: 1, d: 0.9 },
        { x: 2, y: 1.85, z: -6, w: 0.9, h: 1, d: 0.9 },
        { x: -2, y: 2.25, z: -16, w: 0.9, h: 1, d: 0.9 }
      ]
    },
    {
      name: 'Sky Blocks',
      sky: '#39245d', floor: '#624078', platform: '#ffb2dc', hazard: '#ff725e', portal: '#ffcf58',
      start: { x: 0, y: 0.5, z: 5 }, goal: { x: -1, y: 2.5, z: -26 },
      platforms: [
        { x: 0, y: 0.25, z: 5, w: 6, h: 0.5, d: 7 },
        { x: 2, y: 0.9, z: -1, w: 3.4, h: 0.5, d: 3.2 },
        { x: -2, y: 1.3, z: -6, w: 3.4, h: 0.5, d: 3.2 },
        { x: 1.5, y: 1.7, z: -11, w: 3.6, h: 0.5, d: 3.4, checkpoint: true },
        { x: -2, y: 2, z: -17, w: 3.4, h: 0.5, d: 3.2 },
        { x: 2, y: 2.2, z: -22, w: 3.4, h: 0.5, d: 3.2 },
        { x: -1, y: 2.25, z: -27, w: 5.5, h: 0.5, d: 4.5, finish: true }
      ],
      hazards: [
        { x: 2, y: 1.7, z: -1, w: 0.9, h: 1, d: 0.9 },
        { x: 1.5, y: 2.5, z: -11, w: 0.9, h: 1, d: 0.9 },
        { x: -1, y: 3.05, z: -27, w: 0.9, h: 1, d: 0.9 }
      ]
    }
  ];
  const portalXs = [-7, 0, 7];
  const treadmill = { x: -6, z: 2 };
  const keys = new Set();
  let inLobby = true, currentLevel = 1, player, checkpoint, moveAmount = 0;
  let frame, lastTime = 0, statusMessage = '', statusUntil = 0;
  const savedTrainingSpeed = Number(localStorage.getItem('neonRunnerTrainingSpeed'));
  let trainingSpeed = Number.isFinite(savedTrainingSpeed)
    ? Math.max(0, Math.min(maxTrainingSpeed, Math.floor(savedTrainingSpeed)))
    : 0;
  const savedUnlockedLevel = Number(localStorage.getItem('neonRunnerUnlockedLevel'));
  let unlockedLevel = Number.isFinite(savedUnlockedLevel)
    ? Math.max(1, Math.min(courses.length, Math.floor(savedUnlockedLevel)))
    : 1;
  let animationTime = 0;
  const hud = document.createElement('div');
  hud.className = 'runner-hud';
  stage.appendChild(hud);

  function currentCourse() {
    return courses[currentLevel - 1];
  }

  function showStatus(message, duration = 2600) {
    statusMessage = message;
    statusUntil = animationTime + duration;
  }

  function drawPlayer(x, z, footY, phase, moving) {
    const stride = moving ? Math.sin(phase) * 0.22 : 0;
    box(x - 0.2 + stride, footY + 0.42, z, 0.28, 0.82, 0.3, '#202a36');
    box(x + 0.2 - stride, footY + 0.42, z, 0.28, 0.82, 0.3, '#202a36');
    box(x, footY + 1.28, z, 0.74, 0.9, 0.42, '#176f9d');
    box(x - 0.52, footY + 1.3 - stride * 0.5, z, 0.25, 0.83, 0.28, '#d6a27d');
    box(x + 0.52, footY + 1.3 + stride * 0.5, z, 0.25, 0.83, 0.28, '#d6a27d');
    box(x, footY + 2.05, z, 0.55, 0.62, 0.48, '#d6a27d');
    box(x, footY + 2.34, z - 0.01, 0.58, 0.18, 0.5, '#5b3b2b');
  }

  function drawTreadmill(x, z, time) {
    box(x, 0.08, z, 4.2, 0.3, 4.8, '#17202d');
    box(x, 0.25, z, 3.7, 0.08, 4.35, '#3c4855');
    for (let stripe = 0; stripe < 7; stripe++) {
      const stripeZ = z - 2.02 + ((stripe * 0.62 + time * 0.003) % 4.05);
      box(x, 0.3, stripeZ, 3.4, 0.025, 0.045, '#82909a');
    }
    box(x - 1.48, 0.56, z - 2.18, 0.1, 0.62, 0.1, '#303943');
    box(x + 1.48, 0.56, z - 2.18, 0.1, 0.62, 0.1, '#303943');
    box(x, 0.91, z - 2.18, 3.1, 0.5, 0.14, '#303943');
    box(x, 0.96, z - 2.27, 1.7, 0.22, 0.06, '#50e6f2');
    box(x - 1.82, 0.02, z + 1.9, 0.2, 0.12, 0.3, '#ff4fc8');
    box(x + 1.82, 0.02, z + 1.9, 0.2, 0.12, 0.3, '#ff4fc8');
  }

  function drawLobby(now) {
    box(0, -0.55, 0, 30, 1.1, 32, '#252d3b');
    for (let z = -12, row = 0; z <= 12; z += 4, row++) {
      for (let x = -12, column = 0; x <= 12; x += 4, column++) {
        box(x, 0.015, z, 3.82, 0.06, 3.82,
          (row + column) % 2 ? '#344050' : '#2c3747');
      }
    }
    box(-14.6, 1.4, 0, 0.6, 2.8, 32, '#17202d');
    box(14.6, 1.4, 0, 0.6, 2.8, 32, '#17202d');
    box(0, 1.4, 15.8, 30, 2.8, 0.6, '#17202d');
    box(-10.2, 0.6, 0, 0.12, 0.12, 28, '#50e6f2');
    box(10.2, 0.6, 0, 0.12, 0.12, 28, '#ff4fc8');

    drawTreadmill(treadmill.x, treadmill.z, now);
    portalXs.forEach((x, index) => {
      const available = index + 1 <= unlockedLevel;
      const color = available ? courses[index].portal : '#555b68';
      const z = -7;
      box(x, 0.2, z, 4.2, 0.4, 1, '#17202d');
      box(x - 1.65, 1.9, z, 0.3, 3.8, 0.38, color);
      box(x + 1.65, 1.9, z, 0.3, 3.8, 0.38, color);
      box(x, 3.75, z, 3.6, 0.3, 0.38, color);
      box(x, 1.95, z + 0.05, 2.9, 3.3, 0.12, available ? '#223148' : '#343840');
      box(x, 0.56, z - 0.16, 1.4, 0.32, 0.1, color);
    });
    drawPlayer(player.x, player.z, player.y, now * 0.006, moveAmount > 0);
  }

  function drawCourse(now) {
    const course = courses[currentLevel - 1];
    box(0, -7, -11, 48, 0.6, 58, '#171c2a');
    box(-6.3, 0.8, -11, 0.16, 1.6, 34, course.portal);
    box(6.3, 0.8, -11, 0.16, 1.6, 34, course.portal);
    course.platforms.forEach(platform => {
      box(platform.x, platform.y - 0.08, platform.z, platform.w, platform.h + 0.16,
        platform.d, '#243145');
      box(platform.x, platform.y + 0.04, platform.z, platform.w - 0.12,
        platform.h * 0.65, platform.d - 0.12, platform.color || course.platform);
      if (platform.checkpoint) {
        box(platform.x, platform.y + platform.h * 0.5 + 0.1, platform.z,
          0.9, 0.12, 0.9, '#b7ff32');
      }
    });
    course.hazards.forEach(hazard => {
      box(hazard.x, hazard.y, hazard.z, hazard.w, hazard.h, hazard.d, course.hazard);
      box(hazard.x, hazard.y + hazard.h * 0.52, hazard.z,
        hazard.w * 0.45, 0.08, hazard.d * 1.04, '#fff3a6');
    });
    const goal = course.goal;
    box(goal.x - 1.8, goal.y + 1.7, goal.z, 0.25, 3.4, 0.35, course.portal);
    box(goal.x + 1.8, goal.y + 1.7, goal.z, 0.25, 3.4, 0.35, course.portal);
    box(goal.x, goal.y + 3.35, goal.z, 3.8, 0.25, 0.35, course.portal);
    box(goal.x, goal.y + 1.65, goal.z + 0.06, 3.1, 3, 0.12, '#24404a');
    drawPlayer(player.x, player.z, player.y, now * (0.008 + trainingSpeed * 0.0004), moveAmount > 0);
  }

  function drawWorld(now) {
    const sky = inLobby ? '#17202d' : courses[currentLevel - 1].sky;
    gl.clearColor(...colorVector(sky), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(viewLocation, false, lookAt(
      [player.x * 0.35, player.y + 4.2, player.z + 8],
      [player.x, player.y + 0.8, player.z - 5]
    ));
    if (inLobby) drawLobby(now);
    else drawCourse(now);
  }

  function closestPortal() {
    return portalXs.map((x, index) => ({
      level: index + 1,
      x,
      z: -7,
      distance: Math.hypot(player.x - x, player.z + 7)
    })).sort((a, b) => a.distance - b.distance)[0];
  }

  function train() {
    if (Math.hypot(player.x - treadmill.x, player.z - treadmill.z) > 4.5) {
      showStatus('Walk up to the treadmill to train.');
      return;
    }
    if (trainingSpeed >= maxTrainingSpeed) {
      showStatus('Training speed is already maxed out.');
      return;
    }
    trainingSpeed++;
    localStorage.setItem('neonRunnerTrainingSpeed', String(trainingSpeed));
    showStatus(`Treadmill training: starting speed is now ${trainingSpeed}.`);
  }

  function enterPortal() {
    const portal = closestPortal();
    if (portal.distance > 3.8) {
      showStatus('Walk up to a level gate to enter it.');
      return;
    }
    if (portal.level > unlockedLevel) {
      showStatus(`Level ${portal.level} is locked. Clear Level ${unlockedLevel} first.`);
      return;
    }
    currentLevel = portal.level;
    inLobby = false;
    const start = currentCourse().start;
    checkpoint = { x: start.x, y: start.y, z: start.z };
    player = { ...checkpoint, velocity: 0, grounded: true };
    showStatus(`${currentCourse().name}: reach the glowing exit gate.`);
  }

  function returnToLobby(message) {
    inLobby = true;
    player = { x: treadmill.x, y: 0.32, z: treadmill.z, velocity: 0, grounded: true };
    checkpoint = { x: player.x, y: player.y, z: player.z };
    showStatus(message);
  }

  function completeLevel() {
    if (currentLevel === unlockedLevel && unlockedLevel < courses.length) {
      unlockedLevel++;
      localStorage.setItem('neonRunnerUnlockedLevel', String(unlockedLevel));
      returnToLobby(`Level ${unlockedLevel} unlocked! Find its gate in the lobby.`);
    } else {
      returnToLobby(`Level ${currentLevel} cleared! Choose any unlocked gate in the lobby.`);
    }
  }

  function updateLobbyHud() {
    const portal = closestPortal();
    const nearTreadmill = Math.hypot(player.x - treadmill.x, player.z - treadmill.z) <= 4.5;
    const nearPortal = portal.distance <= 3.8;
    const action = nearTreadmill
      ? 'Press T at the treadmill to train.'
      : nearPortal
        ? `Press E to enter Level ${portal.level}${portal.level > unlockedLevel ? ' (locked)' : ''}.`
        : 'Walk to the treadmill or a level gate.';
    const status = animationTime < statusUntil ? `\n${statusMessage}` : '';
    hud.textContent = `3D LOBBY · SPEED ${trainingSpeed}/${maxTrainingSpeed} · LEVELS ${unlockedLevel}/${courses.length}\nWASD / ARROWS move · Space jump · T train · E enter\nGATES: 1 Candy Climb · 2 Neon Steps · 3 Sky Blocks\n${action}${status}`;
  }

  function updateCourseHud() {
    const course = currentCourse();
    const status = animationTime < statusUntil ? `\n${statusMessage}` : '';
    hud.textContent = `LEVEL ${currentLevel}/${courses.length} · ${course.name} · SPEED ${Math.round(4 + trainingSpeed * 0.55)}\nWASD / ARROWS move · Space jump · L lobby${status}`;
  }

  function respawn(message) {
    player.x = checkpoint.x;
    player.y = checkpoint.y;
    player.z = checkpoint.z;
    player.velocity = 0;
    player.grounded = true;
    showStatus(message);
  }

  function updateMovement(dt) {
    const left = keys.has('KeyA') || keys.has('ArrowLeft');
    const right = keys.has('KeyD') || keys.has('ArrowRight');
    const forward = keys.has('KeyW') || keys.has('ArrowUp');
    const backward = keys.has('KeyS') || keys.has('ArrowDown');
    let dx = Number(right) - Number(left);
    let dz = Number(backward) - Number(forward);
    moveAmount = Math.hypot(dx, dz);
    if (moveAmount > 0) {
      dx /= moveAmount;
      dz /= moveAmount;
      const speed = 4 + trainingSpeed * 0.55;
      player.x += dx * speed * dt;
      player.z += dz * speed * dt;
    }

    if (inLobby) {
      player.x = Math.max(-13, Math.min(13, player.x));
      player.z = Math.max(-13, Math.min(14, player.z));
      const onTreadmill = Math.abs(player.x - treadmill.x) < 1.65 &&
        Math.abs(player.z - treadmill.z) < 2;
      player.y = onTreadmill ? 0.32 : 0;
      player.velocity = 0;
      player.grounded = true;
      updateLobbyHud();
      return;
    }

    player.x = Math.max(-5.8, Math.min(5.8, player.x));
    player.z = Math.max(-34, Math.min(10, player.z));
    const previousY = player.y;
    player.velocity -= 22 * dt;
    player.y += player.velocity * dt;

    const course = currentCourse();
    const landing = course.platforms
      .filter(platform => {
        const platformTop = platform.y + platform.h / 2;
        return (
          Math.abs(player.x - platform.x) < platform.w / 2 - 0.2 &&
          Math.abs(player.z - platform.z) < platform.d / 2 - 0.2 &&
          platformTop <= previousY + 0.02 &&
          platformTop >= player.y
        );
      })
      .sort((a, b) => b.y - a.y)[0];
    if (player.velocity <= 0 && landing) {
      player.y = landing.y + landing.h / 2;
      player.velocity = 0;
      player.grounded = true;
      if (landing.checkpoint &&
          (checkpoint.x !== landing.x || checkpoint.z !== landing.z)) {
        checkpoint = { x: landing.x, y: player.y, z: landing.z };
        showStatus('Checkpoint saved!');
      }
    } else {
      player.grounded = false;
    }

    const hitHazard = course.hazards.some(hazard =>
      Math.abs(player.x - hazard.x) < hazard.w / 2 + 0.28 &&
      Math.abs(player.z - hazard.z) < hazard.d / 2 + 0.2 &&
      player.y < hazard.y + hazard.h / 2 &&
      player.y + 2.2 > hazard.y - hazard.h / 2
    );
    if (hitHazard) {
      respawn('Ouch! Back to your last checkpoint.');
    } else if (player.y < -6) {
      respawn('You fell! Try that jump again.');
    } else if (player.grounded &&
        Math.hypot(player.x - course.goal.x, player.z - course.goal.z) < 2.1) {
      completeLevel();
    }
    updateCourseHud();
  }

  function keyDown(e) {
    const movementKeys = [
      'KeyW', 'KeyA', 'KeyS', 'KeyD',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
    ];
    if (movementKeys.includes(e.code)) {
      e.preventDefault();
      keys.add(e.code);
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (!inLobby && player.grounded && !e.repeat) {
        player.velocity = 8.5;
        player.grounded = false;
      }
      return;
    }
    if (e.repeat) return;
    if (inLobby && e.code === 'KeyT') {
      train();
    } else if (inLobby && (e.code === 'KeyE' || e.code === 'Enter')) {
      enterPortal();
    } else if (!inLobby && e.code === 'KeyL') {
      returnToLobby('Back in the lobby. Train or choose an unlocked level.');
    }
  }

  function keyUp(e) {
    keys.delete(e.code);
  }

  function loop(now) {
    animationTime = now;
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.04);
    lastTime = now;
    updateMovement(dt);
    drawWorld(now);
    frame = requestAnimationFrame(loop);
  }

  player = { x: treadmill.x, y: 0.32, z: treadmill.z, velocity: 0, grounded: true };
  checkpoint = { x: player.x, y: player.y, z: player.z };
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  updateLobbyHud();
  frame = requestAnimationFrame(loop);
  return () => {
    keys.clear();
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    hud.remove();
    gl.deleteBuffer(cubeBuffer);
    gl.deleteProgram(program);
  };
}

function tinyBlocksGame() {
  stage.classList.add('tiny-world-stage');
  const canvas = makeCanvas(640), ctx = canvas.getContext('2d');
  canvas.height = 384;
  canvas.classList.add('tiny-world-canvas');
  const width = 24, depth = 24, maxHeight = 10;
  const blockNames = ['Grass', 'Dirt', 'Stone'];
  const palette = [
    {top: '#9bdf68', x: '#568d43', z: '#70bd53'},
    {top: '#b98352', x: '#75482f', z: '#95613b'},
    {top: '#c2cbd0', x: '#77828a', z: '#98a3aa'}
  ];
  const world = Array.from({length: depth}, () =>
    Array.from({length: width}, () => Array(maxHeight).fill(null)));
  const keys = new Set();
  let selectedBlock = 0, frame, lastTime = 0;
  let placed = 0, removed = 0, cameraYaw = 0, cameraPitch = -0.12;
  const player = {x: 12.5, z: 12.5, jump: 0, jumpVelocity: 0};

  function surfaceAt(x, z) {
    return 1 + Math.floor((Math.sin(x * 0.48) + Math.cos(z * 0.39) + 2) / 2);
  }
  for (let z = 0; z < depth; z++) {
    for (let x = 0; x < width; x++) {
      const surface = surfaceAt(x, z);
      for (let y = 0; y < surface; y++) {
        world[z][x][y] = y === surface - 1 ? 0 : y === surface - 2 ? 1 : 2;
      }
    }
  }

  const toolbar = document.createElement('div');
  toolbar.className = 'block-toolbar';
  const status = document.createElement('span');
  status.className = 'block-count';
  toolbar.appendChild(status);
  const blockButtons = blockNames.map((name, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${index + 1} ${name}`;
    button.className = index === selectedBlock ? 'selected' : '';
    button.setAttribute('aria-pressed', String(index === selectedBlock));
    button.addEventListener('click', () => selectBlock(index));
    toolbar.appendChild(button);
    return button;
  });
  stage.appendChild(toolbar);

  function updateStatus() {
    status.textContent = `FIRST PERSON · Built ${placed} · Broken ${removed}`;
  }
  function selectBlock(index) {
    selectedBlock = index;
    blockButtons.forEach((button, i) => {
      button.classList.toggle('selected', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    });
  }
  function getBlock(x, y, z) {
    if (x < 0 || x >= width || z < 0 || z >= depth || y < 0 || y >= maxHeight) return null;
    return world[z][x][y];
  }
  function groundAt(x, z) {
    if (x < 0 || x >= width || z < 0 || z >= depth) return 0;
    for (let y = maxHeight - 1; y >= 0; y--) {
      if (world[z][x][y] !== null) return y + 1;
    }
    return 0;
  }
  function cameraEye() {
    return groundAt(Math.floor(player.x), Math.floor(player.z)) + 1.65 + player.jump;
  }

  function project(x, y, z) {
    const eye = cameraEye();
    const dx = x - player.x, dy = y - eye, dz = z - player.z;
    const cosYaw = Math.cos(cameraYaw), sinYaw = Math.sin(cameraYaw);
    const cosPitch = Math.cos(cameraPitch), sinPitch = Math.sin(cameraPitch);
    const near = dx * sinYaw + dz * cosYaw;
    const side = dx * cosYaw - dz * sinYaw;
    const height = dy * cosPitch - near * sinPitch;
    const depth = dy * sinPitch + near * cosPitch;
    if (depth < 0.1) return null;
    const scale = 430 / depth;
    return {x: canvas.width / 2 + side * scale, y: canvas.height / 2 - height * scale};
  }

  function drawFace(points, color) {
    const projected = points.map(point => project(point.x, point.y, point.z));
    if (projected.some(point => point === null)) return;
    const xs = projected.map(point => point.x), ys = projected.map(point => point.y);
    if (Math.max(...xs) < 0 || Math.min(...xs) > canvas.width ||
        Math.max(...ys) < 0 || Math.min(...ys) > canvas.height) return;
    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);
    projected.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,39,43,.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, '#78c8ee');
    sky.addColorStop(0.58, '#d6f1fa');
    sky.addColorStop(0.58, '#72a85a');
    sky.addColorStop(1, '#4d7f3e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const blocks = [];
    for (let z = 0; z < depth; z++) {
      for (let x = 0; x < width; x++) {
        for (let y = 0; y < maxHeight; y++) {
          if (getBlock(x, y, z) !== null) {
            const dx = x + 0.5 - player.x, dz = z + 0.5 - player.z;
            blocks.push({x, y, z, type: getBlock(x, y, z), distance: dx * dx + dz * dz});
          }
        }
      }
    }
    blocks.sort((a, b) => b.distance - a.distance);

    blocks.forEach(block => {
      const {x, y, z, type} = block;
      const colors = palette[type];
      if (getBlock(x, y, z - 1) === null) {
        drawFace([{x, y, z}, {x: x + 1, y, z}, {x: x + 1, y: y + 1, z}, {x, y: y + 1, z}], colors.z);
      }
      if (getBlock(x, y, z + 1) === null) {
        drawFace([{x: x + 1, y, z: z + 1}, {x, y, z: z + 1}, {x, y: y + 1, z: z + 1}, {x: x + 1, y: y + 1, z: z + 1}], colors.z);
      }
      if (getBlock(x - 1, y, z) === null) {
        drawFace([{x, y, z: z + 1}, {x, y, z}, {x, y: y + 1, z}, {x, y: y + 1, z: z + 1}], colors.x);
      }
      if (getBlock(x + 1, y, z) === null) {
        drawFace([{x: x + 1, y, z}, {x: x + 1, y, z: z + 1}, {x: x + 1, y: y + 1, z: z + 1}, {x: x + 1, y: y + 1, z}], colors.x);
      }
      if (getBlock(x, y + 1, z) === null) {
        drawFace([{x, y: y + 1, z}, {x: x + 1, y: y + 1, z}, {x: x + 1, y: y + 1, z: z + 1}, {x, y: y + 1, z: z + 1}], colors.top);
      }
      if (getBlock(x, y - 1, z) === null) {
        drawFace([{x, y, z: z + 1}, {x: x + 1, y, z: z + 1}, {x: x + 1, y, z}, {x, y, z}], '#806443');
      }
    });

    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 9, canvas.height / 2);
    ctx.lineTo(canvas.width / 2 + 9, canvas.height / 2);
    ctx.moveTo(canvas.width / 2, canvas.height / 2 - 9);
    ctx.lineTo(canvas.width / 2, canvas.height / 2 + 9);
    ctx.stroke();
  }

  function raycast() {
    const eye = cameraEye();
    const cosPitch = Math.cos(cameraPitch), sinPitch = Math.sin(cameraPitch);
    const dir = {
      x: Math.sin(cameraYaw) * cosPitch,
      y: sinPitch,
      z: Math.cos(cameraYaw) * cosPitch
    };
    let px = player.x, py = eye, pz = player.z;
    let previous = {x: Math.floor(px), y: Math.floor(py), z: Math.floor(pz)};
    for (let distance = 0; distance < 7; distance += 0.05) {
      px += dir.x * 0.05;
      py += dir.y * 0.05;
      pz += dir.z * 0.05;
      const cell = {x: Math.floor(px), y: Math.floor(py), z: Math.floor(pz)};
      if (getBlock(cell.x, cell.y, cell.z) !== null) {
        return {
          block: cell,
          normal: {
            x: previous.x - cell.x,
            y: previous.y - cell.y,
            z: previous.z - cell.z
          }
        };
      }
      previous = cell;
    }
    return null;
  }

  function keyDown(e) {
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'].includes(e.code)) e.preventDefault();
    if (e.code === 'Digit1') selectBlock(0);
    if (e.code === 'Digit2') selectBlock(1);
    if (e.code === 'Digit3') selectBlock(2);
    if (e.code === 'Space' && !e.repeat && player.jump === 0) player.jumpVelocity = 7.5;
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'].includes(e.code)) keys.add(e.code);
  }
  function keyUp(e) { keys.delete(e.code); }
  function mouseMove(e) {
    if (document.pointerLockElement !== canvas) return;
    cameraYaw += e.movementX * 0.0025;
    cameraPitch = Math.max(-1.25, Math.min(1.25, cameraPitch - e.movementY * 0.0025));
  }
  function pointerDown(e) {
    e.preventDefault();
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
      return;
    }
    const hit = raycast();
    if (!hit) return;
    if (e.button === 2) {
      world[hit.block.z][hit.block.x][hit.block.y] = null;
      removed++;
    } else {
      const target = {
        x: hit.block.x + hit.normal.x,
        y: hit.block.y + hit.normal.y,
        z: hit.block.z + hit.normal.z
      };
      if (target.x < 0 || target.x >= width || target.z < 0 || target.z >= depth ||
          target.y < 0 || target.y >= maxHeight || getBlock(target.x, target.y, target.z) !== null) return;
      world[target.z][target.x][target.y] = selectedBlock;
      placed++;
    }
    updateStatus();
  }
  function blockContextMenu(e) { e.preventDefault(); }

  function loop(now) {
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.032);
    lastTime = now;
    const forward = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const strafe = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    cameraYaw += (keys.has('KeyE') ? 1.8 : 0) * dt;
    cameraYaw -= (keys.has('KeyQ') ? 1.8 : 0) * dt;
    const speed = 4 * dt;
    const dx = (Math.sin(cameraYaw) * forward + Math.cos(cameraYaw) * strafe) * speed;
    const dz = (Math.cos(cameraYaw) * forward - Math.sin(cameraYaw) * strafe) * speed;
    const nextX = Math.max(0.5, Math.min(width - 0.5, player.x + dx));
    const nextZ = Math.max(0.5, Math.min(depth - 0.5, player.z + dz));
    const currentGround = groundAt(Math.floor(player.x), Math.floor(player.z));
    const nextGround = groundAt(Math.floor(nextX), Math.floor(nextZ));
    if (Math.abs(nextGround - currentGround) <= 1 || player.jump > 0) {
      player.x = nextX;
      player.z = nextZ;
    }
    if (player.jump > 0 || player.jumpVelocity > 0) {
      player.jumpVelocity -= 20 * dt;
      player.jump = Math.max(0, player.jump + player.jumpVelocity * dt);
      if (player.jump === 0) player.jumpVelocity = 0;
    }
    draw();
    frame = requestAnimationFrame(loop);
  }

  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('contextmenu', blockContextMenu);
  document.addEventListener('mousemove', mouseMove);
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  updateStatus();
  draw();
  frame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener('pointerdown', pointerDown);
    canvas.removeEventListener('contextmenu', blockContextMenu);
    document.removeEventListener('mousemove', mouseMove);
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    toolbar.remove();
    stage.classList.remove('tiny-world-stage');
  };
}

function tetrisGame() {
  const canvas=makeCanvas(300),ctx=canvas.getContext('2d');
  const W=10,H=20,size=30,colors=['#b7ff32','#7c5cff','#ff7043','#59d8dc'];
  let board=Array.from({length:H},()=>Array(W).fill(0)),piece,score=0,timer,ended=false;
  const shapes=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]],[[1,0,0],[1,1,1]]];
  function spawn(){const s=shapes[Math.floor(Math.random()*shapes.length)].map(r=>r.slice());piece={s,x:4,y:0,c:Math.floor(Math.random()*colors.length)};}
  function reset(){
    board=Array.from({length:H},()=>Array(W).fill(0));score=0;ended=false;
    spawn();clearInterval(timer);timer=setInterval(step,450);draw();
  }
  function collision(dx=0,dy=0,shape=piece.s){return shape.some((r,y)=>r.some((v,x)=>v&&(piece.x+x+dx<0||piece.x+x+dx>=W||piece.y+y+dy>=H||board[piece.y+y+dy]?.[piece.x+x+dx])));}
  function merge(){piece.s.forEach((r,y)=>r.forEach((v,x)=>{if(v)board[piece.y+y][piece.x+x]=piece.c+1;}));for(let y=H-1;y>=0;y--)if(board[y].every(Boolean)){board.splice(y,1);board.unshift(Array(W).fill(0));score+=100;y++;}}
  function step(){
    if(ended)return;
    if(!collision(0,1)){piece.y++;}else{merge();spawn();if(collision())ended=true;}
    if(ended){clearInterval(timer);const o=overlay(`<h2>GAME OVER</h2><p>Score: ${score}</p><button>PLAY AGAIN</button>`);o.querySelector('button').onclick=()=>{o.remove();reset();};}
    draw();
  }
  function draw(){ctx.fillStyle='#171722';ctx.fillRect(0,0,300,600);board.forEach((r,y)=>r.forEach((v,x)=>{if(v){ctx.fillStyle=colors[v-1];ctx.fillRect(x*size+1,y*size+1,size-2,size-2);}}));piece.s.forEach((r,y)=>r.forEach((v,x)=>{if(v){ctx.fillStyle=colors[piece.c];ctx.fillRect((piece.x+x)*size+1,(piece.y+y)*size+1,size-2,size-2);}}));ctx.fillStyle='#fff';ctx.font='900 18px Arial';ctx.fillText(score,10,590);}
  function key(e){if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft'&&!collision(-1,0))piece.x--;if(e.key==='ArrowRight'&&!collision(1,0))piece.x++;if(e.key==='ArrowDown')step();if(e.key==='ArrowUp'||e.key===' '){const r=piece.s[0].map((_,i)=>piece.s.map(row=>row[i]).reverse());if(!collision(0,0,r))piece.s=r;}draw();}
  spawn();window.addEventListener('keydown',key);draw();timer=setInterval(step,450);
  return ()=>{clearInterval(timer);window.removeEventListener('keydown',key);};
}

function memoryGame() {
  const symbols=['◆','●','▲','■','★','✦','♥','✚'], deck=[...symbols,...symbols].sort(()=>Math.random-.5);
  const board=document.createElement('div');board.className='memory-board';stage.appendChild(board);
  let open=[],lock=false,moves=0;
  deck.forEach((symbol,i)=>{const b=document.createElement('button');b.className='memory-tile';b.dataset.symbol=symbol;b.dataset.index=i;b.onclick=()=>flip(b);board.appendChild(b);});
  function flip(b){if(lock||b.classList.contains('flipped')||b.classList.contains('matched'))return;b.textContent=b.dataset.symbol;b.classList.add('flipped');open.push(b);if(open.length===2){moves++;lock=true;if(open[0].dataset.symbol===open[1].dataset.symbol){open.forEach(x=>x.classList.add('matched'));open=[];lock=false;if(board.querySelectorAll('.matched').length===16){const o=overlay(`<h2>YOU WIN</h2><p>Completed in ${moves} moves</p><button>PLAY AGAIN</button>`);o.querySelector('button').onclick=()=>{stage.innerHTML='';memoryGame();};}}else setTimeout(()=>{open.forEach(x=>{x.textContent='';x.classList.remove('flipped');});open=[];lock=false;},650);}}
  return ()=>{};
}

function pongGame() {
  const canvas=makeCanvas(600),ctx=canvas.getContext('2d');
  let left=240,right=240,ball={x:300,y:300,vx:5,vy:4},playerScore=0,cpuScore=0,keys={},timer;
  function key(e){keys[e.key]=e.type==='keydown';}
  function loop(){
    if(keys.ArrowUp)left-=8;if(keys.ArrowDown)left+=8;left=Math.max(20,Math.min(520,left));
    right+=((ball.y-40)-right)*.06;right=Math.max(20,Math.min(520,right));
    ball.x+=ball.vx;ball.y+=ball.vy;
    if(ball.y<10||ball.y>590)ball.vy*=-1;
    if(ball.x<55&&ball.x>35&&ball.y>left&&ball.y<left+80){ball.vx=Math.abs(ball.vx)+.2;ball.vy+=(ball.y-(left+40))*.08;}
    if(ball.x>545&&ball.x<565&&ball.y>right&&ball.y<right+80){ball.vx=-Math.abs(ball.vx)-.2;ball.vy+=(ball.y-(right+40))*.08;}
    if(ball.x<0){cpuScore++;resetBall(-1);}if(ball.x>600){playerScore++;resetBall(1);}
    draw();
  }
  function resetBall(dir){ball={x:300,y:300,vx:5*dir,vy:(Math.random()-.5)*8};}
  function draw(){
    ctx.fillStyle='#171722';ctx.fillRect(0,0,600,600);ctx.setLineDash([12,12]);ctx.strokeStyle='#555';ctx.beginPath();ctx.moveTo(300,0);ctx.lineTo(300,600);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#b7ff32';ctx.fillRect(38,left,16,80);ctx.fillStyle='#ff7043';ctx.fillRect(546,right,16,80);
    ctx.beginPath();ctx.arc(ball.x,ball.y,12,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
    ctx.font='900 34px Arial';ctx.fillStyle='#f3f1eb';ctx.fillText(playerScore,230,55);ctx.fillText(cpuScore,350,55);
  }
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);timer=setInterval(loop,16);draw();
  return ()=>{clearInterval(timer);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);};
}
