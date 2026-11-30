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
  const canvas = makeCanvas(640), ctx = canvas.getContext('2d');
  canvas.height = 420;
  canvas.classList.add('runner-canvas');

  const horizon = 112, farDistance = 70;
  const stageLength = 240;
  const themes = [
    {
      name: 'Chocolate Cavern',
      sky: ['#192338', '#364b60', '#17202c'],
      wall: '#49331f', wallSeam: 'rgba(205, 157, 101, .26)', course: '#72583b',
      keyFront: '#59432d', keyTopA: '#c2a880', keyTopB: '#b69a70',
      keyLine: '#755c3e', courseEdge: '#d3b88a', letter: 'rgba(62, 47, 31, .75)',
      obstacle: ['#edc16e', '#e65f4c', '#873b32'],
      boost: ['#fff3a6', '#f38cbe', '#a8437a']
    },
    {
      name: 'Candy Kingdom',
      sky: ['#492650', '#bd7194', '#583452'],
      wall: '#754362', wallSeam: 'rgba(255, 215, 232, .38)', course: '#a96583',
      keyFront: '#82445d', keyTopA: '#ffd5e3', keyTopB: '#f4b4d2',
      keyLine: '#98546c', courseEdge: '#ffe1ef', letter: 'rgba(89, 43, 66, .8)',
      obstacle: ['#b8f5f0', '#7dd5cf', '#328f96'],
      boost: ['#fff3a6', '#ffac49', '#d06e36'],
      sprinkles: ['#ffec8a', '#a9f3c8', '#f2efff']
    }
  ];
  let lane, jump, jumpVelocity, obstacles, distance, score, running, gameOver;
  let boosts, speedBoosts, nextBoostSpawn, boostFlash;
  let frame, lastTime, prompt, stage;

  function currentTheme() {
    return themes[(stage - 1) % themes.length];
  }

  function reset() {
    lane = 0;
    jump = 0;
    jumpVelocity = 0;
    obstacles = [];
    boosts = [];
    distance = 0;
    score = 0;
    speedBoosts = 0;
    nextBoostSpawn = 0;
    boostFlash = 0;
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

  function keyDown(e) {
    const controls = ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'Space', 'ArrowUp', 'KeyW', 'Enter'];
    if (!controls.includes(e.code)) return;
    e.preventDefault();
    if (!running && !gameOver) {
      if (e.code === 'Space' || e.code === 'Enter') start();
      return;
    }
    if (e.repeat || gameOver) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') lane = Math.max(-1, lane - 1);
    if (e.code === 'ArrowRight' || e.code === 'KeyD') lane = Math.min(1, lane + 1);
    if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && jump === 0) {
      jumpVelocity = 8;
    }
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.032);
    lastTime = now;
    const speed = 22 + Math.min(score * 0.025, 12) + speedBoosts;
    distance += speed * dt;
    score += dt * 10;
    boostFlash = Math.max(0, boostFlash - dt);
    if (distance >= stageLength) {
      completeStage();
      return;
    }

    jumpVelocity -= 20 * dt;
    jump = Math.max(0, jump + jumpVelocity * dt);
    if (jump === 0) jumpVelocity = 0;

    obstacles.forEach(obstacle => { obstacle.distance -= speed * dt; });
    obstacles = obstacles.filter(obstacle => obstacle.distance > -4);
    if (distance < stageLength - farDistance &&
        (!obstacles.length || obstacles[0].distance < 45)) {
      obstacles.push({
        lane: Math.floor(Math.random() * 3) - 1,
        distance: farDistance,
        height: 0.8 + Math.random() * 0.25
      });
    }

    boosts.forEach(boost => { boost.distance -= speed * dt; });
    boosts = boosts.filter(boost => boost.distance > -4);
    if (distance >= nextBoostSpawn && distance < stageLength - farDistance) {
      const safeLanes = [-1, 0, 1].filter(boostLane =>
        !obstacles.some(obstacle => obstacle.lane === boostLane &&
          Math.abs(obstacle.distance - farDistance) < 15)
      );
      const lanes = safeLanes.length ? safeLanes : [-1, 0, 1];
      boosts.push({
        lane: lanes[Math.floor(Math.random() * lanes.length)],
        distance: farDistance
      });
      nextBoostSpawn = distance + 58;
    }

    const collected = boosts.filter(boost =>
      boost.lane === lane && boost.distance <= 2.2 && boost.distance >= -0.5
    ).length;
    if (collected) {
      speedBoosts += collected;
      boostFlash = 1.25;
      boosts = boosts.filter(boost =>
        boost.lane !== lane || boost.distance > 2.2 || boost.distance < -0.5
      );
    }

    const collision = obstacles.some(obstacle =>
      obstacle.lane === lane && obstacle.distance <= 2.2 && obstacle.distance >= -0.5
    );
    if (collision && jump < 0.75) {
      finish();
      return;
    }

    draw();
    frame = requestAnimationFrame(loop);
  }

  function finish() {
    running = false;
    gameOver = true;
    prompt = overlay(`<h2>RUN OVER</h2><p>Stage ${stage} · Distance: ${Math.floor(distance)} m</p><button>RUN AGAIN</button>`);
    prompt.querySelector('button').onclick = reset;
  }

  function completeStage() {
    running = false;
    gameOver = true;
    prompt = overlay(`<h2>STAGE ${stage} CLEAR!</h2><p>You reached the finish. Ready for the next course?</p><button>NEXT STAGE</button>`);
    prompt.querySelector('button').onclick = () => {
      stage++;
      reset();
    };
  }

  function roadHalfWidth(progress) {
    return 42 + progress * 278;
  }

  function project(laneIndex, obstacleDistance) {
    const progress = Math.max(0, Math.min(1, 1 - obstacleDistance / farDistance));
    const t = Math.pow(progress, 1.7);
    const y = horizon + t * (canvas.height - horizon - 38);
    return {
      x: canvas.width / 2 + laneIndex * roadHalfWidth(t) * 0.56,
      y,
      scale: 0.15 + t * 1.15,
      progress
    };
  }

  function drawBox(x, bottom, width, height, depth, colors) {
    const left = x - width / 2, right = x + width / 2;
    const top = bottom - height;
    const inset = depth;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left + inset, top - inset);
    ctx.lineTo(right + inset, top - inset);
    ctx.lineTo(right, top);
    ctx.closePath();
    ctx.fillStyle = colors[0];
    ctx.fill();
    ctx.strokeStyle = '#f3f1eb';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = colors[1];
    ctx.fillRect(left, top, width, height);
    ctx.strokeRect(left, top, width, height);
    ctx.beginPath();
    ctx.moveTo(right, top);
    ctx.lineTo(right + inset, top - inset);
    ctx.lineTo(right + inset, bottom - inset);
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.fillStyle = colors[2];
    ctx.fill();
    ctx.stroke();
  }

  function drawKeyCourse(roadBottom, theme) {
    const center = canvas.width / 2;
    const leftAtHorizon = center - 42, rightAtHorizon = center + 42;
    const leftAtBottom = center - 320, rightAtBottom = center + 320;

    ctx.beginPath();
    ctx.moveTo(leftAtHorizon, horizon);
    ctx.lineTo(rightAtHorizon, horizon);
    ctx.lineTo(rightAtBottom, roadBottom);
    ctx.lineTo(leftAtBottom, roadBottom);
    ctx.closePath();
    ctx.fillStyle = theme.course;
    ctx.fill();

    [-1, 1].forEach(side => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(side < 0 ? 0 : canvas.width, 0);
      ctx.lineTo(side < 0 ? leftAtHorizon : rightAtHorizon, horizon);
      ctx.lineTo(side < 0 ? leftAtBottom : rightAtBottom, roadBottom);
      ctx.lineTo(side < 0 ? 0 : canvas.width, roadBottom);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = theme.wall;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let y = 16; y < roadBottom; y += 24) {
        const offset = Math.floor(y / 24) % 2 ? 17 : 0;
        ctx.strokeStyle = theme.wallSeam;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
        for (let x = offset; x < canvas.width; x += 38) {
          ctx.beginPath();
          ctx.moveTo(x, y - 24);
          ctx.lineTo(x, y);
          ctx.stroke();
          if (theme.sprinkles) {
            ctx.fillStyle = theme.sprinkles[Math.floor(x / 38 + y / 24) % theme.sprinkles.length];
            ctx.beginPath();
            ctx.arc(x + 8, y - 12, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    });

    const rows = 16, columns = 10;
    const scroll = (distance * 0.07) % 1;
    const labels = ['QWERTYUIOP', 'ASDFGHJKL;', 'ZXCVBNM,./'];
    for (let row = 0; row < rows; row++) {
      const far = Math.min(1, (row + scroll) / rows);
      const near = Math.min(1, (row + 1 + scroll) / rows);
      if (near <= far) continue;
      const farT = Math.pow(far, 1.65), nearT = Math.pow(near, 1.65);
      const farY = horizon + farT * (roadBottom - horizon);
      const nearY = horizon + nearT * (roadBottom - horizon);
      const farHalf = 42 + far * 278, nearHalf = 42 + near * 278;
      const frontDepth = Math.max(1, (nearY - farY) * 0.26);
      for (let column = 0; column < columns; column++) {
        const leftFar = center - farHalf + farHalf * 2 * column / columns;
        const rightFar = center - farHalf + farHalf * 2 * (column + 1) / columns;
        const leftNear = center - nearHalf + nearHalf * 2 * column / columns;
        const rightNear = center - nearHalf + nearHalf * 2 * (column + 1) / columns;
        const inset = Math.max(0.7, (nearY - farY) * 0.045);

        ctx.beginPath();
        ctx.moveTo(leftNear + inset, nearY);
        ctx.lineTo(rightNear - inset, nearY);
        ctx.lineTo(rightNear - inset, nearY + frontDepth);
        ctx.lineTo(leftNear + inset, nearY + frontDepth);
        ctx.closePath();
        ctx.fillStyle = theme.keyFront;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(leftFar + inset, farY);
        ctx.lineTo(rightFar - inset, farY);
        ctx.lineTo(rightNear - inset, nearY);
        ctx.lineTo(leftNear + inset, nearY);
        ctx.closePath();
        ctx.fillStyle = (row + column) % 2 ? theme.keyTopA : theme.keyTopB;
        ctx.fill();
        ctx.strokeStyle = theme.keyLine;
        ctx.lineWidth = Math.max(0.7, nearT * 1.4);
        ctx.stroke();

        const label = labels[row % labels.length][column];
        const keyWidth = (rightNear - leftNear) * 0.42;
        const fontSize = Math.max(4, Math.min(15, (nearY - farY) * 0.42));
        ctx.fillStyle = theme.letter;
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(label, (leftFar + rightFar + leftNear + rightNear) / 4,
          (farY + nearY) / 2 + fontSize * 0.32, keyWidth);
      }
    }

    ctx.strokeStyle = theme.courseEdge;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftAtHorizon, horizon);
    ctx.lineTo(leftAtBottom, roadBottom);
    ctx.moveTo(rightAtHorizon, horizon);
    ctx.lineTo(rightAtBottom, roadBottom);
    ctx.stroke();
  }

  function drawTreadmill(x, frontY, theme) {
    const backY = frontY - 90, frontHalf = 88, backHalf = 52;
    ctx.beginPath();
    ctx.moveTo(x - frontHalf, frontY);
    ctx.lineTo(x + frontHalf, frontY);
    ctx.lineTo(x + backHalf, backY);
    ctx.lineTo(x - backHalf, backY);
    ctx.closePath();
    ctx.fillStyle = '#252b33';
    ctx.fill();
    ctx.strokeStyle = '#111820';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - frontHalf, frontY);
    ctx.lineTo(x + frontHalf, frontY);
    ctx.lineTo(x + frontHalf, frontY + 9);
    ctx.lineTo(x - frontHalf, frontY + 9);
    ctx.closePath();
    ctx.fillStyle = '#111820';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x - backHalf + 4, backY + 4);
    ctx.lineTo(x + backHalf - 4, backY + 4);
    ctx.lineTo(x + frontHalf - 5, frontY - 3);
    ctx.lineTo(x - frontHalf + 5, frontY - 3);
    ctx.closePath();
    ctx.fillStyle = '#424b55';
    ctx.fill();
    ctx.strokeStyle = '#929da5';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#8d9ba4';
    ctx.lineWidth = 2;
    for (let stripe = 1; stripe <= 4; stripe++) {
      const progress = stripe / 5;
      const y = backY + progress * (frontY - backY);
      const half = backHalf + progress * (frontHalf - backHalf);
      ctx.beginPath();
      ctx.moveTo(x - half + 7, y);
      ctx.lineTo(x + half - 7, y);
      ctx.stroke();
    }

    ctx.strokeStyle = theme.courseEdge;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - backHalf + 1, backY + 3);
    ctx.lineTo(x - frontHalf + 2, frontY - 3);
    ctx.moveTo(x + backHalf - 1, backY + 3);
    ctx.lineTo(x + frontHalf - 2, frontY - 3);
    ctx.stroke();

    ctx.strokeStyle = '#202730';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 26, backY + 3);
    ctx.lineTo(x - 30, backY - 34);
    ctx.moveTo(x + 26, backY + 3);
    ctx.lineTo(x + 30, backY - 34);
    ctx.stroke();
    ctx.fillStyle = '#202730';
    ctx.fillRect(x - 42, backY - 60, 84, 26);
    ctx.fillStyle = theme.boost[1];
    ctx.fillRect(x - 30, backY - 55, 60, 13);
    ctx.fillStyle = '#fffdf5';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('START', x, backY - 39);
  }

  function draw() {
    const theme = currentTheme();
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, theme.sky[0]);
    sky.addColorStop(0.48, theme.sky[1]);
    sky.addColorStop(1, theme.sky[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const center = canvas.width / 2;
    const roadBottom = canvas.height - 30;
    drawKeyCourse(roadBottom, theme);
    if (distance < 55) drawTreadmill(center, roadBottom - 2, theme);

    obstacles.sort((a, b) => b.distance - a.distance);
    obstacles.forEach(obstacle => {
      const point = project(obstacle.lane, obstacle.distance);
      const size = 28 * point.scale;
      drawBox(point.x, point.y, size, size * obstacle.height, size * 0.25,
        theme.obstacle);
    });

    boosts.sort((a, b) => b.distance - a.distance);
    boosts.forEach(boost => {
      const point = project(boost.lane, boost.distance);
      const size = 22 * point.scale;
      drawBox(point.x, point.y, size, size * 0.7, size * 0.22, theme.boost);
      ctx.fillStyle = '#fffdf5';
      ctx.font = `900 ${Math.max(5, 9 * point.scale)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('+1', point.x, point.y - size * 0.28);
    });

    const remaining = stageLength - distance;
    if (remaining <= farDistance) {
      const goal = project(0, remaining);
      const size = 94 * goal.scale;
      drawBox(goal.x, goal.y, size, 12 * goal.scale, 8 * goal.scale,
        ['#d3ed75', '#93d935', '#559229']);
      ctx.fillStyle = '#eaffaa';
      ctx.font = `900 ${Math.max(8, 12 * goal.scale)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('FINISH', goal.x, goal.y - 14 * goal.scale);
    }

    const playerX = center + lane * roadHalfWidth(1) * 0.56;
    const playerY = roadBottom - 8 - jump * 34;
    const runCycle = Math.round(Math.sin(distance * 1.1) * 3);
    ctx.fillStyle = 'rgba(0, 0, 0, .35)';
    ctx.beginPath();
    ctx.ellipse(playerX, roadBottom - 3, 25 - jump * 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d2832';
    ctx.fillRect(playerX - 11 + runCycle, playerY - 19, 9, 19);
    ctx.fillRect(playerX + 2 - runCycle, playerY - 19, 9, 19);
    ctx.fillStyle = '#182431';
    ctx.fillRect(playerX - 13 + runCycle, playerY - 3, 11, 4);
    ctx.fillRect(playerX + 2 - runCycle, playerY - 3, 11, 4);
    ctx.fillStyle = '#176f9d';
    ctx.fillRect(playerX - 13, playerY - 47, 26, 28);
    ctx.fillStyle = '#d6a27d';
    ctx.fillRect(playerX - 20, playerY - 45 - runCycle, 7, 23);
    ctx.fillRect(playerX + 13, playerY - 45 + runCycle, 7, 23);
    ctx.fillRect(playerX - 10, playerY - 68, 20, 19);
    ctx.fillStyle = '#5b3b2b';
    ctx.fillRect(playerX - 10, playerY - 69, 20, 5);
    ctx.fillRect(playerX - 10, playerY - 64, 4, 7);

    ctx.fillStyle = '#fff4da';
    ctx.font = '900 20px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`STAGE ${stage} · ${theme.name}`, 18, 28, 430);
    ctx.font = '700 14px Arial';
    const speed = 22 + Math.min(score * 0.025, 12) + speedBoosts;
    ctx.fillText(`${Math.floor(distance)} / ${stageLength} m · SPEED ${Math.floor(speed)}`, 18, 48);
    if (boostFlash > 0) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff3a6';
      ctx.font = '900 18px Arial';
      ctx.fillText('SPEED +1!', canvas.width - 18, 30);
    }
    ctx.font = '700 12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('A/D OR ←/→ MOVE   ·   SPACE / ↑ JUMP   ·   ESC EXIT', 18, canvas.height - 10);
  }

  stage = 1;
  lane = 0;
  jump = 0;
  jumpVelocity = 0;
  obstacles = [];
  boosts = [];
  distance = 0;
  score = 0;
  speedBoosts = 0;
  nextBoostSpawn = 0;
  boostFlash = 0;
  running = false;
  gameOver = false;
  prompt = overlay(`<h2>KEYBOARD RUNNER 3D</h2><p>${currentTheme().name}: start on the treadmill, then dodge raised keys and reach the finish.</p><p>Collect candy boosts for +1 speed!</p><p>A/D or ←/→ to move · Space or ↑ to jump</p><button>START RUN</button>`);
  prompt.querySelector('button').onclick = start;
  draw();

  window.addEventListener('keydown', keyDown);
  return () => {
    running = false;
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', keyDown);
    prompt?.remove();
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
  const hitFaces = [];
  let selectedBlock = 0, running = false, frame, lastTime = 0;
  let placed = 0, removed = 0, prompt, cameraYaw = Math.PI / 4;
  const player = {x: 12.5, z: 12.5, ground: 1, jump: 0, jumpVelocity: 0};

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
  player.ground = surfaceAt(Math.floor(player.x), Math.floor(player.z));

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
    status.textContent = `Built ${placed} · Broken ${removed}`;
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
    const column = world[z][x];
    for (let y = maxHeight - 1; y >= 0; y--) {
      if (column[y] !== null) return y + 1;
    }
    return 0;
  }

  function project(x, z, y) {
    const dx = x - player.x, dz = z - player.z;
    const side = dx * Math.cos(cameraYaw) - dz * Math.sin(cameraYaw);
    const near = dx * Math.sin(cameraYaw) + dz * Math.cos(cameraYaw);
    return {
      x: canvas.width / 2 + side * 22,
      y: canvas.height * 0.55 + near * 11 - y * 27
    };
  }

  function drawFace(points, color, block, normal) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(24, 39, 43, .32)';
    ctx.lineWidth = 1;
    ctx.stroke();
    hitFaces.push({points, block, normal});
  }

  function drawVoxel(x, y, z, type) {
    const colors = palette[type];
    const xDirection = Math.sin(cameraYaw) >= 0 ? 1 : -1;
    const zDirection = Math.cos(cameraYaw) >= 0 ? 1 : -1;
    const xEdge = xDirection > 0 ? x + 1 : x;
    const zEdge = zDirection > 0 ? z + 1 : z;
    const bottom = y, top = y + 1;

    if (getBlock(x + xDirection, y, z) === null) {
      drawFace([
        project(xEdge, z, bottom), project(xEdge, z + 1, bottom),
        project(xEdge, z + 1, top), project(xEdge, z, top)
      ], colors.x, {x, y, z}, {x: xDirection, y: 0, z: 0});
    }
    if (getBlock(x, y, z + zDirection) === null) {
      drawFace([
        project(x, zEdge, bottom), project(x + 1, zEdge, bottom),
        project(x + 1, zEdge, top), project(x, zEdge, top)
      ], colors.z, {x, y, z}, {x: 0, y: 0, z: zDirection});
    }
    if (getBlock(x, top, z) === null) {
      drawFace([
        project(x, z, top), project(x + 1, z, top),
        project(x + 1, z + 1, top), project(x, z + 1, top)
      ], colors.top, {x, y, z}, {x: 0, y: 1, z: 0});
    }
  }

  function drawAvatarBox(x, z, y, size, height, colors) {
    const x0 = x - size / 2, x1 = x + size / 2;
    const z0 = z - size / 2, z1 = z + size / 2;
    const y1 = y + height;
    const frontX = Math.sin(cameraYaw) >= 0 ? x1 : x0;
    const frontZ = Math.cos(cameraYaw) >= 0 ? z1 : z0;
    const px = [
      project(frontX, z0, y), project(frontX, z1, y),
      project(frontX, z1, y1), project(frontX, z0, y1)
    ];
    const pz = [
      project(x0, frontZ, y), project(x1, frontZ, y),
      project(x1, frontZ, y1), project(x0, frontZ, y1)
    ];
    [px, pz].forEach((face, index) => {
      ctx.beginPath();
      ctx.moveTo(face[0].x, face[0].y);
      face.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
      ctx.closePath();
      ctx.fillStyle = colors[index];
      ctx.fill();
      ctx.strokeStyle = 'rgba(24, 39, 43, .35)';
      ctx.stroke();
    });
    const top = [project(x0, z0, y1), project(x1, z0, y1), project(x1, z1, y1), project(x0, z1, y1)];
    ctx.beginPath();
    ctx.moveTo(top[0].x, top[0].y);
    top.slice(1).forEach(point => ctx.lineTo(point.x, point.y));
    ctx.closePath();
    ctx.fillStyle = colors[2];
    ctx.fill();
    ctx.strokeStyle = 'rgba(24, 39, 43, .35)';
    ctx.stroke();
  }

  function start() {
    if (running) return;
    running = true;
    lastTime = 0;
    prompt?.remove();
    frame = requestAnimationFrame(loop);
    draw();
  }

  function keyDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE'].includes(e.code)) e.preventDefault();
    if (!running) return;
    if (e.code === 'Digit1') selectBlock(0);
    if (e.code === 'Digit2') selectBlock(1);
    if (e.code === 'Digit3') selectBlock(2);
    if (e.code === 'KeyQ' && !e.repeat) cameraYaw -= Math.PI / 4;
    if (e.code === 'KeyE' && !e.repeat) cameraYaw += Math.PI / 4;
    if (e.code === 'Space' && !e.repeat && player.jump === 0) {
      player.jumpVelocity = 7.5;
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      keys.add(e.code);
    }
  }

  function keyUp(e) {
    keys.delete(e.code);
  }

  function blockContextMenu(e) {
    e.preventDefault();
  }

  function pointerDown(e) {
    if (!running) return;
    e.preventDefault();
    const bounds = canvas.getBoundingClientRect();
    const point = {
      x: (e.clientX - bounds.left) * canvas.width / bounds.width,
      y: (e.clientY - bounds.top) * canvas.height / bounds.height
    };
    const hit = hitFaces.slice().reverse().find(face => pointInPolygon(point, face.points));
    if (!hit) return;

    const {x, y, z} = hit.block;
    if (e.button === 2) {
      world[z][x][y] = null;
      removed++;
    } else {
      const target = {x: x + hit.normal.x, y: y + hit.normal.y, z: z + hit.normal.z};
      if (target.x < 0 || target.x >= width || target.z < 0 || target.z >= depth ||
          target.y < 0 || target.y >= maxHeight || getBlock(target.x, target.y, target.z) !== null) return;
      const playerCellX = Math.floor(player.x), playerCellZ = Math.floor(player.z);
      if (target.x === playerCellX && target.z === playerCellZ &&
          target.y <= groundAt(playerCellX, playerCellZ)) return;
      world[target.z][target.x][target.y] = selectedBlock;
      placed++;
    }
    updateStatus();
    draw();
  }

  function pointInPolygon(point, polygon) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i], b = polygon[j];
      if ((a.y > point.y) !== (b.y > point.y) &&
          point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.032);
    lastTime = now;
    const left = keys.has('ArrowLeft') || keys.has('KeyA');
    const right = keys.has('ArrowRight') || keys.has('KeyD');
    const forward = keys.has('ArrowUp') || keys.has('KeyW');
    const backward = keys.has('ArrowDown') || keys.has('KeyS');
    const speed = 4 * dt;
    player.x = Math.max(0.5, Math.min(width - 0.5, player.x + (right - left) * speed));
    player.z = Math.max(0.5, Math.min(depth - 0.5, player.z + (backward - forward) * speed));
    player.ground = groundAt(Math.floor(player.x), Math.floor(player.z));
    if (player.jump > 0 || player.jumpVelocity > 0) {
      player.jumpVelocity -= 20 * dt;
      player.jump = Math.max(0, player.jump + player.jumpVelocity * dt);
      if (player.jump === 0) player.jumpVelocity = 0;
    }
    draw();
    frame = requestAnimationFrame(loop);
  }

  function draw() {
    hitFaces.length = 0;
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, '#78c8ee');
    sky.addColorStop(1, '#d6f1fa');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff2a6';
    ctx.beginPath();
    ctx.arc(535, 56, 23, 0, Math.PI * 2);
    ctx.fill();

    const blocks = [];
    for (let z = 0; z < depth; z++) {
      for (let x = 0; x < width; x++) {
        for (let y = 0; y < maxHeight; y++) {
          const type = getBlock(x, y, z);
          if (type === null) continue;
          const dx = x + 0.5 - player.x, dz = z + 0.5 - player.z;
          const near = dx * Math.sin(cameraYaw) + dz * Math.cos(cameraYaw);
          const screen = project(x + 0.5, z + 0.5, y + 1);
          if (screen.x < -70 || screen.x > canvas.width + 70 ||
              screen.y < -70 || screen.y > canvas.height + 70) continue;
          blocks.push({x, y, z, type, near});
        }
      }
    }
    blocks.sort((a, b) => a.near - b.near || a.y - b.y);
    blocks.forEach(block => drawVoxel(block.x, block.y, block.z, block.type));

    const feet = player.ground + player.jump;
    drawAvatarBox(player.x, player.z, feet, 0.52, 0.62, ['#326b78', '#45b9b2', '#62d1cc']);
    drawAvatarBox(player.x, player.z, feet + 0.62, 0.38, 0.34, ['#b86848', '#f28a58', '#ffc08d']);
    const center = project(player.x, player.z, feet + 1.12);
    ctx.fillStyle = '#17232c';
    ctx.fillRect(center.x - 5, center.y + 3, 3, 3);
    ctx.fillRect(center.x + 2, center.y + 3, 3, 3);
    ctx.fillStyle = '#17232c';
    ctx.font = '900 15px Arial';
    ctx.fillText(`BUILT ${placed}  ·  BROKEN ${removed}`, 14, canvas.height - 14);
  }

  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('contextmenu', blockContextMenu);
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  updateStatus();
  prompt = overlay('<h2>TINY BLOCKS 3D</h2><p>Build and explore a tiny voxel world.</p><p>WASD move · Space jump · Q/E turn</p><p>Click build · Right-click break</p><button>START BUILDING</button>');
  prompt.querySelector('button').onclick = start;
  draw();

  return () => {
    running = false;
    cancelAnimationFrame(frame);
    canvas.removeEventListener('pointerdown', pointerDown);
    canvas.removeEventListener('contextmenu', blockContextMenu);
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    toolbar.remove();
    prompt?.remove();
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
