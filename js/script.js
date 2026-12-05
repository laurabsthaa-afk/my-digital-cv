const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

// FITUR 1: Mode gelap / terang (disimpan di browser)
const root = document.documentElement, themeBtn = $('#themeBtn');
function setTheme(t) { root.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '☀️' : '🌙'; }
try { setTheme(localStorage.getItem('theme2') || 'light'); } catch (e) { setTheme('light'); }
themeBtn.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('theme2', t); } catch (e) {}
});

// FITUR 2: Efek mengetik di Home
const roles = ['Web Developer', 'UI Designer', 'Mahasiswa Teknologi Informasi', 'Pembelajar Cepat'];
let ri = 0, ci = 0, del = false;
function type() {
  const w = roles[ri];
  $('#typing').textContent = w.slice(0, del ? --ci : ++ci);
  let wait = del ? 40 : 90;
  if (!del && ci === w.length) { del = true; wait = 1400; }
  else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 400; }
  setTimeout(type, wait);
}
type();

// FITUR 3: Navigasi satu layar (menu, titik, panah, keyboard ← →)
const pages = $$('.page'), links = $$('#menu a'), dots = $('#dots');
pages.forEach((p, i) => {
  const d = document.createElement('button');
  d.setAttribute('aria-label', 'Ke bagian ' + (i + 1));
  d.addEventListener('click', () => go(p.id));
  dots.appendChild(d);
});
let cur = 0, counters = [];
function go(id) {
  let i = pages.findIndex(p => p.id === id);
  if (i < 0) i = 0;
  pages[i].style.setProperty('--dx', (i >= cur ? 60 : -60) + 'px');
  cur = i;
  $('#progress').style.setProperty('--p', (i + 1) / pages.length);
  pages.forEach((p, k) => p.classList.toggle('active', k === i));
  links.forEach((a, k) => a.classList.toggle('active', k === i));
  $$('button', dots).forEach((d, k) => d.classList.toggle('on', k === i));
  document.body.style.setProperty('--c', pages[i].style.getPropertyValue('--c'));
  history.replaceState(null, '', '#' + id);
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === pages.length - 1;
  animate(pages[i]);
}
// FITUR 4: Bar skill dan angka statistik beranimasi tiap bagian dibuka
function animate(page) {
  counters.forEach(clearInterval); counters = [];
  $$('.skill i', page).forEach(b => { b.style.width = 0; });
  setTimeout(() => $$('.skill', page).forEach(s => { $('i', s).style.width = s.dataset.level + '%'; }), 80);
  $$('[data-count]', page).forEach(el => {
    let n = 0; const goal = +el.dataset.count;
    el.textContent = 0;
    const t = setInterval(() => { el.textContent = ++n; if (n >= goal) clearInterval(t); }, 90);
    counters.push(t);
  });
}
links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.hash.slice(1)); }));
$$('.page a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.hash.slice(1)); }));
$('#logo, .logo').addEventListener('click', e => { e.preventDefault(); go('home'); });
// Panah berhenti di ujung: tidak kembali ke halaman pertama dari halaman terakhir
$('#prev').addEventListener('click', () => { if (cur > 0) go(pages[cur - 1].id); });
$('#next').addEventListener('click', () => { if (cur < pages.length - 1) go(pages[cur + 1].id); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || !$('#modal').hidden) return;
  if (e.key === 'ArrowRight') $('#next').click();
  if (e.key === 'ArrowLeft') $('#prev').click();
});
go(location.hash.slice(1) || 'home');

// FITUR 5: Tab Experience / Achievement
$$('.tab').forEach(tab => tab.addEventListener('click', () => {
  $$('.tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
  $$('.panel').forEach(p => p.classList.remove('active'));
  tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
  $('#' + tab.dataset.tab).classList.add('active');
}));

// FITUR 6: Filter portfolio
$$('.filter').forEach(btn => btn.addEventListener('click', () => {
  $$('.filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  $$('.card').forEach(c => c.classList.toggle('hide', btn.dataset.filter !== 'all' && c.dataset.cat !== btn.dataset.filter));
}));

// FITUR 7: Modal detail karya
const modal = $('#modal');
function openModal(c) {
  $('#mTitle').textContent = c.dataset.title;
  $('#mDesc').textContent = c.dataset.desc;
  $('#mTech').textContent = c.dataset.tech;
  modal.hidden = false; $('#mClose').focus();
}
$$('.card').forEach(c => {
  c.addEventListener('click', () => openModal(c));
  c.addEventListener('keydown', e => { if (e.key === 'Enter') openModal(c); });
});
$('#mClose').addEventListener('click', () => modal.hidden = true);
modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.hidden = true; });

// FITUR 8: Validasi formulir kontak
const form = $('#form');
function check(input, ok, msg) {
  input.classList.toggle('bad', !ok);
  input.nextElementSibling.textContent = ok ? '' : msg;
  return ok;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const a = check($('#fName'), $('#fName').value.trim().length >= 3, 'Nama minimal 3 karakter.');
  const b = check($('#fEmail'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#fEmail').value), 'Format email belum benar.');
  const c = check($('#fMsg'), $('#fMsg').value.trim().length >= 10, 'Pesan minimal 10 karakter.');
  $('#formOk').textContent = '';
  if (a && b && c) {
    const nama = $('#fName').value.trim();
    const teks = 'Halo Laura, saya ' + nama + '.\n' +
      'Email: ' + $('#fEmail').value.trim() + '\n\n' +
      $('#fMsg').value.trim();
    const url = 'https://wa.me/6285351023366?text=' + encodeURIComponent(teks);
    $('#formOk').textContent = 'Membuka WhatsApp, tinggal tekan kirim. Terima kasih, ' + nama + '!';
    const w = window.open(url, '_blank');
    if (w) w.opener = null;
    else location.href = url; // cadangan jika popup diblokir browser (mis. Safari iPhone)
    form.reset();
  }
});

// FITUR 9: Salin email dan unduh CV (cetak ke PDF)
$('#copyBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#email').textContent); $('#copyBtn').textContent = 'Tersalin'; }
  catch (e) { $('#copyBtn').textContent = 'Gagal'; }
  setTimeout(() => $('#copyBtn').textContent = 'Salin', 1500);
});
$('#printBtn').addEventListener('click', () => window.print());

// ===== ANIMASI TAMBAHAN =====
// FITUR 14: Kartu muncul bertahap (tiap kartu diberi nomor urut untuk jeda animasinya)
pages.forEach(p => $$('.tint, .stats div, .card, .skill, form', p).forEach((el, i) => el.style.setProperty('--n', i + 1)));

// FITUR 12: Foto miring 3D mengikuti gerak mouse
const blob = $('.blob');
$('.photo').addEventListener('mousemove', e => {
  const r = blob.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  blob.style.transform = `perspective(800px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg)`;
});
$('.photo').addEventListener('mouseleave', () => { blob.style.transform = ''; });

// FITUR 13: Konfeti saat foto diklik, pesan terkirim, atau email disalin
function confetti(x, y) {
  const colors = ['#ffd23f', '#ff4d8d', '#4d96ff', '#6bcb77', '#ff8c42', '#b388ff'];
  for (let i = 0; i < 26; i++) {
    const c = document.createElement('span');
    c.className = 'confetti';
    c.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${(Math.random() - .5) * 420}px;--dy:${(Math.random() - .7) * 380}px;--r:${Math.random() * 720}deg`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 1000);
  }
}
blob.addEventListener('click', e => confetti(e.clientX, e.clientY));
$('#copyBtn').addEventListener('click', e => confetti(e.clientX, e.clientY));
form.addEventListener('submit', () => { if ($('#formOk').textContent) confetti(innerWidth / 2, innerHeight / 2); });

// ===== TEMA LUCU =====
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Nama melompat huruf demi huruf
const h1 = $('h1'), nama = h1.textContent;
h1.setAttribute('aria-label', nama);
h1.innerHTML = [...nama].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

// Emoji melayang di latar
const icons = ['🌸', '⭐', '💖', '☁️', '🍓', '✨', '🌈', '🧁', '🎀', '🦋', '🌷', '🍑'];
for (let i = 0; i < 18; i++) {
  const s = document.createElement('span');
  s.textContent = icons[i % icons.length];
  s.style.cssText = `left:${Math.random() * 96}%;font-size:${16 + Math.random() * 22}px;animation-duration:${14 + Math.random() * 16}s;animation-delay:${-Math.random() * 30}s`;
  $('#floaties').appendChild(s);
}

// Ledakan emoji kecil
function burst(x, y) {
  if (still) return;
  for (let i = 0; i < 7; i++) {
    const s = document.createElement('span'), a = Math.random() * 6.28, d = 50 + Math.random() * 60;
    s.className = 'pop'; s.textContent = ['💖', '✨', '⭐', '🌸'][i % 4];
    s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 30}px`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  }
}
addEventListener('click', e => { burst(e.clientX, e.clientY); pop(); });

// Maskot Mochi: klik untuk ganti ucapan
const lines = ['Halo! 👋', 'Aku Mochi, teman Laura 🐾', 'Laura jago bikin website lho!', 'Klik aku lagi dong~', 'Ayo lihat karya Laura! ✨', 'Meow! 💖'];
let li = 0; const mascot = $('#mascot');
mascot.addEventListener('click', e => {
  e.stopPropagation();
  li = (li + 1) % lines.length;
  $('.bubble').textContent = lines[li];
  mascot.classList.remove('hop'); void mascot.offsetWidth; mascot.classList.add('hop');
  burst(e.clientX, e.clientY); pop();
});

// Jejak emoji mengikuti kursor
let last = 0;
addEventListener('mousemove', e => {
  if (still || Date.now() - last < 90) return;
  last = Date.now();
  const s = document.createElement('span');
  s.className = 'trail'; s.textContent = ['✨', '💖', '⭐'][Math.random() * 3 | 0];
  s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 900);
});

// ===== SUARA, MUSIK LOFI, DAN GAME =====
// Semua suara dibuat langsung oleh browser (Web Audio), jadi tidak perlu file mp3.
let ac, master, lp, sfxOn = true;
function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3500; lp.connect(master); const dl = ac.createDelay(1), fb = ac.createGain(); dl.delayTime.value = .25; fb.gain.value = .28; lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(master);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(f1, f2, dur, type = 'sine', vol = .07) {
  if (!sfxOn) return;
  const a = audio(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
const pop = () => tone(420 + Math.random() * 120, 560, .14);
const chime = big => { tone(660, 880, .22, 'sine'); setTimeout(() => tone(880, big ? 1320 : 1100, .3, 'sine'), 120); };
const bonk = () => tone(260, 150, .3, 'sine', .06);
$('#sfxBtn').addEventListener('click', e => {
  sfxOn = !sfxOn;
  e.currentTarget.textContent = sfxOn ? '🔊' : '🔇';
  e.currentTarget.setAttribute('aria-pressed', sfxOn);
});

// Musik ceria: tangga nada mayor, tempo riang, petikan kecil seperti kotak musik, bas memantul
const chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];   // C - G - Am - F
const pent = [72, 74, 76, 79, 81, 84], BAR = 2;
const mtof = m => 440 * 2 ** ((m - 69) / 12);
let musicOn = false, nextT = 0, barN = 0, mTimer, noise;
function note(m, t, dur, vol, type = 'triangle') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = mtof(m);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(lp); o.start(t); o.stop(t + dur + .05);
}
function tick(t) {
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate * .05, ac.sampleRate);
    noise.getChannelData(0).forEach((_, i, d) => d[i] = Math.random() * 2 - 1);
  }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = 'highpass'; f.frequency.value = 6000;
  g.gain.setValueAtTime(.025, t); g.gain.exponentialRampToValueAtTime(.001, t + .04);
  s.connect(f).connect(g).connect(master); s.start(t);
}
function scheduleBar(t) {
  const c = chords[barN % 4], arp = [0, 1, 2, 1, 0, 1, 2, 1];
  arp.forEach((k, i) => note(c[k] + 12, t + i * .25, .3, .05));                 // petikan naik turun
  [0, 1, 1.5].forEach((b, i) => note(c[0] - 24, t + b, .28, i === 2 ? .07 : .13, 'sine'));  // bas memantul
  for (let i = 0; i < 8; i++) {
    if (i % 2) tick(t + i * .25);
    if (Math.random() < (i % 2 ? .25 : .65)) note(pent[Math.random() * pent.length | 0], t + i * .25, .5, .055, 'sine');  // melodi lucu
  }
}
function tickMusic() { while (nextT < ac.currentTime + 1) { scheduleBar(nextT); nextT += BAR; barN++; } }
$('#musicBtn').addEventListener('click', e => {
  musicOn = !musicOn;
  const a = audio();
  e.currentTarget.classList.toggle('on', musicOn);
  e.currentTarget.setAttribute('aria-pressed', musicOn);
  e.currentTarget.setAttribute('aria-label', musicOn ? 'Matikan musik lofi' : 'Putar musik lofi');
  if (musicOn) { nextT = a.currentTime + .1; tickMusic(); mTimer = setInterval(tickMusic, 400); master.gain.setTargetAtTime(.45, a.currentTime, .3); }
  else { clearInterval(mTimer); master.gain.setTargetAtTime(0, a.currentTime, .15); }
});

// Game: cocokkan kartu
const board = $('#board'), faces = ['🐱', '🍓', '🌸', '🧁', '🦋', '🌈'];
let first = null, lock = false, moves = 0, pairs = 0, best = 0;
try { best = +localStorage.getItem('bestMemory') || 0; } catch (e) {}
const showBest = () => { $('#gBest').textContent = best || '–'; };
showBest();
function newGame() {
  board.innerHTML = ''; first = null; lock = false; moves = 0; pairs = 0;
  $('#gMoves').textContent = 0; $('#gPairs').textContent = 0; $('#gMsg').textContent = '';
  [...faces, ...faces].sort(() => Math.random() - .5).forEach(f => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mc'; b.dataset.f = f; b.setAttribute('aria-label', 'Kartu tertutup');
    b.innerHTML = `<span class="f b">❔</span><span class="f a" aria-hidden="true">${f}</span>`;
    board.appendChild(b);
  });
}
board.addEventListener('click', e => {
  const c = e.target.closest('.mc');
  if (!c || lock || c.classList.contains('open')) return;
  e.stopPropagation();
  c.classList.add('open'); c.setAttribute('aria-label', 'Kartu ' + c.dataset.f); tone(520, 600, .15);
  if (!first) { first = c; return; }
  $('#gMoves').textContent = ++moves;
  if (first.dataset.f === c.dataset.f) {
    first.classList.add('done'); c.classList.add('done'); first = null;
    $('#gPairs').textContent = ++pairs; chime(false); burst(e.clientX, e.clientY);
    if (pairs === faces.length) {
      if (!best || moves < best) { best = moves; try { localStorage.setItem('bestMemory', best); } catch (x) {} showBest(); }
      $('#gMsg').textContent = `Hore! Semua pasangan ketemu dalam ${moves} langkah 🎉`;
      chime(true); const r = board.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2);
    }
  } else {
    lock = true; const a = first; first = null;
    setTimeout(() => { [a, c].forEach(x => { x.classList.remove('open'); x.setAttribute('aria-label', 'Kartu tertutup'); }); lock = false; }, 900);
  }
});
$('#gStart').addEventListener('click', e => { e.stopPropagation(); pop(); newGame(); });
newGame();
