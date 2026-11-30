const modal = document.getElementById('gameModal');
const stage = document.getElementById('gameStage');
const title = document.getElementById('gameTitle');
let activeCleanup = null;

document.querySelectorAll('.game-card').forEach(card => {
  card.querySelector('.card-info').addEventListener('click', () => openGame(card.dataset.game, card.dataset.title));
});

document.getElementById('backButton').addEventListener('click', closeGame);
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

function tinyBlocksGame() {
  const canvas = makeCanvas(640), ctx = canvas.getContext('2d');
  canvas.height = 384;

  const tile = 32, columns = 64, rows = 12;
  const blockNames = ['Grass', 'Dirt', 'Stone'];
  const world = Array.from({length: rows}, () => Array(columns).fill(null));
  const keys = new Set();
  let selectedBlock = 0, player, cameraX = 0, running = false, frame;
  let lastTime = 0, placed = 0, removed = 0, prompt;

  function surfaceAt(x) {
    return 7 + Math.floor(Math.sin(x * 0.29) * 1.1 + Math.cos(x * 0.14) * 0.7);
  }

  for (let x = 0; x < columns; x++) {
    const surface = surfaceAt(x);
    for (let y = surface; y < rows; y++) {
      world[y][x] = y === surface ? 0 : y < surface + 3 ? 1 : 2;
    }
  }

  player = {x: 4 * tile, y: surfaceAt(4) * tile - 28, width: 22, height: 28, vx: 0, vy: 0, grounded: true};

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

  function isSolidAt(x, y) {
    const col = Math.floor(x / tile), row = Math.floor(y / tile);
    if (col < 0 || col >= columns || row >= rows) return true;
    return row >= 0 && world[row][col] !== null;
  }

  function overlapsWorld(x, y) {
    const inset = 2;
    return isSolidAt(x + inset, y + inset) ||
      isSolidAt(x + player.width - inset, y + inset) ||
      isSolidAt(x + inset, y + player.height - inset) ||
      isSolidAt(x + player.width - inset, y + player.height - inset);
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
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'Digit1') selectBlock(0);
    if (e.code === 'Digit2') selectBlock(1);
    if (e.code === 'Digit3') selectBlock(2);
    if (e.code === 'Space' && player.grounded && running) {
      player.vy = -390;
      player.grounded = false;
    }
    keys.add(e.code);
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
    const worldX = (e.clientX - bounds.left) * canvas.width / bounds.width + cameraX;
    const worldY = (e.clientY - bounds.top) * canvas.height / bounds.height;
    const col = Math.floor(worldX / tile), row = Math.floor(worldY / tile);
    if (col < 0 || col >= columns || row < 0 || row >= rows) return;

    const blockCenterX = col * tile + tile / 2;
    const blockCenterY = row * tile + tile / 2;
    if (Math.hypot(blockCenterX - (player.x + player.width / 2), blockCenterY - (player.y + player.height / 2)) > tile * 5) return;

    if (e.button === 2) {
      if (world[row][col] !== null) {
        world[row][col] = null;
        removed++;
        updateStatus();
      }
    } else if (world[row][col] === null) {
      const intersectsPlayer = col * tile < player.x + player.width &&
        (col + 1) * tile > player.x &&
        row * tile < player.y + player.height &&
        (row + 1) * tile > player.y;
      if (!intersectsPlayer) {
        world[row][col] = selectedBlock;
        placed++;
        updateStatus();
      }
    }
    draw();
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.032);
    lastTime = now;
    const left = keys.has('ArrowLeft') || keys.has('KeyA');
    const right = keys.has('ArrowRight') || keys.has('KeyD');
    player.vx = (right ? 180 : 0) - (left ? 180 : 0);

    const moveX = player.vx * dt;
    player.x = Math.max(0, Math.min(columns * tile - player.width, player.x + moveX));
    if (overlapsWorld(player.x, player.y)) player.x -= moveX;

    player.vy = Math.min(player.vy + 1050 * dt, 520);
    const moveY = player.vy * dt;
    player.y += moveY;
    player.grounded = false;
    if (overlapsWorld(player.x, player.y)) {
      player.y -= moveY;
      if (moveY > 0) player.grounded = true;
      player.vy = 0;
    }

    cameraX = Math.max(0, Math.min(columns * tile - canvas.width, player.x - canvas.width / 2));
    draw();
    frame = requestAnimationFrame(loop);
  }

  function drawBlock(col, row, type) {
    const x = col * tile - cameraX, y = row * tile;
    const colors = [['#70bd53', '#51863e'], ['#9a6540', '#75462e'], ['#9aa3a8', '#717a80']];
    const [base, detail] = colors[type];
    ctx.fillStyle = base;
    ctx.fillRect(x, y, tile, tile);
    if (type === 0) {
      ctx.fillStyle = '#9bdf68';
      ctx.fillRect(x, y, tile, 8);
    }
    ctx.fillStyle = detail;
    ctx.fillRect(x + 5 + (col * 7 % 14), y + 14 + (row * 5 % 10), 5, 4);
    ctx.strokeStyle = 'rgba(25, 38, 42, .28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
  }

  function draw() {
    ctx.fillStyle = '#8ed6f2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff2a6';
    ctx.beginPath();
    ctx.arc(535, 58, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#79b98d';
    ctx.beginPath();
    ctx.moveTo(0, 245);
    for (let x = 0; x <= canvas.width; x += 16) {
      ctx.lineTo(x, 220 + Math.sin((x + cameraX * 0.25) * 0.014) * 18);
    }
    ctx.lineTo(canvas.width, 384);
    ctx.lineTo(0, 384);
    ctx.fill();

    const firstCol = Math.max(0, Math.floor(cameraX / tile));
    const lastCol = Math.min(columns - 1, firstCol + Math.ceil(canvas.width / tile) + 1);
    for (let row = 0; row < rows; row++) {
      for (let col = firstCol; col <= lastCol; col++) {
        if (world[row][col] !== null) drawBlock(col, row, world[row][col]);
      }
    }

    const avatarX = player.x - cameraX;
    ctx.fillStyle = '#263d57';
    ctx.fillRect(avatarX + 2, player.y + 16, 8, 12);
    ctx.fillRect(avatarX + 13, player.y + 16, 8, 12);
    ctx.fillStyle = '#f28a58';
    ctx.fillRect(avatarX + 1, player.y + 10, 20, 12);
    ctx.fillStyle = '#45b9b2';
    ctx.fillRect(avatarX + 3, player.y, 16, 14);
    ctx.fillStyle = '#17232c';
    ctx.fillRect(avatarX + 7, player.y + 5, 3, 3);
    ctx.fillRect(avatarX + 14, player.y + 5, 3, 3);

    ctx.fillStyle = '#17232c';
    ctx.font = '900 15px Arial';
    ctx.fillText(`BUILT ${placed}  •  BROKEN ${removed}`, 14, canvas.height - 14);
  }

  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('contextmenu', blockContextMenu);
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  updateStatus();
  prompt = overlay('<h2>TINY BLOCKS</h2><p>Explore and build your own little world.</p><button>START BUILDING</button>');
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
