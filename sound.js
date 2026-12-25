// 作品集音效：用瀏覽器直接合成，不需要音檔
(function () {
  var VOLUME = 0.35; // 音量（0～1）
  var NOTES = [523, 587, 659, 784, 880]; // 滑過不同作品會換音高
  var ITEMS = '.gallery-img a, #shelf figure, .video-grid .gallery-img';
  var ctx, muted = false, ready = false, wasReady = false;
  var btn = document.createElement('button');
  try { muted = localStorage.getItem('muted') === '1'; } catch (e) {}

  function tone(freq, delay, length) {
    if (muted || !ctx) return;
    var t = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(VOLUME, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length);
  }

  // 瀏覽器規定：使用者先點一下或按鍵後，網頁才能出聲
  function unlock() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      ctx.onstatechange = check;
    }
    if (ctx.state !== 'running') ctx.resume().then(check);
    check();
  }
  function check() { ready = ctx.state === 'running'; label(); }
  function press() { wasReady = ready; unlock(); }
  document.addEventListener('pointerdown', press, true);
  document.addEventListener('keydown', press, true);
  document.addEventListener('touchend', unlock, true);

  // 滑鼠移到作品上
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || !ready) return;
    var item = e.target.closest(ITEMS);
    if (!item || item.contains(e.relatedTarget)) return;
    var i = Array.prototype.indexOf.call(document.querySelectorAll(ITEMS), item);
    tone(NOTES[i % NOTES.length], 0, 0.18);
  });

  // 點開作品
  document.addEventListener('click', function (e) {
    if (!e.target.closest(ITEMS)) return;
    tone(659, 0, 0.12);
    tone(988, 0.08, 0.22);
  }, true);

  btn.id = 'soundBtn';
  function label() { btn.textContent = muted ? '🔇 音效關' : ready ? '🔊 音效開' : '🔈 點我開啟音效'; }
  btn.addEventListener('click', function () {
    muted = wasReady ? !muted : false; // 第一次按是開啟，之後才是開關
    try { localStorage.setItem('muted', muted ? '1' : '0'); } catch (e) {}
    label();
    unlock();
    tone(784, 0, 0.18);
  });
  label();
  document.body.appendChild(btn);
  unlock(); // 載入時先試試看，瀏覽器允許的話直接就有聲音
})();
