// Standalone browser demos written for this portfolio.
(() => {
  const get = id => document.getElementById(id);
  const game = get('snake'), canvas = get('board'), pen = canvas.getContext('2d');
  const state = get('snake-state'), start = get('snake-play'), score = get('score');
  const n = 20, cell = canvas.width / n;
  let snake, heading, turns, food, timer, phase, swipe;
  const same = (a,b)=>a.x===b.x && a.y===b.y;
  function setPhase(value) {
    clearTimeout(timer);
    phase=value;
    const labels = {ready:['Ready','Start game'],play:['Playing','Pause'],pause:['Paused','Resume'],over:['Game over','Play again'],won:['You won!','Play again']};
    [state.textContent,start.textContent]=labels[value];
    if(phase==='play') schedule();
  }
  function reset() {
    snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10},{x:5,y:10}];
    heading={x:1,y:0};
    turns=[];
    food={x:14,y:10};
    setPhase('ready');
    draw();
  }
  function draw() {
    pen.fillStyle='#060810';
    pen.fillRect(0,0,400,400);
    pen.fillStyle='#262a39';
    for(let i=0;i<n;i++) for(let j=0;j<n;j++) pen.fillRect(i*cell+9,j*cell+9,2,2);
    if(food) {
      pen.shadowColor='#ff729d';
      pen.shadowBlur=14;
      pen.fillStyle='#ff8da9';
      pen.fillRect(food.x*cell+3,food.y*cell+3,cell-6,cell-6);
      pen.shadowBlur=0;
    }
    snake.forEach(({x,y},i)=>{
      pen.fillStyle=i===0?'#dbffee':'#77edbf';
      pen.globalAlpha=Math.max(.5,1-i*.045);
      pen.fillRect(x*cell+1,y*cell+1,cell-2,cell-2);
    });
    pen.globalAlpha=1;
    pen.fillStyle='#071210';
    for(const sign of [-1,1]){
      const x=snake[0].x*cell+9+heading.x*4+heading.y*sign*4;
      const y=snake[0].y*cell+9+heading.y*4+heading.x*sign*4;
      pen.fillRect(x,y,3,3);
    }
    score.textContent='Score '+(snake.length-4);
  }
  function schedule() {timer=setTimeout(advance, Math.max(82,185-(snake.length-4)*5))}
  function advance() {
    if(phase!=='play') return;
    heading=turns.shift()||heading;
    const head={x:snake[0].x+heading.x,y:snake[0].y+heading.y};
    const ate=same(head,food);
    const body=ate?snake:snake.slice(0,-1);
    if(head.x<0||head.x>=n||head.y<0||head.y>=n||body.some(s=>same(s,head))) {
      setPhase('over');
      return;
    }
    snake=[head,...body];
    if(ate) {
      const empty=[];
      for(let y=0;y<n;y++) for(let x=0;x<n;x++){
        if (!snake.some(s=>same(s,{x,y}))) empty.push({x,y});
      }
      food=empty[Math.floor(Math.random()*empty.length)];
    }
    draw();
    if (!food) setPhase('won');
    else schedule();
  }
  function steer(x,y) {
    const prev=turns.at(-1)||heading;
    if(turns.length<2 && prev.x*x+prev.y*y===0) turns.push({x,y});
    if(phase==='ready') setPhase('play');
  }
  start.addEventListener('click',()=>{
    if(phase==='over'||phase==='won') reset();
    setPhase(phase==='play'?'pause':'play');
  });
  get('restart').addEventListener('click',reset);
  const directions = {arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  game.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const direction=directions[e.key.toLowerCase()];
    if(Array.isArray(direction)) {
      e.preventDefault();
      if(!e.repeat) steer(...direction);
    }
  });
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);
    swipe={x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!swipe || !canvas.hasPointerCapture(e.pointerId)) return;
    const x=e.clientX-swipe.x,y=e.clientY-swipe.y;
    if(Math.max(Math.abs(x),Math.abs(y))<14) return;
    if(Math.abs(x)>Math.abs(y)) steer(Math.sign(x),0);
    else steer(0,Math.sign(y));
    swipe={x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('lostpointercapture',()=>swipe=undefined);
  game.addEventListener('close',reset);
  function pause() {if(phase==='play') setPhase('pause')}
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  reset();

  const tic=get('tic'), board=get('squares'), message=get('tic-state');
  const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let cells,player,done,ai=true,cpuTimer;
  const buttons=Array.from({length:9},(_,i)=>{
    const b=document.createElement('button');
    b.addEventListener('click',()=>{
      if(!done && !cells[i] && !(ai && player==='O')) move(i);
    });
    board.append(b);
    return b;
  });
  function update(line) {
    const locked=ai&&player==='O';
    buttons.forEach((b,i)=>{
      b.textContent=cells[i];
      b.setAttribute('aria-label','Row '+(Math.floor(i/3)+1)+', column '+(i%3+1)+', '+(cells[i]||'empty'));
      b.setAttribute('aria-disabled',String(done||locked||!!cells[i]));
      b.classList.toggle('o',cells[i]==='O');
      b.classList.toggle('winner',!!line?.includes(i));
    });
    if(line) message.textContent=ai?(player==='X'?'You won!':'Computer wins'):player+' wins!';
    else if(done) message.textContent='Draw';
    else message.textContent=ai?(locked?'Computer’s turn · O':'Your turn · X'):player+' to play';
  }
  function newRound() {
    clearTimeout(cpuTimer);
    cells=Array(9).fill('');
    player='X';
    done=false;
    update();
  }
  function move(i) {
    cells[i]=player;
    const line=wins.find(trio=>trio.every(j=>cells[j]===player));
    done=!!line||cells.every(Boolean);
    if(!done) player=player==='X'?'O':'X';
    update(line);
    if(!done && ai && player==='O') cpuTimer=setTimeout(computer,400);
  }
  function computer() {
    // Complete a line or block one, then prefer the middle and corners.
    for (const symbol of ['O','X']) {
      const triple=wins.find(t=>t.filter(i=>cells[i]===symbol).length===2 && t.some(i=>!cells[i]));
      if(triple) return move(triple.find(i=>!cells[i]));
    }
    if(!cells[4]) return move(4);
    const corners=[0,2,6,8].filter(i=>!cells[i]);
    const options=corners.length?corners:[1,3,5,7].filter(i=>!cells[i]);
    move(options[Math.floor(Math.random()*options.length)]);
  }
  for(const id of ['solo','duo']) get(id).addEventListener('click',()=>{
    ai=id==='solo';
    get('solo').setAttribute('aria-pressed',String(ai));
    get('duo').setAttribute('aria-pressed',String(!ai));
    newRound();
  });
  get('again').addEventListener('click',newRound);
  tic.addEventListener('close',newRound);
  newRound();
})();
