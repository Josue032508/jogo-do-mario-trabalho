const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe');
const gato = document.querySelector('.gato-doido');
const aviao = document.querySelector('.aviao');
const luigi = document.querySelector('.luigi');
const gameOverScreen = document.querySelector('.game-over');
const restartButton = document.querySelector('.restart');

// sons
const somPulo = new Audio('assets/audio/jump.mp3');
somPulo.volume = 0.04;

const somMorte = new Audio('assets/audio/morte.mp3');
somMorte.volume = 0.25;

// Variáveis de controle
let gameOver = false;
let musicaPausadaPorMorte = false;
let marioY = 0;
let velocidadeY = 0;
let pulosSeguidos = 0;
const maxPulos = 2;
const GRAVIDADE = 0.18;
const IMPULSO = 7.8;
const CHAO_Y = 0;
const MAX_ALTURA = 190;

// pulo duplo1
let ultimaTecla = "";
let ultimoTempo = 0;
const tempoDouble = 180;
let doubleJumpUsed = false;

window.addEventListener("keydown", (event) => {
    if (["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(event.code)) {
        event.preventDefault();
    }
});

function atualizarPulo() {
    if (!gameOver) {
        velocidadeY -= GRAVIDADE;
        marioY += velocidadeY;

        if (marioY < CHAO_Y) {
            marioY = CHAO_Y;
            velocidadeY = 0;
            pulosSeguidos = 0;
            doubleJumpUsed = false;
        }

        mario.style.bottom = marioY + "px";
    }
    requestAnimationFrame(atualizarPulo);
}
requestAnimationFrame(atualizarPulo);

document.addEventListener('keydown', (ev) => {
    if (gameOver) return;
    const c = ev.code;
    if (c === 'Space' || c === 'KeyW' || c === 'ArrowUp') {
        if (pulosSeguidos < maxPulos) {
            velocidadeY = IMPULSO;
            pulosSeguidos++;
            somPulo.currentTime = 0;
            somPulo.play().catch(()=>{});
        }
    }

    // pulo duplo2
    const agora = performance.now();
    const duplo = (c === ultimaTecla && (agora - ultimoTempo) < tempoDouble);
    if (duplo && !doubleJumpUsed) {
        velocidadeY = (marioY >= MAX_ALTURA)?4:IMPULSO;
        doubleJumpUsed = true;
        setTimeout(()=>{ if(!gameOver) velocidadeY = -2; }, 3000);
    }
    ultimaTecla = c;
    ultimoTempo = agora;
});

/* ================================
   spawn
=============================== */
function spawnGatoLoop() {
    if (gameOver) return;
    const delay = Math.random()*5000 + 2000;
    setTimeout(() => {
        if (gameOver) return;
        gato.style.display = "none";
        gato.style.animation = "none";
        void gato.offsetWidth;
        gato.style.left = "110%";
        gato.style.display = "block";
        gato.style.animation = "gato-move 1.2s linear";
        setTimeout(()=>{if(!gameOver) spawnGatoLoop();}, 1400);
    }, delay);
}
spawnGatoLoop();

function spawnAviaoLoop() {
    if (gameOver) return;
    const delay = Math.random()*5000 + 2000;
    setTimeout(() => {
        if (gameOver) return;
        aviao.style.display = "none";
        aviao.style.animation = "none";
        void aviao.offsetWidth;
        aviao.style.left = "110%";
        aviao.style.display = "block";
        aviao.style.animation = "aviao-move 1.2s linear";
        setTimeout(()=>{if(!gameOver) spawnAviaoLoop();}, 1800);
    }, delay);
}
spawnAviaoLoop();

function spawnLuigiLoop() {
    if (gameOver) return;
    const delay = Math.random()*5000 + 3000;
    setTimeout(() => {
        if (gameOver) return;
        luigi.style.display = "none";
        luigi.style.animation = "none";
        void luigi.offsetWidth;
        luigi.style.left = "110%";
        luigi.style.display = "block";
        luigi.style.animation = "luigi-move 1.2s linear";
        setTimeout(()=>{if(!gameOver) spawnLuigiLoop();}, 1400);
    }, delay);
}
spawnLuigiLoop();

/* ================================
   colisão
=============================== */
function gameOverGeral(){
    gameOver = true;

    // congela Mario e inimigos
    mario.style.bottom = `${marioY}px`;
    velocidadeY = 0;
    mario.src = 'assets/imgs/game-over.png';
    mario.style.width = '75px';
    mario.style.marginLeft = '45px';

    pipe.style.animation = 'none'; pipe.style.left = `${pipe.offsetLeft}px`;
    gato.style.animation = 'none'; gato.style.left = `${gato.offsetLeft}px`;
    aviao.style.animation = 'none'; aviao.style.left = `${aviao.offsetLeft}px`;
    luigi.style.animation = 'none'; luigi.style.left = `${luigi.offsetLeft}px`;

    gameOverScreen.style.visibility = 'visible';
    clearInterval(loop);

    // PAUSA MÚSICA DO JOGO COMPLETAMENTE
    musicaPausadaPorMorte = true;
    musicaAtual.pause();

    // REMOVE TODOS OS LISTENERS QUE PODERIAM REINICIAR A MÚSICA
    document.removeEventListener('keydown', startMusicOnUserInteraction);
    document.removeEventListener('click', startMusicOnUserInteraction);
    musicaAtual.removeEventListener('ended', repetirMusica);

    // Som game over
    somMorte.currentTime = 0;
    somMorte.play().then(()=>{
        // Após terminar, libera música do jogo
        musicaPausadaPorMorte = false;
        musicaAtual.addEventListener('ended', repetirMusica);
        tocarMusicaAleatoria();
    }).catch(()=>{});
}

// Função de colisão precisa travar Mario exatamente
function checarColisao(obj, larguraObj, marioAlturaLimite){
    const objPos = obj.offsetLeft;
    const marioBottom = Math.round(marioY);

    if(objPos <= larguraObj && objPos > 0 && marioBottom < marioAlturaLimite){
        marioY = marioBottom; 
        mario.style.bottom = `${marioY}px`;

        gameOverGeral();
    }
}

const loop = setInterval(()=>{
    if(gameOver) return;

    checarColisao(pipe, 100, 65);
    checarColisao(gato, 55, 75);
    checarColisao(aviao, 30, 200);
    checarColisao(luigi, 100, 65);

},10);

/* ---------------------------
   reiniciar
--------------------------- */
restartButton.addEventListener('click', ()=> location.reload());

/* ================================
   musicas loop
=============================== */
const musicas = [
    "assets/audio/musica1.mp3",
    "assets/audio/musica2.mp3",
    "assets/audio/musica3.mp3",
    "assets/audio/musica4.mp3",
    "assets/audio/musica5.mp3",
    "assets/audio/musica6.mp3",
    "assets/audio/musica7.mp3"
];

let musicaAtual = new Audio();
let musicasTocadas = [];
let musicaIniciada = false;

function tocarMusicaAleatoria(){
    if(musicas.length===0) return;
    if(musicasTocadas.length===musicas.length) musicasTocadas=[];
    if(musicaPausadaPorMorte) return; 
    const disponiveis = musicas.filter(m=>!musicasTocadas.includes(m));
    const escolhida = disponiveis[Math.floor(Math.random()*disponiveis.length)];
    musicasTocadas.push(escolhida);
    musicaAtual.src = escolhida;
    musicaAtual.volume=0.25;
    musicaAtual.play().catch(()=>{});
}

function repetirMusica(){
    if(musicaPausadaPorMorte) return;
    musicaAtual.pause();
    musicaAtual.currentTime = 0;
    tocarMusicaAleatoria();
}

musicaAtual.addEventListener('ended', repetirMusica);

function startMusicOnUserInteraction(){
    if(musicaIniciada) return;
    musicaIniciada=true;
    tocarMusicaAleatoria();
    document.removeEventListener('keydown',startMusicOnUserInteraction);
    document.removeEventListener('click',startMusicOnUserInteraction);
}

setTimeout(()=>{
    try{
        if(!gameOver) tocarMusicaAleatoria();
        musicaIniciada=true;
    }catch(e){
        document.addEventListener('keydown',startMusicOnUserInteraction);
        document.addEventListener('click',startMusicOnUserInteraction);
    }
},700);
