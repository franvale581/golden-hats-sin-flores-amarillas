/* ════════════════════════════════════════════════
   GOLDEN HATS — main.js
════════════════════════════════════════════════ */

// ─── Viewport height fix (iOS Safari) ────────────

function fixVh() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
fixVh();
window.addEventListener('resize', fixVh);
window.addEventListener('orientationchange', () => setTimeout(fixVh, 150));


// ─── Referencias DOM ─────────────────────────────

const entryScreen   = document.getElementById('entry-screen');
const enterBtn      = document.getElementById('enter-btn');
const introVideo    = document.getElementById('intro-video');
const skipBtn       = document.getElementById('skip-btn');
const videoProgress = document.getElementById('video-progress-bar');
const videoProgWrap = document.getElementById('video-progress-wrap');
const mainScreen    = document.getElementById('main-screen');

const verifyBtn     = document.getElementById('verifyBtn');
const progressWrap  = document.querySelector('.progress');
const progressBar   = document.querySelector('.progress-bar');
const success       = document.querySelector('.success');


// ─── ENTER → play PRIMERO, todo lo demás después ─

let introStarted = false;

function startIntro() {
    if (introStarted) return;
    introStarted = true;

    // play() tiene que ser la primera línea, sincrónica,
    // dentro del handler del gesto — así iOS lo acepta con audio
    introVideo.muted = false;
    introVideo.play().catch(() => {
        // fallback: si el browser bloquea audio, reproducir muted igual
        introVideo.muted = true;
        introVideo.play();
    });

    // recién después manipular el DOM
    entryScreen.classList.add('hidden');
    videoProgWrap.classList.add('show');
    setTimeout(() => skipBtn.classList.add('show'), 2000);
}

// touchstart Y click — en iOS el click a veces llega tarde
enterBtn.addEventListener('touchstart', startIntro, { passive: true });
enterBtn.addEventListener('click', startIntro);


// ─── Progreso del video ───────────────────────────

introVideo.addEventListener('timeupdate', () => {
    if (!introVideo.duration) return;
    const pct = (introVideo.currentTime / introVideo.duration) * 100;
    videoProgress.style.width = pct + '%';
});


// ─── Fin de video o SKIP ─────────────────────────

let mainShown = false;

function goToMain() {
    if (mainShown) return;
    mainShown = true;

    introVideo.pause();

    // fade out video y UI
    introVideo.style.opacity    = '0';
    skipBtn.style.opacity       = '0';
    videoProgWrap.style.opacity = '0';

    // main arranca simultáneo — crossfade limpio, sin pantalla negra
    mainScreen.classList.add('visible');
    document.body.classList.add('loaded');

    // recién después limpiar el video del stack visual
    setTimeout(() => {
        introVideo.style.visibility    = 'hidden';
        skipBtn.style.visibility       = 'hidden';
        videoProgWrap.style.visibility = 'hidden';
    }, 750);
}

introVideo.addEventListener('ended', goToMain);
skipBtn.addEventListener('touchstart', goToMain, { passive: true });
skipBtn.addEventListener('click', goToMain);


// ─── VERIFICADOR ─────────────────────────────────

let verifying = false;

function startVerify() {
    if (verifying) return;
    verifying = true;

    verifyBtn.classList.add('loading');
    progressWrap.classList.add('show');
    progressWrap.setAttribute('aria-valuenow', '0');

    let value = 0;

    const interval = setInterval(() => {
        const speed = value < 30 ? 4 : value < 70 ? 7 : value < 90 ? 3 : 1.5;
        value += Math.random() * speed;

        if (value >= 100) {
            value = 100;
            clearInterval(interval);
            progressBar.style.width = '100%';
            progressWrap.setAttribute('aria-valuenow', '100');
            setTimeout(() => {
                progressWrap.classList.remove('show');
                verifyBtn.style.display = 'none';
                success.classList.add('show');
            }, 400);
            return;
        }

        progressBar.style.width = value + '%';
        progressWrap.setAttribute('aria-valuenow', Math.round(value));
    }, 200);
}

verifyBtn.addEventListener('touchstart', startVerify, { passive: true });
verifyBtn.addEventListener('click', startVerify);