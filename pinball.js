// 首頁彈珠台。要增減作品，改下面這份清單
(function () {
  function img(n) { return { name: n, src: 'works/' + n + '.jpg' }; }
  function vid(n, id) { return { name: n, video: 'https://drive.google.com/file/d/' + id + '/preview' }; }
  var cats = [
    { id: 'design', label: '平面設計', color: '#f6b8b8', works: ['薯在家', '生育權', '醫療廢棄物', '環保海報', '跟著捷咪去旅行'].map(img) },
    { id: 'books', label: '書籍作品', color: '#bfe0c4', works: [
      { name: '洗面乳(腳本繪製)', src: 'images/book/p-1.jpg' }, { name: '小小世界', src: 'images/world/p-01.jpg' }, { name: '巨大書', src: 'images/ant/p-01.jpg' }] },
    { id: 'draw', label: '繪畫練習', color: '#bcd4f0', works: ['自畫像', '中國古畫', '小熊', '握筆練習', '邱比特', '鏡像貓咪'].map(img) },
    { id: 'video', label: '影片', color: '#f7df9c', works: [
      vid('小鳥的搖擺瞬間', '1cCM5ofBE5c27pId_096TEVsvihoY4m1T'), vid('燈塔', '1zn_MLLYndewvDET3JxjMRle6PQIE-mkv'),
      vid('聖誕節', '1lBFx_Wbh6z3YSEHTV8YmhiQroDNwJIxa'), vid('西門紅樓', '1HX3W86w8YFtSUS0EGEkIHgafnIOXadXS')] }
  ];

  var R = 10, REST = 480, pegs = [];
  for (var row = 0; row < 6; row++)
    for (var x = row % 2 ? 55 : 28; x < 300; x += 53) pegs.push({ x: x, y: 200 + row * 48 });

  function bounce(b, px, py, pr, e) {  // 撞到圓點
    var dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy), min = R + pr;
    if (d >= min || d === 0) return false;
    var nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny;
    b.x = px + nx * min; b.y = py + ny * min;
    if (v < 0) { b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; }
    return true;
  }
  function step(b) {  // 前進一格畫面；進洞時回傳洞的編號
    for (var i = 0; i < 4; i++) {
      b.vy += 0.25 / 4; b.x += b.vx / 4; b.y += b.vy / 4;
      if (b.lane && b.y < 130 && b.vx > -3) b.vx = -3 - Math.random() * 5;
      if (b.y < 180) {  // 上方圓弧
        var dx = b.x - 180, dy = b.y - 180, d = Math.hypot(dx, dy);
        if (d > 180 - R) {
          var nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny;
          b.x = 180 + nx * (180 - R); b.y = 180 + ny * (180 - R);
          if (v > 0) { b.vx -= 1.4 * v * nx; b.vy -= 1.4 * v * ny; }
        }
      }
      if (b.lane && b.x < 320) {  // 進檯面時給隨機速度，四個洞才公平
        b.lane = false; b.vx = -(0.8 + Math.random() * 5.2); b.vy = Math.random() * 2;
      }
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * 0.7; }
      if (b.lane) {  // 發射軌道：上方開口，讓球滑進檯面
        b.x = Math.min(360 - R, b.x);
        if (b.y > 140) b.x = Math.max(320 + R, b.x);
      }
      else if (b.x > 320 - R) { b.x = 320 - R; b.vx = -Math.abs(b.vx) * 0.7; }
      pegs.forEach(function (p) { if (bounce(b, p.x, p.y, 5, 0.6)) b.vx += (Math.random() - 0.5) * 0.8; });
      [80, 160, 240].forEach(function (wx) { bounce(b, wx, Math.max(510, b.y), 3, 0.3); });
      if (!b.lane && b.y > 565) return Math.min(3, Math.floor(b.x / 80));
    }
    return -1;
  }
  function newBall(power) { return { x: 340, y: REST + power * 80, vx: 0, vy: -(15 + power * 5), lane: true }; }
  window.PinSim = { step: step, newBall: newBall };

  var box = document.createElement('div');
  box.id = 'pinBox';
  box.innerHTML = '<button id="pinClose">✕ 關閉</button><p>按住拉桿往下拉，放開發射！</p><canvas width="360" height="600"></canvas><div id="pinResult"></div>';
  document.body.appendChild(box);
  var cv = box.querySelector('canvas'), c = cv.getContext('2d'), result = box.querySelector('#pinResult');
  var ball, power, startY, flying, raf, last;

  function reset() { 
    for (var i = 3; i > 0; i--) {  // 每局洗牌分類位置，四類機率相同
      var j = Math.floor(Math.random() * (i + 1)), t = cats[i]; cats[i] = cats[j]; cats[j] = t;
    }
    ball = { x: 340, y: REST }; power = 0; startY = null; flying = false; result.style.display = 'none'; result.innerHTML = ''; }
  function circle(x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function draw() {
    c.clearRect(0, 0, 360, 600);
    c.fillStyle = '#f3ead8'; c.strokeStyle = '#000'; c.lineWidth = 3;
    c.beginPath(); c.arc(180, 180, 178, Math.PI, 0); c.lineTo(358, 598); c.lineTo(2, 598); c.closePath(); c.fill(); c.stroke();
    cats.forEach(function (k, i) {
      c.fillStyle = k.color; c.fillRect(i * 80 + 2, 520, 77, 76);
      circle(i * 80 + 40, 578, 14, '#333');
      c.fillStyle = '#000'; c.font = '15px "Times New Roman", Huninn, serif'; c.textAlign = 'center'; c.fillText(k.label, i * 80 + 40, 545);
    });
    c.beginPath(); c.moveTo(320, 140); c.lineTo(320, 598);
    [80, 160, 240].forEach(function (x) { c.moveTo(x, 510); c.lineTo(x, 598); });
    c.stroke();
    pegs.forEach(function (p) { circle(p.x, p.y, 5, '#a9604f'); });
    var top = REST + R + 2 + (flying ? 0 : power * 80);  // 拉桿
    c.fillStyle = '#a9604f'; c.fillRect(326, top, 28, 10); c.fillRect(336, top + 10, 8, 598 - top - 10);
    circle(ball.x, ball.y, R, '#d33');
    circle(ball.x - 3, ball.y - 3, 3, '#fff');
  }
  function show(i) {
    var k = cats[i], w = k.works[Math.floor(Math.random() * k.works.length)];
    result.innerHTML = '<div><h3>' + k.label + '｜' + w.name + '</h3>' +
      (w.video ? '<iframe src="' + w.video + '" allow="autoplay; fullscreen" allowfullscreen></iframe>' : '<img src="' + w.src + '" alt="' + w.name + '">') +
      '<p><a href="gallery.html?cat=' + k.id + '&work=' + encodeURIComponent(w.name) + '">點開作品</a><button id="pinAgain">再玩一次</button></p></div>';
    result.style.display = 'flex';
    result.querySelector('#pinAgain').onclick = reset;
  }
  function loop(t) {
    var n = Math.min(4, Math.floor((t - last) / (1000 / 60)));  // 固定每秒 60 格
    if (n > 0) last = t;
    while (n-- > 0 && flying) {
      var hole = step(ball);
      if (hole >= 0) { flying = false; ball.y = 578; ball.x = hole * 80 + 40; show(hole); }
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  cv.addEventListener('pointerdown', function (e) {
    if (flying || result.style.display === 'flex') return;
    startY = e.clientY; cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', function (e) {
    if (startY === null) return;
    power = Math.max(0, Math.min(1, (e.clientY - startY) / (80 * cv.clientHeight / 600)));
    ball.y = REST + power * 80;
  });
  function release() {
    if (startY === null) return;
    startY = null;
    if (power < 0.05) { power = 0; ball.y = REST; return; }
    ball = newBall(power); flying = true;
  }
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', release);
  function close() { box.classList.remove('open'); cancelAnimationFrame(raf); reset(); }
  document.getElementById('pinBtn').onclick = function () {
    reset(); box.classList.add('open'); last = performance.now(); raf = requestAnimationFrame(loop);
  };
  document.getElementById('pinClose').onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
