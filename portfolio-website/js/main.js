/* ====================================================================
   main.js  --  core site behaviour
   Sections:  1 Helpers   2 Navigation (page router)   3 Animated lettering
              (PORTFOLIO + LITTLE CHAOTIC)   4 About marquee
              5 Work page: folder window + image viewer   6 Contact buttons
   Loaded first; interactions.js (carousels, gallery, flip-book, video)
   loads after it.
   ==================================================================== */


/* ============ 1. HELPERS ============ */

// Shortcut for document.querySelector
const $ = selector => document.querySelector(selector);

// Every "page" of the site is a <section class="pg" id="...">
const pgs = document.querySelectorAll('.pg');


/* ============ 2. NAVIGATION (page router) ============ */
/* The site is a single page. The URL hash (#work, #about ...) decides which
   <section class="pg"> is visible. Add the id of any new page to KNOWN_PAGES. */

const KNOWN_PAGES = [
  'home', 'work', 'about', 'contact',
  'fashion', 'bricks', 'spread', 'anatomy', 'explore', 'board',   // Fashion & Editorial
  'social', 'curiosity', 'contrast', 'rights',                    // Posters
  'brand', 'vn', 'tesla',                                         // Brand Worlds
  'photo', 'narrative', 'offering'                                // Photography & Film
];

function route() {
  const hash = location.hash.slice(1) || 'home';
  const [page, extra] = hash.split('/');

  // show the matching page, hide the rest (unknown hashes use the generic #project page)
  pgs.forEach(section => {
    const target = KNOWN_PAGES.includes(page) ? page : 'project';
    section.classList.toggle('on', section.id === target);
  });

  // highlight the current item in the top navigation
  document.querySelectorAll('nav a[data-n]').forEach(link => {
    link.classList.toggle('on', link.dataset.n === page);
  });

  // generic project template: show the project name from the URL
  if (page === 'project') $('#pt').textContent = decodeURIComponent(extra || 'Project');

  // close popup windows and go back to the top of the page
  document.querySelectorAll('.win').forEach(win => win.classList.remove('on'));
  scrollTo(0, 0);
}

addEventListener('hashchange', route);
route();


/* ============ 3. ANIMATED LETTERING ============ */
/* Each letter is its own <span>, slightly raised/rotated. On hover the letter
   straightens and lifts (see .word span:hover and .lc span:hover in style.css). */

function buildLetters(container, text, offsetsY, rotations, bigLetters) {
  text.split('').forEach((char, i) => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00a0' : char;
    span.style.transform = `translateY(${offsetsY[i]}px) rotate(${rotations[i]}deg)`;
    if (bigLetters.includes(char)) span.style.fontSize = '1.15em';
    container.append(span);
  });
}

// Homepage: PORTFOLIO
buildLetters(
  $('#word'), 'PORTFOLIO',
  [-8, 10, 6, -12, 18, 22, -6, 12, 0],
  [-6, 0, 4, -4, 0, 6, -3, 8, 0],
  'PRFLI'
);

// About page: LITTLE CHAOTIC
buildLetters(
  $('#lc'), 'LITTLE CHAOTIC',
  [-8, 10, 6, -12, 18, 22, 0, -6, 12, 0, -10, 14, -4, 8],
  [-6, 0, 4, -4, 0, 6, 0, -3, 8, 0, -5, 3, -7, 5],
  'LCH'
);


/* ============ 4. ABOUT: SCROLLING MARQUEE ============ */
/* Edit the phrases here. The list is repeated so the loop never shows a gap. */

const marqueePhrases = ['Ideas In Motion', 'Designing with intent', 'Always Observing', 'Never Static'];
$('#mq').innerHTML = [...marqueePhrases, ...marqueePhrases, ...marqueePhrases, ...marqueePhrases]
  .map(text => `<span>★</span><span>${text}</span>`)
  .join('');


/* ============ 5. WORK PAGE: FOLDER WINDOW AND IMAGE VIEWER ============ */

// number of placeholder cards in the generic folder window (legacy)
const folderCardCounts = { 'Brand Worlds': 3, 'Fashion & Editorial': 4, 'Social & Posters': 6, 'Photography & Film': 5 };

// icons with data-f open the generic folder window
document.querySelectorAll('[data-f]').forEach(icon => {
  icon.onclick = () => {
    const name = icon.dataset.f.replace('&amp;', '&');
    $('#fn').textContent = name;
    $('#fg').innerHTML = Array.from({ length: folderCardCounts[name] }, (_, i) =>
      `<a class="card" href="#project/${encodeURIComponent(name + ' ' + (i + 1))}"><div></div>Project ${i + 1}</a>`
    ).join('');
    $('#fw').classList.add('on');
  };
});

// close buttons
$('#fx').onclick = () => $('#fw').classList.remove('on');
$('#ix').onclick = () => $('#iw').classList.remove('on');

// xyz.jpeg icon opens the image viewer
document.querySelector('[data-img]').onclick = () => $('#iw').classList.add('on');

// clicking the dark backdrop closes any popup
document.querySelectorAll('.win').forEach(win => {
  win.onclick = event => { if (event.target === win) win.classList.remove('on'); };
});


/* ============ 6. CONTACT PAGE: YES! / NOT YET BUTTONS ============ */

$('#yes').onclick = () => {
  $('#msg').textContent = 'Yay! Pick your favourite way below ↓';
  $('#cn').scrollIntoView({ behavior: 'smooth' });
};
$('#no').onclick = () => {
  $('#msg').textContent = 'No worries — the inbox stays open whenever you are ✿';
};
