/* ====================================================================
   interactions.js  --  page-specific interactions
   Sections:  1 Image carousels (Posters)   2 Horizontal image gallery
              (Anatomy of Power)   3 Flip-book magazine (Bricks)
              4 Video playback (The Offering)
   Needs main.js to be loaded first (uses its page router and hash events).
   ==================================================================== */


/* ============ 1. IMAGE CAROUSELS (Curiosity + Contrast posters) ============ */
/* Arrow buttons call slide(id, +1/-1). At either end the arrow moves on to the
   previous / next project (prev and next below). */

const cars = {
  curiosity: { n: 3, i: 0, prev: '#social',    next: '#contrast' },
  contrast:  { n: 3, i: 0, prev: '#curiosity', next: '#rights'   }
};

function slide(id, direction) {
  const car = cars[id];
  const index = car.i + direction;
  if (index < 0)       { location.hash = car.prev; return; }
  if (index >= car.n)  { location.hash = car.next; return; }
  car.i = index;
  document.getElementById('trk-' + id).style.transform = 'translateX(' + (-100 * index) + '%)';
}

// every time the page changes, rewind the carousels to their first slide (no animation)
addEventListener('hashchange', () => {
  for (const id in cars) {
    cars[id].i = 0;
    const track = document.getElementById('trk-' + id);
    track.style.transition = 'none';
    track.style.transform = 'none';
    void track.offsetWidth;            // force reflow so the reset is instant
    track.style.transition = '';
  }
});


/* ============ 2. HORIZONTAL IMAGE GALLERY (Anatomy of Power) ============ */
/* Mouse wheel scrolls sideways with easing, click-and-drag works with a mouse,
   touch uses native swiping, arrow keys scroll half a screen. */

(function () {
  const gallery = document.getElementById('gal');
  if (!gallery) return;

  let target = null;     // where the smooth wheel scroll is heading
  let raf = 0;           // requestAnimationFrame id

  // ease towards "target" a little each frame
  function glide() {
    if (target === null) return;
    const distance = target - gallery.scrollLeft;
    if (Math.abs(distance) < 0.6) { gallery.scrollLeft = target; target = null; return; }
    gallery.scrollLeft += distance * 0.14;
    raf = requestAnimationFrame(glide);
  }

  // mouse wheel -> horizontal scroll (lets the page scroll normally at the ends)
  gallery.addEventListener('wheel', event => {
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && gallery.scrollWidth > gallery.clientWidth) {
      const max = gallery.scrollWidth - gallery.clientWidth;
      const from = (target ?? gallery.scrollLeft);
      const next = Math.max(0, Math.min(max, from + event.deltaY));
      if ((event.deltaY < 0 && gallery.scrollLeft <= 0) || (event.deltaY > 0 && gallery.scrollLeft >= max - 1)) {
        target = null;
        return;
      }
      event.preventDefault();
      target = next;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(glide);
    }
  }, { passive: false });

  // click-and-drag (mouse / pen only; touch scrolls natively)
  let dragging = false, startX = 0, startScroll = 0;
  gallery.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') return;
    dragging = true;
    startX = event.clientX;
    startScroll = gallery.scrollLeft;
    target = null;
    gallery.classList.add('drag');
  });
  addEventListener('pointermove', event => { if (dragging) gallery.scrollLeft = startScroll - (event.clientX - startX); });
  addEventListener('pointerup', () => { dragging = false; gallery.classList.remove('drag'); });

  // keyboard: left / right arrows
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      target = gallery.scrollLeft + (event.key === 'ArrowRight' ? 1 : -1) * gallery.clientWidth * 0.5;
      cancelAnimationFrame(raf);
      glide();
    }
  });

  // new page -> start at the first image
  addEventListener('hashchange', () => { gallery.scrollLeft = 0; target = null; });
})();


/* ============ 3. FLIP-BOOK MAGAZINE (Bricks Voices) ============ */
/* 4 sheets (8 pages). bk.i = how many sheets are flipped (0 = closed cover,
   4 = back cover). flip(+1) turns forward, flip(-1) turns back; flipping back
   from the cover returns to the Bricks intro page. */

const bk = { i: 0, n: 4 };

(function () {
  const book = document.getElementById('book');
  const sheets = [...book.querySelectorAll('.sheet')];

  // flip the first i sheets and keep the stacking order correct
  function set(i) {
    bk.i = i;
    sheets.forEach((sheet, k) => {
      sheet.classList.toggle('fl', k < i);
      sheet.style.zIndex = k < i ? k + 1 : bk.n - k;
    });
    book.dataset.i = i;
  }

  window.flip = function (direction) {
    const i = bk.i + direction;
    if (i < 0) { location.hash = '#bricks'; return; }
    if (i > bk.n) return;
    set(i);
  };

  // click a page: right-hand pages go forward, left-hand pages go back
  sheets.forEach((sheet, k) => sheet.addEventListener('click', () => flip(k < bk.i ? -1 : 1)));

  // touch swipe
  let touchStartX = null;
  book.addEventListener('touchstart', event => { touchStartX = event.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', event => {
    if (touchStartX === null) return;
    const dx = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 40) flip(dx < 0 ? 1 : -1);
  });

  // keyboard arrows (only while the magazine page is open)
  addEventListener('keydown', event => {
    if (!document.getElementById('spread').classList.contains('on')) return;
    if (event.key === 'ArrowRight') flip(1);
    if (event.key === 'ArrowLeft') flip(-1);
  });

  // opening the magazine page: reset to the closed cover, then open it automatically
  let openTimer = 0;
  addEventListener('hashchange', () => {
    clearTimeout(openTimer);
    book.classList.add('nt');          // "nt" = no transition, so the reset is instant
    set(0);
    void book.offsetWidth;
    book.classList.remove('nt');
    if (location.hash === '#spread') openTimer = setTimeout(() => flip(1), 700);
  });

  set(0);
  if (location.hash === '#spread') openTimer = setTimeout(() => flip(1), 700);
})();


/* ============ 4. VIDEO PLAYBACK (The Offering, YouTube) ============ */
/* Clicking the thumbnail swaps it for the YouTube player (autoplay, no page
   change). Leaving the page stops the video. To use another film, change the
   video id in the embed address below and in the link in index.html. */

(function () {
  const thumb = document.getElementById('ythumb');
  if (!thumb) return;

  thumb.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube-nocookie.com/embed/iAB_mnD1_sM?autoplay=1&rel=0';
    player.title = 'The Next Offering';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    thumb.replaceChildren(player);
    thumb.style.cursor = 'default';
  }, { once: true });

  addEventListener('hashchange', () => {
    if (location.hash !== '#offering' && thumb.querySelector('iframe')) {
      thumb.querySelector('iframe').src = 'about:blank';
    }
  });
})();
