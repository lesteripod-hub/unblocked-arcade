const modal = document.getElementById('gameModal');
const stage = document.getElementById('gameStage');
const title = document.getElementById('gameTitle');
let activeCleanup = null;

document.querySelectorAll('.game-card').forEach(card => {
  card.querySelector('.card-info').addEventListener('click', () => openGame(card.dataset.game, card.dataset.title));
});

document.getElementById('backButton').addEventListener('click', closeGame);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('open')) {
    const blockMenu = stage.querySelector('.tiny-block-menu');
    const friendsPanel = stage.querySelector('.tiny-friends-panel');
    if (blockMenu && !blockMenu.hidden) {
      blockMenu.hidden = true;
      stage.querySelector('.block-menu-toggle')?.setAttribute('aria-expanded', 'false');
    } else if (friendsPanel && !friendsPanel.hidden) friendsPanel.hidden = true;
    else closeGame();
  }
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
  if (game === 'football') activeCleanup = footballGame();
  if (game === 'cars') activeCleanup = carsGame();
  if (game === 'pulse') activeCleanup = pulseGame();
  if (game === 'beat') activeCleanup = beatCircuitGame();
  if (game === 'runner') activeCleanup = runnerGame();
  if (game === 'balloon-defense') activeCleanup = balloonBoroughDefenseGame();
  if (game === 'haystack-tycoon') activeCleanup = haystackTycoon3dGame();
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
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 500;
  canvas.className = 'cars-canvas';
  stage.appendChild(canvas);
  const gl = canvas.getContext('webgl', {antialias: true});
  const hud = document.createElement('div');
  hud.className = 'cars-hud';
  stage.appendChild(hud);
  if (!gl) {
    hud.textContent = '3D GRAPHICS UNAVAILABLE · THIS BROWSER COULD NOT START WEBGL';
    return () => hud.remove();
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
      float light = 0.42 + 0.58 * max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.9, 0.7))), 0.0);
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
      throw new Error(`Night Rush shader error: ${error}`);
    }
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Night Rush WebGL link error: ${gl.getProgramInfoLog(program)}`);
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
  const vertices = [];
  faces.forEach(([normal, corners]) => {
    [0, 1, 2, 0, 2, 3].forEach(index => vertices.push(...corners[index], ...normal));
  });
  const cubeBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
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
  function box(x, y, z, width, height, depth, color, yaw = 0) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    gl.uniformMatrix4fv(modelLocation, false, new Float32Array([
      cos * width / 2, 0, -sin * width / 2, 0,
      0, height / 2, 0, 0,
      sin * depth / 2, 0, cos * depth / 2, 0,
      x, y, z, 1
    ]));
    gl.uniform3fv(colorLocation, colorVector(color));
    gl.drawArrays(gl.TRIANGLES, 0, 36);
  }

  const keys = new Set();
  const cellSize = 90;
  const roadWidth = 18;
  const trafficColors = ['#bb3037', '#d2d7d8', '#376b9c', '#ba9b69', '#78868a'];
  const buildingColors = ['#87949a', '#b6b0a5', '#637b88', '#cfbfaa', '#738188', '#a8bac0'];
  const player = {x: 0, z: -13, yaw: 0, lap: 0, checkpoint: 0, finished: false, finishOrder: 0};
  const camera = {x: player.x, z: player.z + 8};
  const raceLevels = [
    {name: 'Downtown Sprint', laps: 2, opponentSpeed: 17, route: [{x: 0, z: -90}, {x: 90, z: -90}, {x: 90, z: 0}, {x: 0, z: 0}]},
    {name: 'Westside Circuit', laps: 2, opponentSpeed: 18, route: [{x: 0, z: -90}, {x: -90, z: -90}, {x: -90, z: 0}, {x: 0, z: 0}]},
    {name: 'Midtown Loop', laps: 2, opponentSpeed: 19, route: [{x: 0, z: -90}, {x: 90, z: -90}, {x: 180, z: -90}, {x: 180, z: 0}, {x: 180, z: 90}, {x: 90, z: 90}, {x: 0, z: 90}, {x: 0, z: 0}]},
    {name: 'Cross-City Run', laps: 3, opponentSpeed: 20, route: [{x: 0, z: -90}, {x: -90, z: -90}, {x: -180, z: -90}, {x: -180, z: 0}, {x: -180, z: 90}, {x: -90, z: 90}, {x: 0, z: 90}, {x: 90, z: 90}, {x: 90, z: 0}, {x: 0, z: 0}]},
    {name: 'City Grand Prix', laps: 3, opponentSpeed: 21, route: [{x: 0, z: -90}, {x: 90, z: -90}, {x: 180, z: -90}, {x: 180, z: 0}, {x: 180, z: 90}, {x: 90, z: 90}, {x: 0, z: 90}, {x: -90, z: 90}, {x: -180, z: 90}, {x: -180, z: 0}, {x: -180, z: -90}, {x: -90, z: -90}, {x: -90, z: 0}, {x: 0, z: 0}]}
  ];
  const savedLevel = Number.parseInt(localStorage.getItem('nightRushUnlockedLevel') || '0', 10);
  let unlockedLevel = Number.isFinite(savedLevel) ? Math.max(0, Math.min(raceLevels.length - 1, savedLevel)) : 0;
  let currentLevelIndex = unlockedLevel;
  let currentLevel = raceLevels[currentLevelIndex];
  let raceRoute = currentLevel.route;
  let raceLaps = currentLevel.laps;
  const checkpointRadius = 15;
  let raceCars = [];
  let speed = 0;
  let distanceTravelled = 0;
  let cityBuildings = [];
  let cityCellX = NaN;
  let cityCellZ = NaN;
  let traffic = [];
  let raceCountdown = 3;
  let raceStarted = false;
  let raceTime = 0;
  let nextFinishOrder = 1;
  let raceWon = false;
  let lastTime = 0;
  let frame = 0;
  let statusMessage = '';
  let statusUntil = 0;
  let animationTime = 0;

  function keyDown(event) {
    if (player.finished && ['Enter', 'KeyR'].includes(event.code)) {
      event.preventDefault();
      const nextLevel = event.code === 'Enter' && raceWon
        ? Math.min(currentLevelIndex + 1, raceLevels.length - 1)
        : currentLevelIndex;
      resetRace(nextLevel);
      return;
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space'].includes(event.code)) {
      event.preventDefault();
      keys.add(event.code);
    }
  }

  function keyUp(event) { keys.delete(event.code); }
  function clearInputs() { keys.clear(); }

  function randomForCell(x, z, seed) {
    const value = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function rebuildCity() {
    const centerX = Math.floor(player.x / cellSize);
    const centerZ = Math.floor(player.z / cellSize);
    if (centerX === cityCellX && centerZ === cityCellZ) return;
    cityCellX = centerX;
    cityCellZ = centerZ;
    cityBuildings = [];
    for (let x = centerX - 2; x <= centerX + 2; x++) {
      for (let z = centerZ - 2; z <= centerZ + 2; z++) {
        for (let slot = 0; slot < 2; slot++) {
          const sign = slot === 0 ? -1 : 1;
          const width = 21 + randomForCell(x, z, slot + 1) * 5;
          const depth = 22 + randomForCell(x, z, slot + 2) * 6;
          cityBuildings.push({
            x: x * cellSize + 45 + sign * 16,
            z: z * cellSize + 45 - sign * 16,
            width,
            depth,
            height: 15 + randomForCell(x, z, slot + 3) * 36,
            color: buildingColors[Math.floor(randomForCell(x, z, slot + 4) * buildingColors.length)],
            sign: ['HOTEL', 'CAFE', 'MARKET', 'CITY'][Math.floor(randomForCell(x, z, slot + 5) * 4)]
          });
        }
      }
    }
  }

  function spawnTraffic(index) {
    const horizontal = index % 2 === 0;
    const direction = Math.random() < 0.5 ? -1 : 1;
    const lane = Math.random() < 0.5 ? -4.7 : 4.7;
    const vehicle = {
      horizontal,
      direction,
      speed: 7 + Math.random() * 8,
      color: trafficColors[Math.floor(Math.random() * trafficColors.length)],
      x: 0,
      z: 0,
      yaw: 0
    };
    if (horizontal) {
      vehicle.z = Math.round(player.z / cellSize) * cellSize + lane;
      vehicle.x = player.x + direction * (75 + Math.random() * 170);
      vehicle.yaw = direction > 0 ? -Math.PI / 2 : Math.PI / 2;
    } else {
      vehicle.x = Math.round(player.x / cellSize) * cellSize + lane;
      vehicle.z = player.z + direction * (75 + Math.random() * 170);
      vehicle.yaw = direction > 0 ? Math.PI : 0;
    }
    return vehicle;
  }

  function resetRace(levelIndex) {
    currentLevelIndex = Math.max(0, Math.min(unlockedLevel, raceLevels.length - 1, levelIndex));
    currentLevel = raceLevels[currentLevelIndex];
    raceRoute = currentLevel.route;
    raceLaps = currentLevel.laps;
    player.x = 0;
    player.z = -13;
    player.yaw = 0;
    player.lap = 0;
    player.checkpoint = 0;
    player.finished = false;
    player.finishOrder = 0;
    camera.x = player.x;
    camera.z = player.z + 8;
    raceCars = [
      {x: -4.7, z: -16, yaw: 0, speed: currentLevel.opponentSpeed - 1, color: '#cf413b'},
      {x: 4.7, z: -16, yaw: 0, speed: currentLevel.opponentSpeed, color: '#e1b537'},
      {x: 0, z: -23, yaw: 0, speed: currentLevel.opponentSpeed + 1, color: '#416fbd'}
    ].map(racer => ({...racer, lap: 0, checkpoint: 0, finished: false, finishOrder: 0}));
    speed = 0;
    distanceTravelled = 0;
    raceCountdown = 3;
    raceStarted = false;
    raceTime = 0;
    nextFinishOrder = 1;
    raceWon = false;
    statusMessage = '';
    statusUntil = 0;
    keys.clear();
    cityCellX = NaN;
    cityCellZ = NaN;
    lastTime = 0;
    rebuildCity();
    traffic = Array.from({length: 10}, (_, index) => spawnTraffic(index));
  }

  function inRoad(x, z) {
    const distanceX = Math.abs(x - Math.round(x / cellSize) * cellSize);
    const distanceZ = Math.abs(z - Math.round(z / cellSize) * cellSize);
    return Math.min(distanceX, distanceZ) < roadWidth * 0.5;
  }

  function collidesWithBuilding(x, z) {
    return cityBuildings.some(building =>
      Math.abs(x - building.x) < building.width / 2 + 1.25 &&
      Math.abs(z - building.z) < building.depth / 2 + 2
    );
  }

  function advanceRaceProgress(racer) {
    racer.checkpoint++;
    if (racer.checkpoint === raceRoute.length) {
      racer.checkpoint = 0;
      racer.lap++;
      if (racer.lap === raceLaps) {
        racer.finished = true;
        racer.finishOrder = nextFinishOrder++;
        if (racer === player) {
          raceWon = playerPosition() === 1;
          if (raceWon) {
            unlockedLevel = Math.max(unlockedLevel, Math.min(currentLevelIndex + 1, raceLevels.length - 1));
            localStorage.setItem('nightRushUnlockedLevel', String(unlockedLevel));
          }
        }
      }
    }
  }

  function updateRaceCar(racer, dt) {
    if (racer.finished) return;
    let target = raceRoute[racer.checkpoint];
    if (Math.hypot(target.x - racer.x, target.z - racer.z) < checkpointRadius) {
      advanceRaceProgress(racer);
      if (racer.finished) return;
      target = raceRoute[racer.checkpoint];
    }
    const desiredYaw = Math.atan2(-(target.x - racer.x), -(target.z - racer.z));
    const angleDelta = Math.atan2(Math.sin(desiredYaw - racer.yaw), Math.cos(desiredYaw - racer.yaw));
    const turn = Math.max(-2.2 * dt, Math.min(2.2 * dt, angleDelta));
    racer.yaw += turn;
    racer.x -= Math.sin(racer.yaw) * racer.speed * dt;
    racer.z -= Math.cos(racer.yaw) * racer.speed * dt;
    target = raceRoute[racer.checkpoint];
    if (Math.hypot(target.x - racer.x, target.z - racer.z) < checkpointRadius) advanceRaceProgress(racer);
  }

  function raceProgress(racer) {
    if (racer.finished) return raceLaps * raceRoute.length + 1 - racer.finishOrder / (raceCars.length + 2);
    const target = raceRoute[racer.checkpoint];
    const previous = raceRoute[(racer.checkpoint + raceRoute.length - 1) % raceRoute.length];
    const segmentLength = Math.hypot(target.x - previous.x, target.z - previous.z);
    const remaining = Math.hypot(target.x - racer.x, target.z - racer.z);
    return racer.lap * raceRoute.length + racer.checkpoint + Math.max(0, Math.min(0.99, 1 - remaining / segmentLength));
  }

  function playerPosition() {
    const progress = raceProgress(player);
    return 1 + raceCars.filter(racer => raceProgress(racer) > progress).length;
  }

  function update(dt) {
    if (!raceStarted) {
      raceCountdown -= dt;
      if (raceCountdown <= 0) {
        raceStarted = true;
        statusMessage = 'GO!';
        statusUntil = animationTime + 1.4;
      } else {
        speed = 0;
        return;
      }
    }

    const steering = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) -
      (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
    const throttle = (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0) -
      (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0);
    if (throttle > 0) speed += (speed < 0 ? 24 : 13) * dt;
    else if (throttle < 0) speed -= (speed > 0 ? 23 : 8) * dt;
    else speed -= Math.sign(speed) * Math.min(Math.abs(speed), 3 * dt);

    const onRoad = inRoad(player.x, player.z);
    const maxSpeed = onRoad ? 30 : 12;
    speed = Math.max(-9, Math.min(maxSpeed, speed));
    if (keys.has('Space')) speed *= Math.max(0, 1 - dt * 4);

    const turnRate = 0.45 + Math.min(Math.abs(speed) / 20, 1) * 1.65;
    player.yaw -= steering * turnRate * dt * (speed < -0.5 ? -1 : 1);
    const forwardX = -Math.sin(player.yaw);
    const forwardZ = -Math.cos(player.yaw);
    const nextX = player.x + forwardX * speed * dt;
    const nextZ = player.z + forwardZ * speed * dt;
    rebuildCity();
    if (collidesWithBuilding(nextX, nextZ)) {
      speed *= -0.12;
      statusMessage = 'BUMPED A BUILDING · USE A/D TO TURN BACK';
      statusUntil = animationTime + 2;
    } else {
      const trafficHit = traffic.some(vehicle => Math.hypot(vehicle.x - nextX, vehicle.z - nextZ) < 3.8);
      if (trafficHit) {
        speed *= -0.12;
        statusMessage = 'TRAFFIC BUMP · WATCH THE ROAD';
        statusUntil = animationTime + 2;
      } else {
        player.x = nextX;
        player.z = nextZ;
      }
    }

    if (!player.finished) {
      const checkpoint = raceRoute[player.checkpoint];
      if (Math.hypot(player.x - checkpoint.x, player.z - checkpoint.z) < checkpointRadius) advanceRaceProgress(player);
    }
    raceCars.forEach(racer => updateRaceCar(racer, dt));

    if (!inRoad(player.x, player.z) && Math.abs(speed) > 12) speed = Math.sign(speed) * 12;
    distanceTravelled += Math.abs(speed) * dt;
    if (!player.finished) raceTime += dt;
    traffic.forEach((vehicle, index) => {
      if (vehicle.horizontal) vehicle.x += vehicle.direction * vehicle.speed * dt;
      else vehicle.z += vehicle.direction * vehicle.speed * dt;
      if (Math.hypot(vehicle.x - player.x, vehicle.z - player.z) > 245) traffic[index] = spawnTraffic(index);
    });
    rebuildCity();
    const follow = Math.min(1, dt * 5);
    camera.x += (player.x - camera.x) * follow;
    camera.z += (player.z - camera.z) * follow;
  }

  function drawCity() {
    const centerX = Math.floor(player.x / cellSize);
    const centerZ = Math.floor(player.z / cellSize);
    for (let x = centerX - 2; x <= centerX + 2; x++) {
      for (let z = centerZ - 2; z <= centerZ + 2; z++) {
        const centerWorldX = x * cellSize + cellSize / 2;
        const centerWorldZ = z * cellSize + cellSize / 2;
        const ground = (x + z) % 2 ? '#6d7657' : '#667451';
        box(centerWorldX, -0.48, centerWorldZ, cellSize, 0.5, cellSize, ground);
        box(centerWorldX, -0.16, z * cellSize, cellSize, 0.15, roadWidth, '#343a3e');
        box(x * cellSize, -0.16, centerWorldZ, roadWidth, 0.15, cellSize, '#343a3e');
        box(centerWorldX, -0.04, z * cellSize + 11.5, cellSize, 0.22, 4, '#a6a397');
        box(centerWorldX, -0.04, z * cellSize - 11.5, cellSize, 0.22, 4, '#a6a397');
        box(x * cellSize + 11.5, -0.04, centerWorldZ, 4, 0.22, cellSize, '#a6a397');
        box(x * cellSize - 11.5, -0.04, centerWorldZ, 4, 0.22, cellSize, '#a6a397');
        box(centerWorldX, -0.065, z * cellSize - 0.42, cellSize, 0.03, 0.16, '#e1c75e');
        box(centerWorldX, -0.065, z * cellSize + 0.42, cellSize, 0.03, 0.16, '#e1c75e');
        box(x * cellSize - 0.42, -0.065, centerWorldZ, 0.16, 0.03, cellSize, '#e1c75e');
        box(x * cellSize + 0.42, -0.065, centerWorldZ, 0.16, 0.03, cellSize, '#e1c75e');
        for (let dash = 13; dash < 85; dash += 24) {
          box(x * cellSize + dash, -0.06, z * cellSize - 4.8, 7, 0.025, 0.18, '#e8e8dc');
          box(x * cellSize + dash, -0.06, z * cellSize + 4.8, 7, 0.025, 0.18, '#e8e8dc');
          box(x * cellSize - 4.8, -0.06, z * cellSize + dash, 0.18, 0.025, 7, '#e8e8dc');
          box(x * cellSize + 4.8, -0.06, z * cellSize + dash, 0.18, 0.025, 7, '#e8e8dc');
        }
        box(x * cellSize + 12, 3.6, z * cellSize + 12, 0.2, 7.2, 0.2, '#4b5050');
        box(x * cellSize + 12, 7.2, z * cellSize + 11.2, 1.8, 0.15, 0.15, '#4b5050');
        box(x * cellSize + 12, 7.15, z * cellSize + 10.3, 0.38, 0.25, 0.4, '#f2d989');
      }
    }
    for (let x = centerX - 1; x <= centerX + 1; x++) {
      for (let z = centerZ - 1; z <= centerZ + 1; z++) {
        const treeX = x * cellSize + (randomForCell(x, z, 7) < 0.5 ? 14 : 76);
        const treeZ = z * cellSize + 45;
        if (randomForCell(x, z, 8) > 0.25) {
          box(treeX, 1.4, treeZ, 0.65, 2.8, 0.65, '#65503d');
          box(treeX, 4.2, treeZ, 4.8, 3.5, 4.8, '#46794e');
          box(treeX, 6.6, treeZ, 3.5, 2.4, 3.5, '#568959');
        }
      }
    }
    cityBuildings.forEach(drawBuilding);
  }

  function drawBuilding(building) {
    const {x, z, width, depth, height, color} = building;
    box(x, height / 2, z, width, height, depth, color);
    box(x, height + 0.35, z, width + 1, 0.7, depth + 1, '#48545b');
    const floors = Math.max(2, Math.floor(height / 5));
    const rows = Math.min(5, floors);
    for (let row = 0; row < rows; row++) {
      const y = 2.8 + row * 4.4;
      if (y > height - 1) break;
      for (let column = -1; column <= 1; column++) {
        const windowColor = (row + column) % 3 === 0 ? '#e5c986' : '#405a68';
        box(x + column * 5.3, y, z - depth / 2 - 0.08, 2.5, 1.8, 0.14, windowColor);
        box(x + width / 2 + 0.08, y, z + column * 5.3, 0.14, 1.8, 2.5, windowColor);
      }
    }
    box(x, 2.2, z - depth / 2 - 0.16, width * 0.66, 0.9, 0.18, '#d4c38d');
    box(x, 2.25, z - depth / 2 - 0.28, width * 0.5, 0.52, 0.06, '#34444b');
  }

  function boxLocal(x, z, yaw, localX, y, localZ, width, height, depth, color) {
    const worldX = x + localX * Math.cos(yaw) + localZ * Math.sin(yaw);
    const worldZ = z - localX * Math.sin(yaw) + localZ * Math.cos(yaw);
    box(worldX, y, worldZ, width, height, depth, color, yaw);
  }

  function drawCar(x, z, yaw, color, playerCar = false) {
    boxLocal(x, z, yaw, 0, 0.55, 0, 2.1, 0.55, 4.25, color);
    boxLocal(x, z, yaw, 0, 0.83, -1.22, 1.92, 0.28, 1.55, color);
    boxLocal(x, z, yaw, 0, 1.22, 0.12, 1.62, 0.75, 2.08, '#33424a');
    boxLocal(x, z, yaw, 0, 1.62, 0.13, 1.35, 0.1, 1.42, color);
    boxLocal(x, z, yaw, 0, 1.23, -0.99, 1.42, 0.48, 0.08, '#8eafb5');
    boxLocal(x, z, yaw, 0, 1.23, 1.17, 1.38, 0.45, 0.08, '#253b46');
    for (const side of [-1, 1]) {
      for (const axle of [-1, 1]) {
        boxLocal(x, z, yaw, side * 1.02, 0.34, axle * 1.25, 0.42, 0.65, 0.88, '#17191b');
      }
      boxLocal(x, z, yaw, side * 0.72, 0.58, 2.12, 0.43, 0.22, 0.08, '#e24e4e');
      boxLocal(x, z, yaw, side * 0.72, 0.75, -2.12, 0.35, 0.2, 0.08, '#f3e7c7');
    }
    boxLocal(x, z, yaw, 0, 0.36, 2.14, 1.45, 0.16, 0.12, '#a9afb1');
    if (playerCar) {
      boxLocal(x, z, yaw, 0, 0.99, 0.14, 0.08, 0.12, 1.1, '#b8c2c3');
      boxLocal(x, z, yaw, -1.15, 0.73, -0.42, 0.3, 0.18, 0.14, '#dbe5e7');
      boxLocal(x, z, yaw, 1.15, 0.73, -0.42, 0.3, 0.18, 0.14, '#dbe5e7');
    }
  }

  function drawTraffic() {
    traffic.forEach(vehicle => drawCar(vehicle.x, vehicle.z, vehicle.yaw, vehicle.color));
  }

  function drawRaceCheckpoints() {
    raceRoute.forEach((point, index) => {
      const color = index === player.checkpoint && !player.finished ? '#f2d85b' : '#697a80';
      const previous = raceRoute[(index + raceRoute.length - 1) % raceRoute.length];
      const eastWestTrack = Math.abs(point.x - previous.x) > Math.abs(point.z - previous.z);
      if (!eastWestTrack) {
        box(point.x - 7.3, 2.2, point.z, 0.4, 4.4, 0.4, color);
        box(point.x + 7.3, 2.2, point.z, 0.4, 4.4, 0.4, color);
        box(point.x, 4.35, point.z, 15, 0.35, 0.4, color);
      } else {
        box(point.x, 2.2, point.z - 7.3, 0.4, 4.4, 0.4, color);
        box(point.x, 2.2, point.z + 7.3, 0.4, 4.4, 0.4, color);
        box(point.x, 4.35, point.z, 0.4, 0.35, 15, color);
      }
    });
  }

  function drawScene() {
    gl.clearColor(0.58, 0.77, 0.86, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const forwardX = -Math.sin(player.yaw);
    const forwardZ = -Math.cos(player.yaw);
    const followDistance = 9 + Math.min(Math.abs(speed) * 0.08, 3);
    const eye = [
      camera.x - forwardX * followDistance,
      5.1 + Math.min(Math.abs(speed) * 0.025, 0.8),
      camera.z - forwardZ * followDistance
    ];
    const target = [camera.x + forwardX * 5, 1.2, camera.z + forwardZ * 5];
    gl.uniformMatrix4fv(viewLocation, false, lookAt(eye, target));
    drawCity();
    drawRaceCheckpoints();
    box(140, 70, -250, 12, 12, 1, '#f3d695');
    drawTraffic();
    raceCars.forEach(racer => drawCar(racer.x, racer.z, racer.yaw, racer.color));
    drawCar(player.x, player.z, player.yaw, '#252d33', true);
  }

  function drawHud() {
    const heading = (((-player.yaw) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const compass = ['N', 'E', 'S', 'W'][Math.round(heading / (Math.PI / 2)) % 4];
    const position = playerPosition();
    const levelLabel = `LEVEL ${currentLevelIndex + 1}/${raceLevels.length} · ${currentLevel.name}`;
    const raceLabel = !raceStarted
      ? `GET READY · ${Math.ceil(raceCountdown)}`
      : player.finished
        ? raceWon
          ? currentLevelIndex < raceLevels.length - 1
            ? `LEVEL COMPLETE · ENTER FOR LEVEL ${currentLevelIndex + 2}`
            : 'ALL LEVELS BEATEN · PRESS ENTER TO RACE AGAIN'
          : `RACE OVER · POS ${position}/${raceCars.length + 1} · PRESS R TO RETRY`
        : `LAP ${player.lap + 1}/${raceLaps} · POS ${position}/${raceCars.length + 1}`;
    const checkpointNumber = player.finished ? raceRoute.length : player.checkpoint + 1;
    const target = raceRoute[player.checkpoint];
    const checkpointAngle = Math.atan2(-(target.x - player.x), -(target.z - player.z));
    const turn = Math.atan2(Math.sin(checkpointAngle - player.yaw), Math.cos(checkpointAngle - player.yaw));
    const checkpointDirection = Math.abs(turn) < 0.35 ? 'AHEAD' : Math.abs(turn) > 2.6 ? 'U-TURN' : turn < 0 ? 'RIGHT' : 'LEFT';
    const checkpointDistance = Math.round(Math.hypot(target.x - player.x, target.z - player.z));
    const minutes = Math.floor(raceTime / 60).toString().padStart(2, '0');
    const seconds = (raceTime % 60).toFixed(1).padStart(4, '0');
    const message = animationTime < statusUntil ? `\n${statusMessage}` : '';
    const nextCheckpoint = player.finished
      ? 'COURSE COMPLETE'
      : `NEXT CP ${checkpointNumber} · ${checkpointDirection} · ${checkpointDistance}m`;
    hud.textContent = `${levelLabel}\n${raceLabel}\n${nextCheckpoint} · ${minutes}:${seconds} · ${Math.round(Math.abs(speed) * 7)} KM/H · ${compass}\nWASD/ARROWS STEER · W/↑ GAS · S/↓ BRAKE · SPACE HANDBRAKE${message}`;
  }

  function loop(now) {
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.04);
    lastTime = now;
    animationTime += dt;
    update(dt);
    drawScene();
    drawHud();
    frame = requestAnimationFrame(loop);
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', clearInputs);
  resetRace(currentLevelIndex);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniformMatrix4fv(projectionLocation, false, perspective(Math.PI / 3.4, canvas.width / canvas.height, 0.1, 400));
  frame = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    window.removeEventListener('blur', clearInputs);
    document.removeEventListener('visibilitychange', clearInputs);
    hud.remove();
    gl.deleteBuffer(cubeBuffer);
    gl.deleteProgram(program);
  };
}

function beatCircuitGame() {
  const canvas = makeCanvas(800);
  canvas.height = 500;
  canvas.classList.add('rhythm-canvas');
  const ctx = canvas.getContext('2d');
  const laneNames = ['LEFT', 'DOWN', 'UP', 'RIGHT'];
  const laneKeys = [
    ['ArrowLeft', 'KeyA'],
    ['ArrowDown', 'KeyS'],
    ['ArrowUp', 'KeyW'],
    ['ArrowRight', 'KeyD']
  ];
  const laneColors = ['#59d8dc', '#ff7043', '#b7ff32', '#c19cff'];
  const laneGlyphs = ['←', '↓', '↑', '→'];
  const bpm = 112;
  const beatLength = 60 / bpm;
  const hitY = 405;
  const laneWidth = 68;
  const laneStart = 264;
  const fallSpeed = 205;
  const hitWindow = 0.19;
  const pattern = [0, -1, 1, -1, 2, 3, -1, 0, 1, -1, 3, -1, 2, -1, 0, -1];
  const notes = [];
  for (let step = 0; step < 96; step++) {
    const lane = pattern[step % pattern.length];
    if (lane < 0) continue;
    notes.push({
      lane: (lane + Math.floor(step / pattern.length)) % laneNames.length,
      time: 1.7 + step * beatLength / 2,
      judged: false
    });
  }

  const hud = document.createElement('div');
  hud.className = 'rhythm-hud';
  hud.setAttribute('aria-live', 'polite');
  stage.appendChild(hud);
  const controls = document.createElement('div');
  controls.className = 'rhythm-controls';
  laneGlyphs.forEach((glyph, lane) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rhythm-lane-button';
    button.textContent = `${glyph} ${['A', 'S', 'W', 'D'][lane]}`;
    button.setAttribute('aria-label', `${laneNames[lane]} note`);
    button.addEventListener('pointerdown', e => {
      e.preventDefault();
      hitLane(lane);
    });
    controls.appendChild(button);
    return button;
  });
  const soundButton = document.createElement('button');
  soundButton.type = 'button';
  soundButton.className = 'rhythm-sound-button';
  soundButton.textContent = 'SOUND ON';
  soundButton.setAttribute('aria-pressed', 'true');
  controls.appendChild(soundButton);
  stage.appendChild(controls);

  let audioContext = null;
  let soundOn = true;
  let running = false;
  let frame = 0;
  let startTime = 0;
  let previousBeat = -1;
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let judgedCount = 0;
  let hitCount = 0;
  let misses = 0;
  let playerEnergy = 50;
  let feedback = 'READY';
  let feedbackUntil = 0;
  const activeUntil = [0, 0, 0, 0];
  let prompt = null;

  function tone(frequency, duration, volume, type) {
    if (!soundOn || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    const isKick = type === 'kick';
    oscillator.type = isKick ? 'sine' : type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);
    if (isKick) oscillator.frequency.exponentialRampToValueAtTime(45, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  function playBeat(beat) {
    tone(beat % 4 === 0 || beat % 4 === 2 ? 125 : 210, 0.16, 0.2, 'kick');
    tone(8800, 0.035, 0.018, 'square');
    if (beat % 4 === 1 || beat % 4 === 3) tone(185, 0.11, 0.055, 'triangle');
    const melody = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
    tone(melody[beat % melody.length], 0.18, 0.045, 'triangle');
  }

  function currentSongTime(now) {
    return running ? (now - startTime) / 1000 : 0;
  }

  function updateHud(songTime) {
    const accuracy = judgedCount ? Math.round(hitCount / judgedCount * 100) : 100;
    const beat = Math.min(48, Math.floor(songTime / beatLength));
    hud.textContent = `SCORE ${score} · COMBO ${combo} · ACC ${accuracy}% · MISSES ${misses}\n${feedback}`;
    hud.dataset.beat = String(beat);
  }

  function hitLane(lane) {
    if (!running) return;
    const songTime = currentSongTime(performance.now());
    let closest = null;
    let closestDelta = hitWindow + 0.001;
    notes.forEach(note => {
      if (note.judged || note.lane !== lane) return;
      const delta = Math.abs(note.time - songTime);
      if (delta < closestDelta) {
        closest = note;
        closestDelta = delta;
      }
    });
    activeUntil[lane] = songTime + 0.13;
    if (!closest) {
      feedback = `${laneNames[lane]} · NO NOTE`;
      feedbackUntil = songTime + 0.65;
      return;
    }

    closest.judged = true;
    judgedCount++;
    hitCount++;
    combo++;
    bestCombo = Math.max(bestCombo, combo);
    const perfect = closestDelta <= 0.075;
    score += perfect ? 1000 : 600;
    playerEnergy = Math.min(100, playerEnergy + (perfect ? 3 : 2));
    feedback = perfect ? 'PERFECT!' : 'GOOD!';
    feedbackUntil = songTime + 0.55;
    tone([523.25, 587.33, 659.25, 783.99][lane], 0.09, 0.055, 'triangle');
  }

  function keyDown(e) {
    if (e.repeat || (e.target instanceof Element && e.target.closest('button, input, textarea, select'))) return;
    const lane = laneKeys.findIndex(keys => keys.includes(e.code));
    if (lane < 0) return;
    e.preventDefault();
    hitLane(lane);
  }

  function loop(now) {
    if (!running) return;
    const songTime = currentSongTime(now);
    const beat = Math.floor(songTime / beatLength);
    while (previousBeat < beat && previousBeat < 47) {
      previousBeat++;
      playBeat(previousBeat);
    }
    notes.forEach(note => {
      if (!note.judged && songTime > note.time + hitWindow) {
        note.judged = true;
        judgedCount++;
        misses++;
        combo = 0;
        playerEnergy = Math.max(0, playerEnergy - 2);
        feedback = 'MISS';
        feedbackUntil = songTime + 0.5;
      }
    });
    if (songTime > notes[notes.length - 1].time + hitWindow + 0.1) {
      finish();
      return;
    }
    draw(songTime);
    updateHud(songTime);
    frame = requestAnimationFrame(loop);
  }

  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  function drawCharacter(x, y, color, accent, name, bounce, robot) {
    ctx.save();
    ctx.translate(x, y + bounce);
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 48, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    roundedRect(-34, -92, 68, 78, 18);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -112, robot ? 30 : 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#171722';
    if (robot) {
      roundedRect(-19, -120, 38, 17, 7);
      ctx.fill();
      ctx.fillStyle = '#b7ff32';
      ctx.fillRect(-12, -115, 7, 5);
      ctx.fillRect(5, -115, 7, 5);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-25, -136);
      ctx.lineTo(-38, -151);
      ctx.moveTo(25, -136);
      ctx.lineTo(38, -151);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-10, -115, 3.5, 0, Math.PI * 2);
      ctx.arc(10, -115, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#171722';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -105, 9, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.fillStyle = '#f3f1eb';
    ctx.font = '900 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(name, 0, 23);
    ctx.restore();
  }

  function draw(songTime) {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#20243c');
    gradient.addColorStop(0.6, '#332444');
    gradient.addColorStop(1, '#171722');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(89,216,220,.1)';
    for (let i = 0; i < 6; i++) {
      const x = (i * 163 + songTime * 28) % (canvas.width + 90) - 45;
      ctx.beginPath();
      ctx.arc(x, 58 + (i % 3) * 55, 22 + (i % 2) * 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#30283a';
    ctx.fillRect(0, 340, canvas.width, 160);
    ctx.strokeStyle = 'rgba(255,255,255,.07)';
    for (let x = 0; x < canvas.width; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 340);
      ctx.lineTo(x - 80, 500);
      ctx.stroke();
    }

    const beatPulse = running ? Math.sin(songTime * Math.PI * 2 / beatLength) : 0;
    drawCharacter(142, 448, '#217e91', '#59d8dc', 'NOVA', beatPulse * 4, false);
    drawCharacter(658, 448, '#9a4f43', '#ffad6e', 'BYTE', -beatPulse * 4, true);

    for (let lane = 0; lane < laneNames.length; lane++) {
      const x = laneStart + lane * laneWidth;
      ctx.fillStyle = lane % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.12)';
      ctx.fillRect(x, 28, laneWidth, 410);
      ctx.strokeStyle = 'rgba(255,255,255,.12)';
      ctx.strokeRect(x, 28, laneWidth, 410);
      ctx.globalAlpha = songTime < activeUntil[lane] ? 1 : 0.55;
      ctx.fillStyle = laneColors[lane];
      roundedRect(x + 7, hitY - 25, laneWidth - 14, 50, 11);
      ctx.fill();
      ctx.fillStyle = '#171722';
      ctx.font = '900 28px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(laneGlyphs[lane], x + laneWidth / 2, hitY);
      ctx.globalAlpha = 1;
    }

    notes.forEach(note => {
      if (note.judged) return;
      const y = hitY - (note.time - songTime) * fallSpeed;
      if (y < 0 || y > canvas.height + 35) return;
      const x = laneStart + note.lane * laneWidth + 8;
      ctx.shadowColor = laneColors[note.lane];
      ctx.shadowBlur = 14;
      ctx.fillStyle = laneColors[note.lane];
      roundedRect(x, y - 18, laneWidth - 16, 36, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#171722';
      ctx.font = '900 25px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(laneGlyphs[note.lane], x + (laneWidth - 16) / 2, y + 1);
    });

    ctx.fillStyle = 'rgba(255,255,255,.16)';
    roundedRect(28, 35, 182, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#59d8dc';
    roundedRect(28, 35, 182 * playerEnergy / 100, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#f3f1eb';
    ctx.font = '900 12px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('NOVA', 28, 29);
    ctx.textAlign = 'right';
    ctx.fillText('BYTE', 210, 29);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3f1eb';
    ctx.font = '900 13px Arial';
    ctx.fillText(`${bpm} BPM · ${Math.min(48, Math.floor(songTime / beatLength))}/48 BEATS`, 400, 18);
    if (songTime < feedbackUntil && feedback !== 'READY') {
      ctx.fillStyle = feedback === 'MISS' ? '#ff7043' : '#b7ff32';
      ctx.font = '900 22px Arial';
      ctx.fillText(feedback, 400, 72);
    }
  }

  function finish() {
    running = false;
    cancelAnimationFrame(frame);
    const accuracy = judgedCount ? Math.round(hitCount / judgedCount * 100) : 0;
    const previousBest = Number(localStorage.getItem('beatCircuitBest') || '0');
    const best = Math.max(previousBest, score);
    localStorage.setItem('beatCircuitBest', String(best));
    const result = overlay(`<h2>BEAT COMPLETE!</h2><p>Score: ${score} · Accuracy: ${accuracy}%</p><p>Best combo: ${bestCombo} · Misses: ${misses}</p><button>PLAY AGAIN</button>`);
    result.querySelector('button').addEventListener('click', () => {
      result.remove();
      reset();
    });
  }

  function reset() {
    notes.forEach(note => { note.judged = false; });
    score = 0;
    combo = 0;
    bestCombo = 0;
    judgedCount = 0;
    hitCount = 0;
    misses = 0;
    playerEnergy = 50;
    previousBeat = -1;
    feedback = 'READY';
    feedbackUntil = 0;
    activeUntil.fill(0);
    startTime = performance.now();
    running = true;
    frame = requestAnimationFrame(loop);
  }

  function startFirstSong() {
    prompt?.remove();
    prompt = null;
    if (soundOn && window.AudioContext) {
      audioContext = new window.AudioContext();
      audioContext.resume();
    } else if (soundOn && window.webkitAudioContext) {
      audioContext = new window.webkitAudioContext();
      audioContext.resume();
    } else if (soundOn) {
      soundOn = false;
      soundButton.textContent = 'SOUND UNAVAILABLE';
      soundButton.disabled = true;
      soundButton.setAttribute('aria-pressed', 'false');
    }
    reset();
  }

  soundButton.addEventListener('click', () => {
    soundOn = !soundOn;
    soundButton.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
    soundButton.setAttribute('aria-pressed', String(soundOn));
    if (soundOn && running && !audioContext) {
      if (window.AudioContext) audioContext = new window.AudioContext();
      else if (window.webkitAudioContext) audioContext = new window.webkitAudioContext();
      if (audioContext) audioContext.resume();
    }
  });
  window.addEventListener('keydown', keyDown);
  updateHud(0);
  draw(0);
  prompt = overlay('<h2>BEAT CIRCUIT</h2><p>Hit each falling arrow on the beat.</p><p>Use ← ↓ ↑ → or A S W D. This is an original synthesized track.</p><button>START THE BEAT</button>');
  prompt.querySelector('button').addEventListener('click', startFirstSong);

  return () => {
    running = false;
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', keyDown);
    if (audioContext && audioContext.state !== 'closed') audioContext.close();
    prompt?.remove();
  };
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

function balloonBoroughDefenseGame() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 500;
  canvas.className = 'balloon-defense-canvas';
  canvas.setAttribute('aria-label', 'Balloon Borough Defense map. Choose a tower, then click grass away from the road to place it.');
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const hud = document.createElement('div');
  hud.className = 'balloon-defense-hud';
  const stats = document.createElement('span');
  const status = document.createElement('span');
  status.className = 'balloon-defense-status';
  hud.append(stats, status);
  stage.appendChild(hud);
  const controls = document.createElement('div');
  controls.className = 'balloon-defense-controls';
  controls.setAttribute('aria-label', 'Tower selection and wave controls');
  const towerTypes = {
    dart: {name: 'DART', cost: 50, color: '#f5d365', damage: 1, range: 128, cooldown: 0.62, shotSpeed: 440},
    chill: {name: 'CHILL', cost: 85, color: '#69dce5', damage: 0.5, range: 116, cooldown: 1.05, shotSpeed: 350, slow: 1.8},
    cannon: {name: 'CANNON', cost: 130, color: '#ff805b', damage: 2, range: 142, cooldown: 1.45, shotSpeed: 300, splash: 52}
  };
  const towerButtons = {};
  Object.keys(towerTypes).forEach(type => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.tower = type;
    button.addEventListener('click', () => {
      selectedTower = type;
      showStatus(`${towerTypes[type].name} selected · tap open grass to place.`);
      updateHud();
    });
    towerButtons[type] = button;
    controls.appendChild(button);
  });
  const waveButton = document.createElement('button');
  waveButton.type = 'button';
  waveButton.className = 'defense-wave-button';
  waveButton.addEventListener('click', startWave);
  controls.appendChild(waveButton);
  stage.appendChild(controls);
  if (!ctx) {
    status.textContent = '2D CANVAS IS NOT AVAILABLE IN THIS BROWSER.';
    return () => {};
  }

  const route = [
    {x: 0, y: 145}, {x: 160, y: 145}, {x: 160, y: 345},
    {x: 335, y: 345}, {x: 335, y: 115}, {x: 515, y: 115},
    {x: 515, y: 365}, {x: 690, y: 365}, {x: 690, y: 255}, {x: 800, y: 255}
  ];
  const routeLengths = [];
  let routeLength = 0;
  for (let index = 0; index < route.length - 1; index++) {
    const length = Math.hypot(route[index + 1].x - route[index].x, route[index + 1].y - route[index].y);
    routeLengths.push(length);
    routeLength += length;
  }
  const buildings = [
    [35, 38, 72, 58, '#d99d72'], [215, 38, 76, 63, '#e5c773'],
    [375, 38, 86, 54, '#d78c75'], [580, 35, 75, 58, '#d7c88c'],
    [35, 220, 74, 72, '#b7d4be'], [210, 218, 75, 76, '#d9afcb'],
    [390, 205, 72, 72, '#e7cc8e'], [580, 185, 74, 58, '#add2d5'],
    [210, 405, 70, 56, '#deb18d'], [385, 410, 78, 50, '#c6c3e8'],
    [575, 418, 78, 48, '#d5a28f'], [735, 80, 52, 65, '#d4c599']
  ];
  const towers = [];
  const balloons = [];
  const shots = [];
  let cash = 180;
  let lives = 20;
  let wave = 0;
  let waveActive = false;
  let spawnRemaining = 0;
  let spawnTimer = 0;
  let selectedTower = 'dart';
  let message = 'Choose a tower, place it beside the road, then start a wave.';
  let messageUntil = 5;
  let elapsed = 0;
  let previousTime = 0;
  let animationFrame = 0;
  let gameOver = false;
  let pointer = null;

  function showStatus(text) {
    message = text;
    messageUntil = elapsed + 3.5;
  }
  function updateHud() {
    stats.textContent = `WAVE ${wave} · CASH $${cash} · TOWN HEALTH ${lives}`;
    status.textContent = elapsed < messageUntil
      ? message
      : 'CHOOSE A TOWER · PLACE IT BESIDE THE ROAD · DEFEND THE TOWN';
    Object.keys(towerTypes).forEach(type => {
      const specs = towerTypes[type];
      const button = towerButtons[type];
      const label = `${specs.name} TOWER · $${specs.cost}`;
      if (button.textContent !== label) button.textContent = label;
      button.classList.toggle('selected', selectedTower === type);
      button.disabled = cash < specs.cost || gameOver;
    });
    waveButton.textContent = gameOver ? 'RESTART GAME' : waveActive ? `WAVE ${wave} INCOMING` : `START WAVE ${wave + 1}`;
    waveButton.disabled = waveActive;
  }
  function pointOnRoute(distance) {
    let remaining = Math.max(0, Math.min(distance, routeLength));
    for (let index = 0; index < routeLengths.length; index++) {
      const segmentLength = routeLengths[index];
      if (remaining <= segmentLength) {
        const start = route[index], end = route[index + 1];
        const ratio = segmentLength ? remaining / segmentLength : 0;
        return {x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio};
      }
      remaining -= segmentLength;
    }
    return route[route.length - 1];
  }
  function distanceFromRoute(x, y) {
    let minimum = Infinity;
    for (let index = 0; index < route.length - 1; index++) {
      const start = route[index], end = route[index + 1];
      const dx = end.x - start.x, dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy;
      const ratio = Math.max(0, Math.min(1, ((x - start.x) * dx + (y - start.y) * dy) / lengthSquared));
      minimum = Math.min(minimum, Math.hypot(x - (start.x + dx * ratio), y - (start.y + dy * ratio)));
    }
    return minimum;
  }
  function placementError(x, y) {
    if (x < 24 || x > 776 || y < 24 || y > 476) return 'Place towers inside the town map.';
    if (distanceFromRoute(x, y) < 62) return 'Keep towers off the road so balloons can get through.';
    if (buildings.some(([bx, by, width, height]) => x >= bx - 20 && x <= bx + width + 20 && y >= by - 20 && y <= by + height + 20)) {
      return 'Keep towers clear of the town buildings.';
    }
    if (towers.some(tower => Math.hypot(tower.x - x, tower.y - y) < 42)) return 'Leave a little space between towers.';
    return '';
  }
  function placeTower(x, y) {
    const specs = towerTypes[selectedTower];
    const error = placementError(x, y);
    if (error) {
      showStatus(error);
    } else if (cash < specs.cost) {
      showStatus(`You need $${specs.cost} for a ${specs.name} tower.`);
    } else {
      cash -= specs.cost;
      towers.push({x, y, type: selectedTower, cooldown: 0});
      showStatus(`${specs.name} tower placed!`);
    }
    updateHud();
  }
  function startWave() {
    if (gameOver) {
      cash = 180;
      lives = 20;
      wave = 0;
      towers.length = 0;
      balloons.length = 0;
      shots.length = 0;
      gameOver = false;
    }
    if (waveActive) return;
    wave++;
    spawnRemaining = 5 + wave * 2;
    spawnTimer = 0;
    waveActive = true;
    showStatus(`Wave ${wave} is on the way!`);
    updateHud();
  }
  function spawnBalloon() {
    const hp = 1 + Math.floor((wave - 1) / 3);
    balloons.push({
      distance: 0,
      speed: Math.min(118, 52 + wave * 3),
      hp,
      maxHp: hp,
      slowUntil: 0,
      color: ['#ff6e79', '#ffc857', '#62d8df', '#b994ff'][(wave - 1) % 4]
    });
  }
  function damageBalloon(balloon, damage) {
    if (!balloons.includes(balloon)) return;
    balloon.hp -= damage;
    if (balloon.hp <= 0) {
      balloons.splice(balloons.indexOf(balloon), 1);
      cash += 8 + Math.floor(wave * 1.5);
    }
  }
  function update(dt) {
    elapsed += dt;
    if (waveActive) {
      spawnTimer -= dt;
      if (spawnRemaining > 0 && spawnTimer <= 0) {
        spawnBalloon();
        spawnRemaining--;
        spawnTimer = 0.78;
      }
    }
    for (let index = balloons.length - 1; index >= 0; index--) {
      const balloon = balloons[index];
      balloon.distance += balloon.speed * dt * (balloon.slowUntil > elapsed ? 0.52 : 1);
      if (balloon.distance >= routeLength) {
        balloons.splice(index, 1);
        lives--;
        if (lives <= 0) {
          lives = 0;
          gameOver = true;
          waveActive = false;
          spawnRemaining = 0;
          showStatus('The town was overrun. Restart to defend it again.');
        }
      }
    }
    towers.forEach(tower => {
      tower.cooldown -= dt;
      if (tower.cooldown > 0) return;
      const specs = towerTypes[tower.type];
      let target = null;
      let highestProgress = -1;
      balloons.forEach(balloon => {
        const position = pointOnRoute(balloon.distance);
        if (Math.hypot(position.x - tower.x, position.y - tower.y) <= specs.range && balloon.distance > highestProgress) {
          target = balloon;
          highestProgress = balloon.distance;
        }
      });
      if (target) {
        shots.push({x: tower.x, y: tower.y, target, type: tower.type, speed: specs.shotSpeed, damage: specs.damage});
        tower.cooldown = specs.cooldown;
      }
    });
    for (let index = shots.length - 1; index >= 0; index--) {
      const shot = shots[index];
      if (!balloons.includes(shot.target)) {
        shots.splice(index, 1);
        continue;
      }
      const target = pointOnRoute(shot.target.distance);
      const dx = target.x - shot.x, dy = target.y - shot.y;
      const distance = Math.hypot(dx, dy);
      const step = shot.speed * dt;
      if (distance <= step + 12) {
        shots.splice(index, 1);
        if (shot.type === 'cannon') {
          balloons.slice().forEach(balloon => {
            const position = pointOnRoute(balloon.distance);
            if (Math.hypot(position.x - target.x, position.y - target.y) <= towerTypes.cannon.splash) {
              damageBalloon(balloon, shot.damage);
            }
          });
        } else {
          damageBalloon(shot.target, shot.damage);
          if (shot.type === 'chill' && balloons.includes(shot.target)) shot.target.slowUntil = elapsed + towerTypes.chill.slow;
        }
      } else {
        shot.x += dx / distance * step;
        shot.y += dy / distance * step;
      }
    }
    if (waveActive && spawnRemaining === 0 && balloons.length === 0) {
      waveActive = false;
      const bonus = 25 + wave * 5;
      cash += bonus;
      showStatus(`Wave ${wave} cleared! Town bonus: $${bonus}.`);
    }
    updateHud();
  }
  function drawTown() {
    ctx.fillStyle = '#7baa62';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(255,255,255,.09)';
    ctx.lineWidth = 1;
    for (let x = 20; x < canvas.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 20; y < canvas.height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
    buildings.forEach(([x, y, width, height, color], index) => {
      ctx.fillStyle = 'rgba(33,50,33,.24)';
      ctx.fillRect(x + 5, y + 6, width, height);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
      ctx.fillStyle = '#925f55';
      ctx.beginPath();
      ctx.moveTo(x - 5, y + 6);
      ctx.lineTo(x + width / 2, y - 10);
      ctx.lineTo(x + width + 5, y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff2c4';
      ctx.fillRect(x + width * 0.2, y + height * 0.35, 12, 14);
      ctx.fillRect(x + width * 0.65, y + height * 0.35, 12, 14);
      ctx.fillStyle = '#805342';
      ctx.fillRect(x + width * 0.43, y + height - 23, 16, 23);
      if (index === 0) {
        ctx.fillStyle = '#263d2c';
        ctx.font = 'bold 12px Arial';
        ctx.fillText('MAPLE BOROUGH', 32, 24);
      }
    });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#68533a';
    ctx.lineWidth = 76;
    ctx.beginPath();
    route.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.stroke();
    ctx.strokeStyle = '#c9ad76';
    ctx.lineWidth = 64;
    ctx.beginPath();
    route.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,245,206,.48)';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 14]);
    ctx.beginPath();
    route.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#3d4931';
    ctx.font = 'bold 12px Arial';
    ctx.fillText('IN', 12, 119);
    ctx.fillText('OUT', 762, 230);
  }
  function draw() {
    drawTown();
    towers.forEach(tower => {
      const specs = towerTypes[tower.type];
      if (pointer && pointer.valid && tower.type === selectedTower) {
        ctx.beginPath();
        ctx.arc(tower.x, tower.y, specs.range, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.06)';
        ctx.fill();
      }
      ctx.fillStyle = '#334538';
      ctx.beginPath(); ctx.arc(tower.x, tower.y + 6, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = specs.color;
      ctx.beginPath(); ctx.arc(tower.x, tower.y, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#27312a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(tower.x, tower.y); ctx.lineTo(tower.x + 15, tower.y - 7); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(tower.x - 4, tower.y - 4, 3, 0, Math.PI * 2); ctx.fill();
    });
    shots.forEach(shot => {
      ctx.fillStyle = shot.type === 'cannon' ? '#fff0b0' : shot.type === 'chill' ? '#b7fbff' : '#f8f2d5';
      ctx.beginPath(); ctx.arc(shot.x, shot.y, shot.type === 'cannon' ? 7 : 4, 0, Math.PI * 2); ctx.fill();
    });
    balloons.forEach(balloon => {
      const position = pointOnRoute(balloon.distance);
      ctx.strokeStyle = '#504b53'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(position.x, position.y + 11); ctx.lineTo(position.x - 3, position.y + 24); ctx.stroke();
      ctx.fillStyle = balloon.color;
      ctx.beginPath(); ctx.ellipse(position.x, position.y, 12, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath(); ctx.ellipse(position.x - 4, position.y - 6, 3, 5, -.4, 0, Math.PI * 2); ctx.fill();
      if (balloon.maxHp > 1) {
        ctx.fillStyle = '#28312a'; ctx.fillRect(position.x - 13, position.y - 23, 26, 4);
        ctx.fillStyle = '#a8ef78'; ctx.fillRect(position.x - 13, position.y - 23, 26 * Math.max(0, balloon.hp) / balloon.maxHp, 4);
      }
    });
    if (pointer) {
      const valid = !placementError(pointer.x, pointer.y);
      pointer.valid = valid;
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = valid ? towerTypes[selectedTower].color : '#f45f66';
      ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 15, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  function pointerPosition(event) {
    const bounds = canvas.getBoundingClientRect();
    return {x: (event.clientX - bounds.left) * canvas.width / bounds.width, y: (event.clientY - bounds.top) * canvas.height / bounds.height};
  }
  function pointerMove(event) {
    pointer = pointerPosition(event);
  }
  function pointerLeave() {
    pointer = null;
  }
  function pointerDown(event) {
    event.preventDefault();
    const point = pointerPosition(event);
    placeTower(point.x, point.y);
  }
  function loop(now) {
    const dt = Math.min((now - (previousTime || now)) / 1000, 0.05);
    previousTime = now;
    update(dt);
    draw();
    animationFrame = requestAnimationFrame(loop);
  }
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('pointerdown', pointerDown);
  animationFrame = requestAnimationFrame(loop);
  updateHud();
  return () => {
    cancelAnimationFrame(animationFrame);
    canvas.removeEventListener('pointermove', pointerMove);
    canvas.removeEventListener('pointerleave', pointerLeave);
    canvas.removeEventListener('pointerdown', pointerDown);
    hud.remove();
    controls.remove();
  };
}

function haystackTycoon3dGame() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 500;
  canvas.className = 'haystack-tycoon-canvas';
  canvas.setAttribute('aria-label', 'First-person haystack game. Use WASD to move, arrows or drag to look, E to collect one hay, and E at the sell shop to sell your bag.');
  stage.appendChild(canvas);
  const gl = canvas.getContext('webgl', {antialias: true});
  const hud = document.createElement('div');
  hud.className = 'hay-hud';
  const stats = document.createElement('span');
  stats.className = 'hay-stats';
  const status = document.createElement('span');
  status.className = 'hay-status';
  hud.append(stats, status);
  stage.appendChild(hud);
  if (!gl) {
    hud.textContent = '3D GRAPHICS UNAVAILABLE · THIS BROWSER COULD NOT START WEBGL';
    return () => hud.remove();
  }
  const crosshair = document.createElement('div');
  crosshair.className = 'hay-crosshair';
  stage.appendChild(crosshair);
  const shop = document.createElement('div');
  shop.className = 'hay-shop';
  shop.setAttribute('aria-label', 'Haystack actions and shop upgrades');
  const harvestButton = document.createElement('button');
  harvestButton.type = 'button';
  harvestButton.className = 'hay-harvest-button';
  const sellButton = document.createElement('button');
  sellButton.type = 'button';
  sellButton.className = 'hay-sell-button';
  const forkButton = document.createElement('button');
  forkButton.type = 'button';
  const rakeButton = document.createElement('button');
  rakeButton.type = 'button';
  shop.append(harvestButton, sellButton, forkButton, rakeButton);
  stage.appendChild(shop);
  const mobileControls = document.createElement('div');
  mobileControls.className = 'hay-mobile-controls';
  mobileControls.setAttribute('role', 'group');
  mobileControls.setAttribute('aria-label', 'Touch movement controls');
  [
    {key: 'KeyW', label: 'Move forward', symbol: '▲', row: '1', column: '2'},
    {key: 'KeyA', label: 'Move left', symbol: '◀', row: '2', column: '1'},
    {key: 'KeyS', label: 'Move backward', symbol: '▼', row: '2', column: '2'},
    {key: 'KeyD', label: 'Move right', symbol: '▶', row: '2', column: '3'}
  ].forEach(control => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hay-mobile-control';
    button.dataset.key = control.key;
    button.setAttribute('aria-label', control.label);
    button.textContent = control.symbol;
    button.style.gridRow = control.row;
    button.style.gridColumn = control.column;
    mobileControls.appendChild(button);
  });
  stage.appendChild(mobileControls);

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
      float light = 0.42 + 0.58 * max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.9, 0.7))), 0.0);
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
      throw new Error(`Haystack Tycoon shader error: ${error}`);
    }
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Haystack Tycoon WebGL link error: ${gl.getProgramInfoLog(program)}`);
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
  const vertices = [];
  faces.forEach(([normal, corners]) => {
    [0, 1, 2, 0, 2, 3].forEach(index => vertices.push(...corners[index], ...normal));
  });
  const cubeBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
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

  const hayBales = [];
  const hayColors = ['#d99d3e', '#e3ad4c', '#ce8d35', '#e7b554', '#d59a3d'];
  function addHayLayer(xs, zs, y, layer) {
    xs.forEach((x, xIndex) => {
      zs.forEach((z, zIndex) => {
        hayBales.push({
          x, y, z, layer,
          color: hayColors[(xIndex + zIndex * 2 + layer) % hayColors.length]
        });
      });
    });
  }
  addHayLayer([-2, 2], [0], 7.5, 2);
  addHayLayer([-4, 0, 4], [-2, 2], 4.5, 1);
  addHayLayer([-6, -2, 2, 6], [-4, 0, 4], 1.5, 0);

  const keys = new Set();
  const player = {x: 0, z: 13, yaw: 0, pitch: 0};
  function readSave(key) {
    const value = Number.parseInt(localStorage.getItem(key) || '0', 10);
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  }
  const hayPerBale = 10;
  const stackCapacity = hayBales.length * hayPerBale;
  const maxUpgradeLevel = 10;
  const hasV2Save = localStorage.getItem('haystackTycoonV2Cash') !== null;
  let cash = readSave(hasV2Save ? 'haystackTycoonV2Cash' : 'haystackTycoonCash');
  let totalSold = readSave(hasV2Save ? 'haystackTycoonV2Sold' : 'haystackTycoonHay');
  let bagCount = readSave('haystackTycoonV2Bag');
  let bagLevel = Math.min(maxUpgradeLevel, readSave('haystackTycoonV2BagLevel'));
  let rakeLevel = Math.min(maxUpgradeLevel, readSave('haystackTycoonV2RakeLevel'));
  let hayOnStack = readSave('haystackTycoonV2StackProgress') % stackCapacity;
  let statusMessage = 'Collect hay one piece at a time, then sell it at the shop.';
  let statusUntil = 5;
  let elapsed = 0;
  let frame = 0;
  let lastTime = 0;
  let pointerId = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.55, 0.81, 0.92, 1);
  gl.uniformMatrix4fv(projectionLocation, false, perspective(Math.PI / 3.4, canvas.width / canvas.height, 0.1, 90));

  function bagCapacity() {
    return 10 + bagLevel * 10;
  }
  function salePrice() {
    return 1 + rakeLevel;
  }
  function forkCost() {
    return 25 + bagLevel * 35;
  }
  function rakeCost() {
    return 40 + rakeLevel * 45;
  }
  function saveProgress() {
    localStorage.setItem('haystackTycoonV2Cash', String(cash));
    localStorage.setItem('haystackTycoonV2Sold', String(totalSold));
    localStorage.setItem('haystackTycoonV2Bag', String(bagCount));
    localStorage.setItem('haystackTycoonV2BagLevel', String(bagLevel));
    localStorage.setItem('haystackTycoonV2RakeLevel', String(rakeLevel));
    localStorage.setItem('haystackTycoonV2StackProgress', String(hayOnStack));
  }
  function showStatus(message) {
    statusMessage = message;
    statusUntil = elapsed + 3;
  }
  function updateShop() {
    const atStack = nearStack();
    const atShop = nearShop();
    const harvestLabel = `COLLECT 1 HAY · E  (${bagCount}/${bagCapacity()})`;
    const sellLabel = atShop
      ? `SELL ${bagCount} HAY · E  ($${bagCount * salePrice()})`
      : `SELL AT SHOP · ${bagCount} HAY`;
    const forkLabel = bagLevel >= maxUpgradeLevel
      ? 'BIGGER BAG · MAX LEVEL'
      : `BIGGER BAG · +10 CAPACITY · $${forkCost()}`;
    const rakeLabel = rakeLevel >= maxUpgradeLevel
      ? 'GOLDEN RAKE · MAX LEVEL'
      : `GOLDEN RAKE · +$1 / HAY · $${rakeCost()}`;
    if (harvestButton.textContent !== harvestLabel) harvestButton.textContent = harvestLabel;
    if (sellButton.textContent !== sellLabel) sellButton.textContent = sellLabel;
    if (forkButton.textContent !== forkLabel) forkButton.textContent = forkLabel;
    if (rakeButton.textContent !== rakeLabel) rakeButton.textContent = rakeLabel;
    const harvestDisabled = !atStack || bagCount >= bagCapacity();
    const sellDisabled = !atShop || bagCount === 0;
    const forkDisabled = !atShop || bagLevel >= maxUpgradeLevel || cash < forkCost();
    const rakeDisabled = !atShop || rakeLevel >= maxUpgradeLevel || cash < rakeCost();
    if (harvestButton.disabled !== harvestDisabled) harvestButton.disabled = harvestDisabled;
    if (sellButton.disabled !== sellDisabled) sellButton.disabled = sellDisabled;
    if (forkButton.disabled !== forkDisabled) forkButton.disabled = forkDisabled;
    if (rakeButton.disabled !== rakeDisabled) rakeButton.disabled = rakeDisabled;
  }
  function updateHud() {
    const statsText = `CASH $${cash} · BAG ${bagCount}/${bagCapacity()} · SOLD ${totalSold}\nSELL PRICE $${salePrice()} / HAY · BAG UPGRADE ${bagLevel}/${maxUpgradeLevel} · RAKE ${rakeLevel}/${maxUpgradeLevel}`;
    const statusText = elapsed < statusUntil
      ? statusMessage
      : nearShop()
        ? 'SELL SHOP · E SELL YOUR BAG · BUY UPGRADES HERE'
        : nearStack()
          ? bagCount >= bagCapacity() ? 'BAG FULL · VISIT THE SELL SHOP' : 'HAYSTACK · E COLLECTS ONE HAY'
          : 'WASD MOVE · ARROWS / DRAG LOOK · COLLECT AT HAYSTACK · SELL AT SHOP';
    if (stats.textContent !== statsText) stats.textContent = statsText;
    if (status.textContent !== statusText) status.textContent = statusText;
    updateShop();
  }
  function stackDistance() {
    const nearestX = Math.max(-8, Math.min(8, player.x));
    const nearestZ = Math.max(-6, Math.min(6, player.z));
    return {x: nearestX - player.x, z: nearestZ - player.z};
  }
  function isFacing(target) {
    const distance = Math.hypot(target.x, target.z);
    if (!distance) return true;
    const facingX = Math.sin(player.yaw);
    const facingZ = -Math.cos(player.yaw);
    return (facingX * target.x + facingZ * target.z) / distance >= 0.2;
  }
  function nearStack() {
    const toStack = stackDistance();
    const distance = Math.hypot(toStack.x, toStack.z);
    return distance <= 8.5 && isFacing(toStack);
  }
  function shopDistance() {
    const nearestX = Math.max(11, Math.min(17, player.x));
    const nearestZ = Math.max(6, Math.min(10, player.z));
    return {x: nearestX - player.x, z: nearestZ - player.z};
  }
  function nearShop() {
    const toShop = shopDistance();
    return Math.hypot(toShop.x, toShop.z) <= 5.5 && isFacing(toShop);
  }
  function collectHay() {
    if (!nearStack()) {
      showStatus('Move close to the haystack and face it to collect hay.');
      return;
    }
    if (bagCount >= bagCapacity()) {
      showStatus('Your bag is full. Sell your hay at the shop.');
      return;
    }
    bagCount++;
    hayOnStack++;
    if (hayOnStack >= stackCapacity) {
      hayOnStack %= stackCapacity;
      showStatus('Collected 1 hay. The haystack has been restocked!');
    } else {
      showStatus(`Collected 1 hay · bag ${bagCount}/${bagCapacity()}.`);
    }
    saveProgress();
    updateHud();
  }
  function sellHay() {
    if (!nearShop()) {
      showStatus('Go to the SELL SHOP counter to sell your bag.');
      return;
    }
    if (bagCount === 0) {
      showStatus('Your bag is empty. Collect hay from the haystack first.');
      return;
    }
    const amount = bagCount;
    const earnings = amount * salePrice();
    cash += earnings;
    totalSold += amount;
    bagCount = 0;
    saveProgress();
    showStatus(`Sold ${amount} hay for $${earnings}!`);
    updateHud();
  }
  function buyUpgrade(type) {
    if (!nearShop()) {
      showStatus('Visit the SELL SHOP to buy upgrades.');
      return;
    }
    const cost = type === 'fork' ? forkCost() : rakeCost();
    const level = type === 'fork' ? bagLevel : rakeLevel;
    if (level >= maxUpgradeLevel || cash < cost) return;
    cash -= cost;
    if (type === 'fork') bagLevel++;
    else rakeLevel++;
    saveProgress();
    showStatus(type === 'fork' ? `Bag upgraded: ${bagCapacity()} hay capacity!` : `Golden rake upgraded: $${salePrice()} per hay!`);
    updateHud();
  }
  function keyDown(event) {
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
      keys.add(event.code);
      return;
    }
    if (event.code === 'KeyE' && !event.repeat) {
      event.preventDefault();
      if (nearShop()) sellHay();
      else collectHay();
    }
  }
  function keyUp(event) {
    keys.delete(event.code);
  }
  function clearKeys() {
    keys.clear();
  }
  function mobileControlDown(event) {
    const button = event.target.closest('.hay-mobile-control');
    if (!button) return;
    event.preventDefault();
    keys.add(button.dataset.key);
    button.setPointerCapture(event.pointerId);
  }
  function mobileControlUp(event) {
    const button = event.target.closest('.hay-mobile-control');
    if (!button) return;
    keys.delete(button.dataset.key);
  }
  function pointerDown(event) {
    pointerId = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    canvas.setPointerCapture(pointerId);
  }
  function pointerMove(event) {
    if (event.pointerId !== pointerId) return;
    player.yaw += (event.clientX - lastPointerX) * 0.005;
    player.pitch = Math.max(-0.45, Math.min(0.45, player.pitch - (event.clientY - lastPointerY) * 0.004));
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
  }
  function pointerUp(event) {
    if (event.pointerId === pointerId) pointerId = null;
  }
  function collidesAt(x, z) {
    const stackCollision = Math.abs(x) < 8.55 && Math.abs(z) < 6.55;
    const shopCollision = Math.abs(x - 14) < 3.25 && Math.abs(z - 8) < 2.25;
    return stackCollision || shopCollision;
  }
  function updateMovement(dt) {
    const turn = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    const look = Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'));
    player.yaw += turn * 1.7 * dt;
    player.pitch = Math.max(-0.45, Math.min(0.45, player.pitch + look * 1.1 * dt));

    const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS'));
    const side = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
    const amount = Math.hypot(forward, side);
    if (!amount) return;
    const distance = 6 * dt / amount;
    const dx = (forward * Math.sin(player.yaw) + side * Math.cos(player.yaw)) * distance;
    const dz = (-forward * Math.cos(player.yaw) + side * Math.sin(player.yaw)) * distance;
    const nextX = Math.max(-28, Math.min(28, player.x + dx));
    const nextZ = Math.max(-24, Math.min(22, player.z + dz));
    if (!collidesAt(nextX, player.z)) player.x = nextX;
    if (!collidesAt(player.x, nextZ)) player.z = nextZ;
  }
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const eye = [player.x, 1.65, player.z];
    const viewDistance = 12;
    const cosPitch = Math.cos(player.pitch);
    const target = [
      eye[0] + Math.sin(player.yaw) * cosPitch * viewDistance,
      eye[1] + Math.sin(player.pitch) * viewDistance,
      eye[2] - Math.cos(player.yaw) * cosPitch * viewDistance
    ];
    gl.uniformMatrix4fv(viewLocation, false, lookAt(eye, target));
    box(0, -0.25, 0, 80, 0.5, 80, '#799b4e');
    box(0, 0.015, 8, 2, 0.03, 4, '#b49a68');
    box(7, 0.015, 10, 14, 0.03, 2, '#b49a68');
    box(14, 0.12, 8, 6, 0.24, 4, '#78532e');
    box(14, 1.35, 6.15, 5.8, 2.25, 0.3, '#98552e');
    box(11.2, 1.4, 8, 0.35, 2.5, 3.7, '#835127');
    box(16.8, 1.4, 8, 0.35, 2.5, 3.7, '#835127');
    box(14, 2.8, 8, 6.6, 0.35, 4.8, '#b74731');
    box(14, 0.65, 9.75, 4.8, 1.1, 0.45, '#80542d');
    box(14, 2, 9.72, 4.5, 1, 0.25, '#f1c56a');
    const removed = Math.min(hayBales.length - 1, Math.floor(hayOnStack / hayPerBale));
    for (let index = removed; index < hayBales.length; index++) {
      const bale = hayBales[index];
      box(bale.x, bale.y, bale.z, 3.98, 2.95, 3.98, bale.color);
      box(bale.x - 1.08, bale.y, bale.z + 2.01, 0.07, 2.7, 0.05, '#936024');
      box(bale.x + 1.08, bale.y, bale.z + 2.01, 0.07, 2.7, 0.05, '#936024');
    }
  }
  function loop(now) {
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.04);
    lastTime = now;
    elapsed += dt;
    updateMovement(dt);
    draw();
    updateHud();
    frame = requestAnimationFrame(loop);
  }

  harvestButton.addEventListener('click', collectHay);
  sellButton.addEventListener('click', sellHay);
  forkButton.addEventListener('click', () => buyUpgrade('fork'));
  rakeButton.addEventListener('click', () => buyUpgrade('rake'));
  mobileControls.addEventListener('pointerdown', mobileControlDown);
  mobileControls.addEventListener('pointerup', mobileControlUp);
  mobileControls.addEventListener('pointercancel', mobileControlUp);
  mobileControls.addEventListener('lostpointercapture', mobileControlUp);
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', clearKeys);
  updateHud();
  frame = requestAnimationFrame(loop);
  return () => {
    keys.clear();
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    window.removeEventListener('blur', clearKeys);
    mobileControls.removeEventListener('pointerdown', mobileControlDown);
    mobileControls.removeEventListener('pointerup', mobileControlUp);
    mobileControls.removeEventListener('pointercancel', mobileControlUp);
    mobileControls.removeEventListener('lostpointercapture', mobileControlUp);
    crosshair.remove();
    shop.remove();
    mobileControls.remove();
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
  const width = 256, depth = 256, maxHeight = 10;
  const renderRadius = 24, renderRadiusSquared = renderRadius * renderRadius;
  const blockNames = [
    'Grass', 'Dirt', 'Stone', 'Sand', 'Wood', 'Brick', 'Snow', 'Gold',
    'Clay', 'Glass', 'Copper', 'Moss', 'Ice', 'Obsidian', 'Crystal', 'Amber'
  ];
  const palette = [
    {top: '#9bdf68', x: '#568d43', z: '#70bd53'},
    {top: '#b98352', x: '#75482f', z: '#95613b'},
    {top: '#c2cbd0', x: '#77828a', z: '#98a3aa'},
    {top: '#f1d27b', x: '#b18b3b', z: '#d2ad54'},
    {top: '#c98955', x: '#7f4b2b', z: '#a66b3c'},
    {top: '#d87868', x: '#843d36', z: '#b45249'},
    {top: '#f4fbff', x: '#a8c6d3', z: '#d7e8ee'},
    {top: '#ffdf76', x: '#a97517', z: '#d6a52c'},
    {top: '#dfaa91', x: '#966956', z: '#b9846d'},
    {top: '#b8eff4', x: '#5797a5', z: '#83c9d4'},
    {top: '#e49b62', x: '#945a35', z: '#bc7849'},
    {top: '#8ac47a', x: '#466d43', z: '#659b59'},
    {top: '#bdeeff', x: '#638da7', z: '#8ebbd2'},
    {top: '#665d78', x: '#322d42', z: '#494359'},
    {top: '#c792ff', x: '#694d9d', z: '#9472c8'},
    {top: '#ffc86b', x: '#aa6831', z: '#d59045'}
  ];
  const world = Array.from({length: depth}, () =>
    Array.from({length: width}, () => Array(maxHeight).fill(null)));
  const keys = new Set();
  let selectedBlock = 0, frame, lastTime = 0;
  let placed = 0, removed = 0, cameraYaw = 0, cameraPitch = -0.12;
  const player = {x: Math.floor(width / 2) + 0.5, z: Math.floor(depth / 2) + 0.5, jump: 0, jumpVelocity: 0};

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
  const blockPicker = document.createElement('div');
  blockPicker.className = 'block-picker';
  const blockMenuToggle = document.createElement('button');
  blockMenuToggle.type = 'button';
  blockMenuToggle.className = 'block-menu-toggle';
  blockMenuToggle.textContent = 'BLOCKS ▾';
  blockMenuToggle.setAttribute('aria-expanded', 'false');
  blockMenuToggle.setAttribute('aria-controls', 'tinyBlockMenu');
  blockMenuToggle.title = 'Open block menu (B)';
  const selectedBlockLabel = document.createElement('span');
  selectedBlockLabel.className = 'selected-block-label';
  selectedBlockLabel.textContent = `SELECTED: ${blockNames[selectedBlock]}`;
  const blockMenu = document.createElement('div');
  blockMenu.id = 'tinyBlockMenu';
  blockMenu.className = 'tiny-block-menu';
  blockMenu.hidden = true;
  blockMenu.setAttribute('role', 'group');
  blockMenu.setAttribute('aria-label', 'Block types');
  const blockMenuHint = document.createElement('span');
  blockMenuHint.className = 'block-menu-hint';
  blockMenuHint.textContent = 'Click a block · keys 1–8 quick-select';
  blockMenu.appendChild(blockMenuHint);
  const blockButtons = blockNames.map((name, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${index + 1} ${name}`;
    button.className = index === selectedBlock ? 'selected' : '';
    button.setAttribute('aria-pressed', String(index === selectedBlock));
    button.addEventListener('click', () => {
      selectBlock(index);
      setBlockMenuOpen(false);
      blockMenuToggle.focus();
    });
    blockMenu.appendChild(button);
    return button;
  });
  blockPicker.append(blockMenuToggle, selectedBlockLabel, blockMenu);
  toolbar.append(blockPicker, status);
  stage.appendChild(toolbar);

  const friendCodeKey = 'tinyBlocksFriendCode';
  const friendListKey = 'tinyBlocksFriendList';
  const codeAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function createFriendCode() {
    const bytes = new Uint8Array(8);
    window.crypto.getRandomValues(bytes);
    return `TB-${Array.from(bytes, value => codeAlphabet[value % codeAlphabet.length]).join('')}`;
  }
  let ownFriendCode = localStorage.getItem(friendCodeKey);
  if (!ownFriendCode) {
    ownFriendCode = createFriendCode();
    localStorage.setItem(friendCodeKey, ownFriendCode);
  }
  const friendCodes = (localStorage.getItem(friendListKey) || '')
    .split(',')
    .filter(code => /^TB-[A-Z0-9]{8}$/.test(code));
  const friendPanel = document.createElement('section');
  friendPanel.className = 'tiny-friends-panel';
  friendPanel.hidden = true;
  friendPanel.setAttribute('role', 'dialog');
  friendPanel.setAttribute('aria-modal', 'true');
  friendPanel.setAttribute('aria-labelledby', 'tinyFriendsTitle');
  const friendsTitle = document.createElement('h3');
  friendsTitle.id = 'tinyFriendsTitle';
  friendsTitle.textContent = 'TINY BLOCKS FRIENDS';
  const friendsHeader = document.createElement('div');
  friendsHeader.className = 'tiny-friends-header';
  const ownCodeLabel = document.createElement('label');
  ownCodeLabel.className = 'tiny-friends-label';
  ownCodeLabel.textContent = 'YOUR FRIEND CODE';
  const ownCode = document.createElement('strong');
  ownCode.className = 'tiny-friends-code';
  ownCode.textContent = ownFriendCode;
  const friendInput = document.createElement('input');
  friendInput.type = 'text';
  friendInput.maxLength = 11;
  friendInput.autocomplete = 'off';
  friendInput.spellcheck = false;
  friendInput.placeholder = 'TB-ABCDEFGH';
  friendInput.setAttribute('aria-label', "Friend's code");
  const addFriendButton = document.createElement('button');
  addFriendButton.type = 'button';
  addFriendButton.textContent = 'SAVE CODE';
  const closeFriendsButton = document.createElement('button');
  closeFriendsButton.type = 'button';
  closeFriendsButton.className = 'tiny-friends-close';
  closeFriendsButton.textContent = 'CLOSE';
  const friendStatus = document.createElement('p');
  friendStatus.className = 'tiny-friends-status';
  friendStatus.setAttribute('aria-live', 'polite');
  const friendList = document.createElement('ul');
  friendList.className = 'tiny-friends-list';
  const savedFriends = document.createElement('details');
  savedFriends.className = 'tiny-friends-saved';
  const savedFriendsSummary = document.createElement('summary');
  savedFriends.append(savedFriendsSummary, friendList);
  const friendNote = document.createElement('p');
  friendNote.className = 'tiny-friends-note';
  friendNote.textContent = 'Saved locally only; no online connection yet.';
  function renderFriendCodes() {
    friendList.replaceChildren();
    friendCodes.forEach(code => {
      const item = document.createElement('li');
      item.textContent = code;
      friendList.appendChild(item);
    });
    savedFriendsSummary.textContent = `SAVED CODES (${friendCodes.length})`;
    savedFriends.hidden = friendCodes.length === 0;
  }
  function saveFriendCode() {
    const code = friendInput.value.trim().toUpperCase();
    if (!/^TB-[A-Z0-9]{8}$/.test(code)) {
      friendStatus.textContent = 'Enter a code in the format TB-ABCDEFGH.';
      return;
    }
    if (code === ownFriendCode) {
      friendStatus.textContent = "That's your own code.";
      return;
    }
    if (friendCodes.includes(code)) {
      friendStatus.textContent = 'That code is already saved.';
      return;
    }
    friendCodes.push(code);
    localStorage.setItem(friendListKey, friendCodes.join(','));
    friendInput.value = '';
    friendStatus.textContent = 'Code saved on this device.';
    renderFriendCodes();
  }
  ownCodeLabel.appendChild(ownCode);
  friendsHeader.append(friendsTitle, closeFriendsButton);
  friendPanel.append(friendsHeader, ownCodeLabel, friendInput, addFriendButton, friendStatus, friendNote, savedFriends);
  stage.appendChild(friendPanel);
  addFriendButton.addEventListener('click', saveFriendCode);
  friendInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveFriendCode();
  });
  closeFriendsButton.addEventListener('click', () => { friendPanel.hidden = true; });
  renderFriendCodes();

  function setBlockMenuOpen(open) {
    blockMenu.hidden = !open;
    blockMenuToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      friendPanel.hidden = true;
      if (document.pointerLockElement) document.exitPointerLock();
    }
  }
  blockMenuToggle.addEventListener('click', () => setBlockMenuOpen(blockMenu.hidden));

  function updateStatus() {
    status.textContent = `MAP ${width}x${depth} · Built ${placed} · Broken ${removed} · B BLOCKS · 9 FRIENDS`;
  }
  function selectBlock(index) {
    selectedBlock = index;
    selectedBlockLabel.textContent = `SELECTED: ${blockNames[index]}`;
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
    const minX = Math.max(0, Math.floor(player.x - renderRadius));
    const maxX = Math.min(width - 1, Math.ceil(player.x + renderRadius));
    const minZ = Math.max(0, Math.floor(player.z - renderRadius));
    const maxZ = Math.min(depth - 1, Math.ceil(player.z + renderRadius));
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x + 0.5 - player.x, dz = z + 0.5 - player.z;
        const distance = dx * dx + dz * dz;
        if (distance > renderRadiusSquared) continue;
        for (let y = 0; y < maxHeight; y++) {
          const type = getBlock(x, y, z);
          if (type !== null) blocks.push({x, y, z, type, distance});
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
    if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (e.code === 'KeyB') {
      e.preventDefault();
      if (!e.repeat) setBlockMenuOpen(blockMenu.hidden);
      return;
    }
    if (e.code === 'Digit9' || e.code === 'Numpad9') {
      e.preventDefault();
      if (e.repeat) return;
      setBlockMenuOpen(false);
      friendPanel.hidden = !friendPanel.hidden;
      if (!friendPanel.hidden) {
        if (document.pointerLockElement) document.exitPointerLock();
        friendInput.focus();
      }
      return;
    }
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'].includes(e.code)) e.preventDefault();
    const digit = Number(e.code.startsWith('Digit') ? e.code.slice(5) :
      e.code.startsWith('Numpad') ? e.code.slice(6) : 0);
    if (digit >= 1 && digit <= 8) {
      selectBlock(digit - 1);
      setBlockMenuOpen(false);
    }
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
    friendPanel.remove();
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

function footballGame() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 500;
  canvas.className = 'football-canvas';
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const hud = document.createElement('div');
  hud.className = 'football-hud';
  stage.appendChild(hud);

  const keys = new Set();
  const player = {x: 220, y: 250, r: 15, speed: 220, color: '#b7ff32', phase: 0, kick: 0, tackleTimer: 0};
  const playerKeeper = {x: 52, y: 250, homeY: 250, r: 19, speed: 250, color: '#ffd166', phase: 12, keeper: true};
  const defenders = [
    {x: 475, y: 190, homeX: 475, homeY: 190, r: 15, speed: 95, color: '#ff7043', phase: 1},
    {x: 510, y: 310, homeX: 510, homeY: 310, r: 15, speed: 88, color: '#ff7043', phase: 3}
  ];
  const rivalKeeper = {x: 748, y: 225, homeY: 225, r: 19, speed: 8, color: '#47c7ef', phase: 13, keeper: true};
  const teammate = {x: 145, y: 250, homeX: 145, homeY: 250, r: 15, speed: 145, color: '#b7ff32', phase: 4};
  const ball = {x: player.x + 22, y: player.y, z: 0, r: 8, vx: 0, vy: 0, vz: 0, loose: false, shot: false};
  const rivalKeeperBlockRange = 8;
  let facing = {x: 1, y: 0};
  let cameraX = player.x;
  let score = 0;
  let rivalScore = 0;
  let timeLeft = 60;
  let animationTime = 0;
  let ended = false;
  let frame = 0;
  let lastTime = 0;
  let lastShot = 0;
  let lastTackle = 0;
  let possession = 'player';
  let possessionGrace = 1.1;
  let rivalCarrier = -1;
  let replayButton;

  function resetBall() {
    player.x = 220;
    player.y = 250;
    player.kick = 0;
    player.tackleTimer = 0;
    player.running = false;
    facing = {x: 1, y: 0};
    ball.x = player.x + 22;
    ball.y = player.y;
    ball.z = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    ball.loose = false;
    ball.shot = false;
    possession = 'player';
    possessionGrace = 1.1;
    rivalCarrier = -1;
    defenders.forEach(defender => {
      defender.x = defender.homeX;
      defender.y = defender.homeY;
    });
    teammate.x = teammate.homeX;
    teammate.y = teammate.homeY;
    teammate.running = false;
    playerKeeper.y = playerKeeper.homeY;
    playerKeeper.running = false;
    rivalKeeper.y = rivalKeeper.homeY;
    rivalKeeper.running = false;
    defenders.forEach(defender => { defender.running = false; });
  }

  function restart() {
    score = 0;
    rivalScore = 0;
    timeLeft = 60;
    ended = false;
    lastTime = 0;
    cameraX = player.x;
    replayButton.remove();
    replayButton = null;
    resetBall();
  }

  function keyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      e.preventDefault();
      keys.add(e.code);
    }
    if (e.code !== 'Space' || e.repeat || ended) return;
    const now = performance.now();
    if (possession === 'player' && now - lastShot > 250) {
      lastShot = now;
      player.kick = 1;
      ball.x = player.x + facing.x * 23;
      ball.y = player.y + facing.y * 23;
      ball.z = 0;
      ball.vx = facing.x * 510;
      ball.vy = facing.y * 510;
      ball.vz = 220;
      ball.loose = true;
      ball.shot = true;
      possession = null;
    } else if (possession === 'rival' && now - lastTackle > 250) {
      lastTackle = now;
      player.kick = 0.7;
      player.tackleTimer = 0.8;
    } else if (possession === null && now - lastTackle > 250) {
      lastTackle = now;
      player.kick = 0.7;
      player.tackleTimer = 0.8;
    }
  }
  function keyUp(e) { keys.delete(e.code); }
  function clearInputs() { keys.clear(); }

  function takeBallForPlayer() {
    possession = 'player';
    possessionGrace = 1.1;
    rivalCarrier = -1;
    player.tackleTimer = 0;
    ball.loose = false;
    ball.z = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    ball.shot = false;
  }

  function moveToward(entity, targetX, targetY, speed, dt) {
    const dx = targetX - entity.x, dy = targetY - entity.y;
    const distance = Math.hypot(dx, dy);
    entity.running = distance > 1;
    if (distance > 1) {
      entity.x += dx / distance * Math.min(distance, speed * dt);
      entity.y += dy / distance * Math.min(distance, speed * dt);
    }
  }

  function nearestRivalIndices(x, y, count, excludeIndex = -1) {
    return defenders
      .map((defender, index) => ({index, distance: Math.hypot(defender.x - x, defender.y - y)}))
      .filter(item => item.index !== excludeIndex)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, count)
      .map(item => item.index);
  }

  function returnToFormation(defender, shiftX, shiftY, dt) {
    const targetX = Math.max(60, Math.min(700, defender.homeX + shiftX));
    const targetY = Math.max(65, Math.min(435, defender.homeY + shiftY));
    moveToward(defender, targetX, targetY, defender.speed * 0.7, dt);
  }

  function loop(now) {
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.04);
    lastTime = now;
    animationTime += dt;
    player.kick = Math.max(0, player.kick - dt * 3);
    possessionGrace = Math.max(0, possessionGrace - dt);
    if (!ended) {
      timeLeft = Math.max(0, timeLeft - dt);
      const moveRight = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      const moveForward = (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0);
      const cameraForward = cameraMovementBasis();
      let dx = moveRight * cameraForward.right.x + moveForward * cameraForward.forward.x;
      let dy = moveRight * cameraForward.right.y + moveForward * cameraForward.forward.y;
      const length = Math.hypot(dx, dy);
      player.running = length > 0;
      if (length) {
        dx /= length; dy /= length;
        facing = {x: dx, y: dy};
        player.x = Math.max(55, Math.min(690, player.x + dx * player.speed * dt));
        player.y = Math.max(55, Math.min(445, player.y + dy * player.speed * dt));
      }
      moveToward(playerKeeper, playerKeeper.x, Math.max(205, Math.min(295, ball.y)), playerKeeper.speed, dt);
      const keeperTargetY = ball.loose && ball.vx > 0
        ? Math.max(220, Math.min(280, ball.y))
        : rivalKeeper.homeY;
      moveToward(rivalKeeper, rivalKeeper.x, keeperTargetY, rivalKeeper.speed, dt);
      if (player.tackleTimer > 0) {
        const target = possession === 'rival' ? defenders[rivalCarrier] : possession === null ? ball : null;
        if (target) {
          const targetX = target.x - player.x, targetY = target.y - player.y;
          const distance = Math.hypot(targetX, targetY);
          if (distance > 1) {
            facing = {x: targetX / distance, y: targetY / distance};
            player.x = Math.max(55, Math.min(690, player.x + facing.x * 360 * dt));
            player.y = Math.max(55, Math.min(445, player.y + facing.y * 360 * dt));
            player.running = true;
          }
          const tackleRange = possession === 'rival' ? 38 : 32;
          if (distance < tackleRange && (possession === 'rival' || ball.z < 35)) takeBallForPlayer();
        }
        player.tackleTimer = Math.max(0, player.tackleTimer - dt);
      }
      if (possession === 'player') {
        ball.x = player.x + facing.x * 22;
        ball.y = player.y + facing.y * 22;
      } else if (possession === 'rival') {
        const carrier = defenders[rivalCarrier];
        moveToward(carrier, 55, 250, carrier.speed * 1.08, dt);
        ball.x = carrier.x - 22;
        ball.y = carrier.y;
        ball.z = 0;
        if (carrier.x < playerKeeper.x + playerKeeper.r + carrier.r + 5 &&
            Math.abs(carrier.y - playerKeeper.y) < playerKeeper.r + carrier.r + 5) {
          possession = null;
          rivalCarrier = -1;
          ball.loose = true;
          ball.x = playerKeeper.x + 85;
          ball.y = carrier.y;
          ball.vx = 185;
          ball.vy = (carrier.y - playerKeeper.y) * 2;
          ball.vz = 0;
        }
        if (ball.x < 45 && ball.y > 190 && ball.y < 310) {
          rivalScore++;
          resetBall();
        }
      } else if (ball.loose) {
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.z += ball.vz * dt;
        ball.vz -= 390 * dt;
        if (ball.z < 0) {
          ball.z = 0;
          ball.vz = ball.vz < -55 ? -ball.vz * 0.38 : 0;
        }
        const drag = Math.pow(ball.shot ? 0.998 : 0.985, dt * 60);
        ball.vx *= drag; ball.vy *= drag;
        if (ball.y < 48 || ball.y > 452) ball.vy *= -0.78;
        if (ball.x < 48) ball.vx *= -0.78;
        const blockRange = playerKeeper.r + ball.r + 13;
        if (ball.z < 28 && ball.vx < 0 &&
            ball.x <= playerKeeper.x + blockRange && ball.x >= playerKeeper.x - blockRange &&
            Math.abs(ball.y - playerKeeper.y) < blockRange) {
          ball.x = playerKeeper.x + blockRange;
          ball.vx = Math.max(160, Math.abs(ball.vx) * 0.72);
          ball.vy += (ball.y - playerKeeper.y) * 1.5;
          ball.shot = false;
        } else if (ball.z < 28 && ball.vx > 0 &&
            ball.x >= rivalKeeper.x - rivalKeeperBlockRange && ball.x <= rivalKeeper.x + rivalKeeperBlockRange &&
            Math.abs(ball.y - rivalKeeper.y) < rivalKeeperBlockRange) {
          ball.x = rivalKeeper.x - rivalKeeperBlockRange;
          ball.vx = -Math.max(160, Math.abs(ball.vx) * 0.72);
          ball.vy += (ball.y - rivalKeeper.y) * 1.5;
          ball.shot = false;
        }
        if (ball.x >= 775) {
          if (ball.y > 190 && ball.y < 310 && ball.z < 55) {
            score++;
            resetBall();
          } else {
            ball.x = 775;
            ball.vx = -Math.abs(ball.vx) * 0.8;
          }
        } else if (ball.x > 752 && (ball.y <= 190 || ball.y >= 310)) {
          ball.x = 752;
          ball.vx = -Math.abs(ball.vx) * 0.8;
        } else if (Math.hypot(ball.vx, ball.vy) < 35) {
          ball.loose = false;
          ball.shot = false;
        }
      }
      if (possession === 'player') {
        const pressers = nearestRivalIndices(player.x, player.y, 2);
        const shiftX = Math.max(-80, Math.min(100, (player.x - 220) * 0.3));
        const shiftY = (player.y - 250) * 0.18;
        defenders.forEach((defender, index) => {
          const pressPosition = pressers.indexOf(index);
          if (pressPosition >= 0) {
            const side = pressPosition === 0 ? -1 : 1;
            moveToward(defender, player.x + side * 22, player.y + side * 20, defender.speed * 1.3, dt);
          } else {
            returnToFormation(defender, shiftX, shiftY, dt);
          }
        });
        const challenger = defenders.reduce((nearest, defender) =>
          Math.hypot(defender.x - player.x, defender.y - player.y) < Math.hypot(nearest.x - player.x, nearest.y - player.y) ? defender : nearest
        );
        if (possessionGrace === 0 && Math.hypot(challenger.x - player.x, challenger.y - player.y) < 34) {
          rivalCarrier = defenders.indexOf(challenger);
          possession = 'rival';
          possessionGrace = 0;
          ball.loose = false;
        }
      } else if (possession === 'rival') {
        const carrier = defenders[rivalCarrier];
        const supporters = nearestRivalIndices(carrier.x, carrier.y, 2, rivalCarrier);
        const shiftX = Math.max(-80, Math.min(100, (carrier.x - 220) * 0.3));
        const shiftY = (carrier.y - 250) * 0.18;
        defenders.forEach((support, index) => {
          if (index === rivalCarrier) return;
          const supportPosition = supporters.indexOf(index);
          if (supportPosition >= 0) {
            const side = supportPosition === 0 ? -1 : 1;
            moveToward(support, carrier.x + 70, carrier.y + side * 60, support.speed, dt);
          } else {
            returnToFormation(support, shiftX, shiftY, dt);
          }
        });
      } else {
        if (ball.z < 28 && Math.hypot(player.x - ball.x, player.y - ball.y) < 28) {
          takeBallForPlayer();
        } else {
          const chasers = new Set(nearestRivalIndices(ball.x, ball.y, 2));
          defenders.forEach((defender, index) => {
            if (chasers.has(index)) moveToward(defender, ball.x, ball.y, defender.speed * 1.3, dt);
            else returnToFormation(defender, 0, 0, dt);
          });
          const interceptor = defenders.find(defender =>
            ball.z < 28 && Math.hypot(defender.x - ball.x, defender.y - ball.y) < defender.r + ball.r + 5
          );
          if (interceptor) {
            rivalCarrier = defenders.indexOf(interceptor);
            possession = 'rival';
            possessionGrace = 0;
            ball.loose = false;
            ball.shot = false;
          }
        }
      }
      if (possession === 'player') {
        const supportY = Math.max(70, Math.min(430, player.y + (player.y < 250 ? 80 : -80)));
        moveToward(teammate, Math.min(665, player.x + 95), supportY, teammate.speed, dt);
      } else if (possession === 'rival') {
        const carrier = defenders[rivalCarrier];
        const interceptY = Math.max(65, Math.min(435, carrier.y + (teammate.y < carrier.y ? -18 : 18)));
        moveToward(teammate, carrier.x + 14, interceptY, teammate.speed * 1.25, dt);
      } else {
        moveToward(teammate, ball.x, ball.y, teammate.speed * 1.2, dt);
        if (ball.z < 28 && Math.hypot(teammate.x - ball.x, teammate.y - ball.y) < 30) takeBallForPlayer();
      }
      cameraX += (player.x - cameraX) * Math.min(1, dt * 3.5);
      if (timeLeft <= 0) {
        ended = true;
        keys.clear();
        replayButton = document.createElement('button');
        replayButton.className = 'football-restart';
        replayButton.textContent = 'PLAY AGAIN';
        replayButton.addEventListener('click', restart);
        stage.appendChild(replayButton);
      }
    }
    draw();
    frame = requestAnimationFrame(loop);
  }

  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, '#78b9df');
    sky.addColorStop(0.44, '#c7e4ee');
    sky.addColorStop(0.45, '#314354');
    sky.addColorStop(1, '#17251d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawStands();

    const left = 45, right = 755, near = 45, far = 455;
    for (let x = left, stripe = 0; x < right; x += 71, stripe++) {
      const end = Math.min(right, x + 71);
      fillWorld([
        [x, near, 0], [end, near, 0], [end, far, 0], [x, far, 0]
      ], stripe % 2 ? '#237344' : '#2b8650');
    }

    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(244,255,247,.88)';
    strokeWorld([[left, near, 0], [right, near, 0], [right, far, 0], [left, far, 0], [left, near, 0]]);
    strokeWorld([[400, near, 0], [400, far, 0]]);
    strokeWorld([[655, 150, 0], [755, 150, 0], [755, 350, 0], [655, 350, 0], [655, 150, 0]]);
    strokeWorld([[705, 195, 0], [755, 195, 0], [755, 305, 0], [705, 305, 0], [705, 195, 0]]);
    strokeWorld([[45, 190, 0], [95, 190, 0], [95, 310, 0], [45, 310, 0]]);
    strokeWorld([[45, 150, 0], [145, 150, 0], [145, 350, 0], [45, 350, 0]]);
    const centerCircle = [];
    for (let i = 0; i <= 48; i++) {
      const angle = i / 48 * Math.PI * 2;
      centerCircle.push([400 + Math.cos(angle) * 62, 250 + Math.sin(angle) * 62, 0]);
    }
    strokeWorld(centerCircle);
    drawGoal(755, 190, 310);
    drawGoal(45, 190, 310);

    const entities = [
      ...defenders.map(defender => ({entity: defender, type: 'player'})),
      {entity: playerKeeper, type: 'player'},
      {entity: rivalKeeper, type: 'player'},
      {entity: teammate, type: 'player'},
      {entity: player, type: 'player'},
      {entity: ball, type: 'ball'}
    ];
    entities.sort((a, b) => project(b.entity.x, b.entity.y, 0).depth - project(a.entity.x, a.entity.y, 0).depth);
    entities.forEach(item => {
      if (item.type === 'ball') drawBall();
      else drawPlayer(item.entity);
    });

    const ballStatus = possession === 'player' ? 'BALL: YOU' : possession === 'rival' ? 'BALL: RIVALS' : 'BALL: LOOSE';
    hud.textContent = `YOU ${score} - ${rivalScore} RIVALS   ${Math.ceil(timeLeft)}s   ${ballStatus}   2V2   MOVE: WASD / ARROWS   SPACE: SHOOT / TACKLE   AIM HIGH/LOW TO BEAT KEEPER`;
    if (ended) {
      ctx.fillStyle = 'rgba(17,17,22,.72)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = '900 42px Arial';
      ctx.fillText('FULL TIME', 400, 220);
      ctx.font = '900 26px Arial';
      ctx.fillText(`FINAL ${score} - ${rivalScore}`, 400, 265);
      ctx.textAlign = 'start';
    }
  }

  function project(x, y, z) {
    const camera = {x: cameraX - 340, y: -250, z: 370};
    const target = {x: cameraX + 240, y: 250, z: 0};
    const dx = target.x - camera.x, dy = target.y - camera.y, dz = target.z - camera.z;
    const length = Math.hypot(dx, dy, dz);
    const fx = dx / length, fy = dy / length, fz = dz / length;
    const rightLength = Math.hypot(fx, fy);
    const rx = fy / rightLength, ry = -fx / rightLength;
    const ux = ry * fz, uy = -rx * fz, uz = rx * fy - ry * fx;
    const px = x - camera.x, py = y - camera.y, pz = z - camera.z;
    const depth = px * fx + py * fy + pz * fz;
    if (depth <= 1) return null;
    const focal = 650;
    return {
      x: canvas.width * 0.5 + (px * rx + py * ry) * focal / depth,
      y: canvas.height * 0.52 - (px * ux + py * uy + pz * uz) * focal / depth,
      depth,
      scale: focal / depth
    };
  }

  function cameraMovementBasis() {
    const dx = (cameraX + 240) - (cameraX - 340);
    const dy = 250 - (-250);
    const length = Math.hypot(dx, dy);
    const forward = {x: dx / length, y: dy / length};
    return {
      forward,
      right: {x: forward.y, y: -forward.x}
    };
  }

  function fillWorld(points, color) {
    const projected = points.map(point => project(point[0], point[1], point[2]));
    if (projected.some(point => !point)) return;
    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);
    projected.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function strokeWorld(points) {
    const projected = points.map(point => project(point[0], point[1], point[2]));
    if (projected.some(point => !point)) return;
    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);
    projected.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
    ctx.stroke();
  }

  function drawStands() {
    ctx.fillStyle = '#263646';
    ctx.beginPath();
    ctx.moveTo(0, 115); ctx.lineTo(800, 95); ctx.lineTo(800, 235); ctx.lineTo(0, 250);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a3140';
    ctx.beginPath();
    ctx.moveTo(0, 178); ctx.lineTo(800, 158); ctx.lineTo(800, 174); ctx.lineTo(0, 194);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8d1b3';
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 66; col++) {
        const x = col * 13 + (row % 2) * 5;
        const y = 124 + row * 12 + (x / 800) * 5;
        ctx.fillStyle = ['#d9d2b6', '#e7aa65', '#a8d0d0', '#8e9ca8'][((col * 7 + row * 3) % 4)];
        ctx.fillRect(x, y, 4, 5);
      }
    }
  }

  function drawGoal(x, top, bottom) {
    const backX = x === 755 ? 785 : 15;
    const points = [
      [x, top, 0], [x, bottom, 0], [x, bottom, 58], [x, top, 58]
    ];
    const screen = points.map(point => project(point[0], point[1], point[2]));
    if (screen.some(point => !point)) return;
    ctx.fillStyle = 'rgba(235,246,242,.12)';
    ctx.beginPath();
    ctx.moveTo(screen[0].x, screen[0].y);
    screen.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.52)';
    ctx.lineWidth = 1;
    for (let y = top + 20; y < bottom; y += 20) strokeWorld([[x, y, 0], [backX, y, 0]]);
    for (let y = top + 20; y < bottom; y += 20) strokeWorld([[x, y, 58], [backX, y, 45]]);
    for (let t = 0; t <= 1; t += 0.2) {
      const y = top + (bottom - top) * t;
      strokeWorld([[x, y, 0], [backX, y, 0]]);
    }
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    strokeWorld([[x, top, 0], [x, top, 58], [x, bottom, 58], [x, bottom, 0]]);
    strokeWorld([[x, top, 58], [x, bottom, 58]]);
  }

  function drawPlayer(entity) {
    const foot = project(entity.x, entity.y, 0);
    const waist = project(entity.x, entity.y, 21);
    const shoulders = project(entity.x, entity.y, 38);
    const head = project(entity.x, entity.y, 48);
    if (!foot || !waist || !shoulders || !head) return;
    const s = foot.scale * (entity.keeper ? 1.16 : 1);
    const phase = animationTime * 13 + entity.phase;
    const stride = entity.running ? Math.sin(phase) * 5 * s : Math.sin(animationTime * 2.5 + entity.phase) * 0.7 * s;
    const lift = entity.running ? Math.max(0, Math.sin(phase)) * 2.4 * s : Math.sin(animationTime * 2.5 + entity.phase) * 0.5 * s;
    const kick = (entity.kick || 0) * 8 * s;
    ctx.fillStyle = 'rgba(0,0,0,.32)';
    ctx.beginPath();
    ctx.ellipse(foot.x, foot.y + 2 * s, 12 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#20252a';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(waist.x - 2 * s, waist.y - lift);
    ctx.lineTo(foot.x - 4 * s + stride + kick, foot.y - lift + Math.max(0, -stride));
    ctx.moveTo(waist.x + 2 * s, waist.y - lift);
    ctx.lineTo(foot.x + 4 * s - stride, foot.y - lift + Math.max(0, stride));
    ctx.moveTo(shoulders.x - 7 * s, shoulders.y + 5 * s - lift);
    ctx.lineTo(waist.x - 10 * s - stride * 0.35, waist.y + 3 * s - lift);
    ctx.moveTo(shoulders.x + 7 * s, shoulders.y + 5 * s - lift);
    ctx.lineTo(waist.x + 10 * s + stride * 0.35, waist.y + 3 * s - lift);
    ctx.stroke();
    ctx.fillStyle = entity.color;
    ctx.strokeStyle = '#192321';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(shoulders.x - 8 * s, shoulders.y + 2 * s - lift);
    ctx.lineTo(shoulders.x + 8 * s, shoulders.y + 2 * s - lift);
    ctx.lineTo(waist.x + 6 * s, waist.y - lift);
    ctx.lineTo(waist.x - 6 * s, waist.y - lift);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(head.x, head.y - lift, 5 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#e9b995'; ctx.fill(); ctx.strokeStyle = '#312620'; ctx.lineWidth = 1.5 * s; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fillRect(shoulders.x - 1.5 * s, shoulders.y + 5 * s - lift, 3 * s, 10 * s);
    if (entity.keeper) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(shoulders.x - 10 * s, shoulders.y + 10 * s - lift, 3 * s, 0, Math.PI * 2);
      ctx.arc(shoulders.x + 10 * s, shoulders.y + 10 * s - lift, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBall() {
    const shadow = project(ball.x, ball.y, 0);
    const spot = project(ball.x, ball.y, ball.z);
    if (!shadow || !spot) return;
    ctx.fillStyle = `rgba(0,0,0,${Math.max(.08, .28 - ball.z / 500)})`;
    ctx.beginPath();
    ctx.ellipse(shadow.x, shadow.y + 2 * shadow.scale, 8 * shadow.scale, 3 * shadow.scale, 0, 0, Math.PI * 2);
    ctx.fill();
    const radius = Math.max(3, 7 * spot.scale);
    ctx.beginPath(); ctx.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = '#26312d'; ctx.lineWidth = Math.max(1, spot.scale);
    ctx.stroke();
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.rotate(animationTime * (ball.loose ? 12 : 2));
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5 - Math.PI / 2;
      const x = Math.cos(angle) * radius * 0.36;
      const y = Math.sin(angle) * radius * 0.36;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#343b3a'; ctx.fill();
    ctx.restore();
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', clearInputs);
  draw();
  frame = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    window.removeEventListener('blur', clearInputs);
    document.removeEventListener('visibilitychange', clearInputs);
    hud.remove();
    replayButton?.remove();
  };
}
