// 三本翻頁書。dir 是圖片資料夾，pages 是頁數
var books = [
  { name: '洗面乳(腳本繪製)', dir: 'images/book', pages: 6 },
  { name: '小小世界', dir: 'images/world', pages: 64 },
  { name: '巨大書', dir: 'images/ant', pages: 14,
    // 每張紙的大小（A2=1、A3、A4、A5），下緣對齊
    sizes: [1, 0.707, 0.5, 0.354, 0.5, 0.707, 1] }
];
(function () {
  var turned = 0, total = 0;
  function src(b, n) { return b.dir + '/p-' + String(n).padStart(String(b.pages).length, '0') + '.jpg'; }
  function draw() {
    $('#book .sheet').each(function (i) {
      $(this).toggleClass('flipped', i < turned).css('z-index', i < turned ? i : total - i);
    });
    $('#book').css('transform', 'translateX(' + (turned === 0 ? '-50%' : turned === total ? '50%' : '0') + ')');
  }
  function flip(step) { turned = Math.min(total, Math.max(0, turned + step)); draw(); }
  function open(b) {
    var html = '';
    for (var i = 1; i <= b.pages; i += 2) {
      var k = b.sizes ? b.sizes[(i - 1) / 2] : 1;
      html += '<div class="sheet" data-size="' + k + '" style="top:auto;right:auto;width:' + k * 100 + '%;height:' + k * 100 + '%"><img class="front" src="' + src(b, i) + '" alt="第' + i + '頁"><img class="back" src="' + src(b, i + 1) + '" alt="第' + (i + 1) + '頁"></div>';
    }
    $('#book').html(html);
    total = Math.ceil(b.pages / 2); turned = 0; draw();
    showBook(true);
  }
  books.forEach(function (b) {
    $('<figure>').append($('<img>', { src: src(b, 1), alt: b.name }), $('<figcaption>').text(b.name))
      .click(function () { open(b); }).appendTo('#shelf');
  });
  $('#bookPrev').click(function () { flip(-1); });
  $('#bookNext').click(function () { flip(1); });
  $('#bookLast').click(function () { flip(total); });
  $('#bookFirst').click(function () { flip(-total); });
  $('#book').on('click', '.sheet', function () { flip($(this).hasClass('flipped') ? -1 : 1); });
})();
