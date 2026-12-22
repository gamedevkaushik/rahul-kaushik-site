// Point-and-click views for both pages.
//
// Home page (index.html): the studio. Each hotspot over the pixel-art room opens a dialogue box.
// The dialogue borrows the matching part of the normal page (moves it in, and back on close),
// so every piece of content is written once and also appears in the quick view.
//
// Portfolio page (portfolio.html): the game library. One cartridge per project card; picking one
// opens the existing details popup.
//
// The view choice is stored in localStorage as 'site-view' ('studio' or 'quick'). The inline script
// in each page's <head> adds the "adventure" class to <html> before the page draws.
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // touch screens have no hover: names must be visible without it, and hover effects would stick after a tap
  const touch = window.matchMedia('(hover: none)').matches;
  // phones and tablets held upright show the two-floor room (same condition as in index.html and css/adventure.css)
  const tallRoom = window.matchMedia('(max-width: 1024px) and (orientation: portrait)');
  const isAdventure = () => root.classList.contains('adventure');

  // Hook for js/index.js, defined now because index.js runs its setup first. The studio fills in
  // openFromHash and close once it's ready. (Not "window.studio": that name is taken by the
  // <section id="studio"> element.)
  window.siteAdventure = { isActive: isAdventure, openFromHash() {}, close() {} };

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode: view resets next visit */ }
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function setView(view) {
    root.classList.toggle('adventure', view === 'studio');
    store('site-view', view);
    window.scrollTo(0, 0);
    // let the page scripts refresh menus, floating bar and scroll animations for the new view
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
  }

  function setNavHeight() {
    const nav = document.querySelector('.top-navbar');
    if (nav) root.style.setProperty('--nav-h', `${nav.offsetHeight}px`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    setNavHeight();
    window.addEventListener('resize', setNavHeight);

    const back = document.getElementById('backToAdventure');
    if (back) back.addEventListener('click', () => setView('studio'));

    if (document.getElementById('studio')) initStudio();
    if (document.getElementById('library')) initLibrary();
  });

  // ------------------------------------------------------------------ Studio (home page)

  // Seconds in the room without finding anything new before the Hint button asks for attention
  const HINT_AFTER = 20;

  // Tour order. "topic" is the plain name of what's inside, shown on phones. "block" is the part of the page shown in the dialogue; "build" makes content
  // that only exists in the studio. "hash" is the link that opens it; "nav" is the menu item
  // to highlight when that differs.
  const HOTSPOTS = [
    { key: 'about', topic: 'About me', action: 'Talk to Rahul', hash: '#about', block: '#about-me',
      line: "Hey, I'm Rahul! I've been making games for over ten years: mobile hits, VR adventures and everything in between." },
    { key: 'upcoming-game', topic: 'Upcoming game', action: 'Play the arcade cabinet', hash: '#upcoming-game', block: '#upcoming-game > .section-container',
      line: "This cabinet is running my next game, Race_Time. It's still in development, but you can already play it on itch.io." },
    { key: 'portfolio', topic: 'Portfolio', action: 'Use the computer', build: buildPortfolio,
      line: 'My whole game library lives on this machine. Fifteen-plus published games and counting.' },
    { key: 'skills', topic: 'Skills', action: 'Browse the bookshelf', hash: '#skills', nav: '#about', block: '#skills',
      line: "Every engine and language I've levelled up in. The Unity books are the most worn out." },
    { key: 'experience', topic: 'Experience', action: 'Read the quest board', hash: '#experience', block: '#experience > .section-container', layout: 'quest-log',
      line: "Every team I've worked with, pinned up like quests. The one at the top is still in progress." },
    { key: 'awards', topic: 'Awards', action: 'Inspect the trophy shelf', hash: '#awards', block: '#awards > .section-container',
      line: "A few things I've won along the way. I dust them for special occasions." },
    { key: 'education', topic: 'Education', action: 'Look at the diplomas', hash: '#education', block: '#education-list',
      line: 'Where I trained before going pro. Framed, of course.' },
    { key: 'early-builds', topic: 'Student games', action: 'Open the box of old builds', hash: '#early-builds', nav: '#education', block: '#early-builds',
      line: 'Games I made as a student. Rough edges, lots of heart.' },
    { key: 'contact', topic: 'Contact', action: 'Pick up the telephone', hash: '#contact', block: '#contact > .section-container',
      line: "Got a game or app in mind? Leave a message and I'll get back to you." },
    { key: 'resume', topic: 'Résumé', action: 'Use the printer', build: buildResume,
      line: 'Hot off the press: my résumé, with my experience, skills and education in one PDF.' },
    { key: 'social', topic: 'Socials', action: 'Look out of the window', build: buildSocial,
      line: "That's the rest of the internet out there. Come say hi." },
  ];

  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function buildPortfolio() {
    const icons = ['racetime', 'gummyrescue', 'brainchild', 'startitan', 'tuktukrace', 'pipeskater', 'velawoods', 'projectecho']
      .map(n => `<img src="files/projecticons/icon_${n}.png" alt="" loading="lazy">`).join('');
    return el(`
      <div class="section-container studio-card">
        <h2 class="section-title"><small class="section-kicker" aria-hidden="true">Game Library</small><span>Portfolio</span></h2>
        <div class="studio-card-icons" aria-hidden="true">${icons}</div>
        <p>Published games and apps across Android, iOS, web and VR: casual mobile hits, puzzle and racing games, and more.
          Every one has its own cartridge in the library.</p>
        <div class="studio-card-actions">
          <a class="studio-btn primary" href="portfolio.html">&#127918; Open the game library</a>
        </div>
      </div>`);
  }

  function buildResume() {
    return el(`
      <div class="section-container studio-card">
        <h2 class="section-title"><small class="section-kicker" aria-hidden="true">Loot</small><span>Résumé</span></h2>
        <p>My experience, skills and education in one PDF, ready to save or print.</p>
        <div class="studio-card-actions">
          <a class="studio-btn primary" href="files/Resume_Rahul_Kaushik.pdf" download>&#128196; Download résumé (PDF)</a>
          <a class="studio-btn" href="files/Resume_Rahul_Kaushik.pdf" target="_blank" rel="noopener noreferrer">Open in a new tab</a>
        </div>
      </div>`);
  }

  function buildSocial() {
    const links = Array.from(document.querySelectorAll('#floatingSocial a')).map(a => {
      const label = a.getAttribute('aria-label') || '';
      const img = a.querySelector('img');
      return `<a class="studio-btn" href="${a.href}" target="_blank" rel="noopener noreferrer">
        ${img ? `<img src="${img.getAttribute('src')}" alt="">` : ''}${label}</a>`;
    }).join('');
    return el(`
      <div class="section-container studio-card">
        <h2 class="section-title"><small class="section-kicker" aria-hidden="true">Outside World</small><span>Find Me Online</span></h2>
        <p>Games, code, behind-the-scenes and the occasional post about what I'm building.</p>
        <div class="studio-card-actions studio-social">${links}</div>
      </div>`);
  }

  function initStudio() {
    const studio = document.getElementById('studio');
    const stage = document.getElementById('studioStage');
    const sentence = document.getElementById('studioSentence');
    const inventory = document.getElementById('studioInventory');
    const progress = document.getElementById('studioProgress');
    const dialogue = document.getElementById('dialogue');
    const box = dialogue.querySelector('.dialogue-box');
    const titleEl = document.getElementById('dialogueTitle');
    const lineEl = document.getElementById('dialogueLine');
    const lineFull = document.getElementById('dialogueLineFull');
    const lineGhost = document.getElementById('dialogueLineGhost');
    const body = document.getElementById('dialogueBody');
    const count = document.getElementById('dialogueCount');
    if (touch) sentence.textContent = sentence.dataset.touch;
    let restSentence = sentence.textContent; // shown whenever nothing is hovered
    function setRestSentence(text) {
      if (sentence.textContent === restSentence) sentence.textContent = text;
      restSentence = text;
    }

    const byKey = new Map(HOTSPOTS.map((h, i) => [h.key, Object.assign(h, { index: i })]));
    const explored = new Set(JSON.parse(read('studio-explored') || '[]').filter(k => byKey.has(k)));
    let current = null;
    let returnFocus = null;
    let typing = null;
    const borrowed = []; // [element, placeholder] pairs moved into the dialogue
    const cleanups = []; // undo functions for dialogue-only layouts (e.g. the quest log)

    // --- Hotspots and the "things in the room" list
    stage.querySelectorAll('.hotspot').forEach((btn, i) => {
      const spot = byKey.get(btn.dataset.hotspot);
      if (!spot) return;
      btn.setAttribute('aria-label', `${spot.action}: ${spot.topic}`);
      const topic = document.createElement('span');
      topic.className = 'hotspot-topic';
      topic.textContent = spot.topic;
      btn.appendChild(topic);
      btn.style.setProperty('--delay', `${(i * 0.37) % 2.4}s`);
      // labels go above an object; near the top edge there's no room, so tall objects get the
      // label inside their top edge and short ones get it underneath
      if (parseFloat(btn.style.getPropertyValue('--y')) < 40) {
        btn.classList.add(parseFloat(btn.style.getPropertyValue('--h')) >= 45 ? 'label-inside' : 'label-below');
      }
      if (!touch) {
        btn.addEventListener('mouseenter', () => { sentence.textContent = spot.action; });
        btn.addEventListener('focus', () => { sentence.textContent = spot.action; });
        btn.addEventListener('mouseleave', () => { sentence.textContent = restSentence; });
        btn.addEventListener('blur', () => { sentence.textContent = restSentence; });
      }
      btn.addEventListener('click', () => open(spot.key, btn));
      spot.button = btn;
    });

    HOTSPOTS.forEach(spot => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'inventory-item';
      b.innerHTML = `<span class="inventory-topic">${spot.topic}</span> <span class="inventory-action">${spot.action}</span>`;
      b.addEventListener('click', () => open(spot.key, b));
      if (!touch) {
        b.addEventListener('mouseenter', () => spot.button && spot.button.classList.add('is-hinted'));
        b.addEventListener('mouseleave', () => spot.button && spot.button.classList.remove('is-hinted'));
      }
      li.appendChild(b);
      inventory.appendChild(li);
      spot.item = b;
    });

    function updateProgress() {
      HOTSPOTS.forEach(s => {
        const seen = explored.has(s.key);
        s.item.classList.toggle('seen', seen);
        if (s.button) s.button.classList.toggle('seen', seen);
      });
      progress.textContent = `Things in the room · ${explored.size}/${HOTSPOTS.length} explored`;
    }
    updateProgress();

    function markExplored(key) {
      if (explored.has(key)) return;
      explored.add(key);
      stopNudge();
      store('studio-explored', JSON.stringify([...explored]));
      updateProgress();
      if (explored.size === HOTSPOTS.length) toast('&#127942; Achievement unlocked: explored the whole studio!');
    }

    function toast(html) {
      const t = el(`<div class="studio-toast" role="status">${html}</div>`);
      document.body.appendChild(t);
      setTimeout(() => t.classList.add('out'), 3500);
      setTimeout(() => t.remove(), 4200);
    }

    // --- Buttons in the bar
    document.getElementById('studioTour').addEventListener('click', e => open(HOTSPOTS[0].key, e.currentTarget));
    document.getElementById('studioQuick').addEventListener('click', () => setView('quick'));

    // --- Hint: opens the list of things in the room and flashes every object. Like a hint in a game,
    // it stays out of the way until the visitor hasn't found anything new for HINT_AFTER seconds.
    const hint = document.getElementById('studioHint');
    const things = document.getElementById('studioThings');
    const welcome = restSentence;
    let idle = 0;

    function stopNudge() {
      idle = 0;
      hint.classList.remove('nudge');
      setRestSentence(welcome);
    }

    hint.addEventListener('click', () => {
      const show = things.hidden;
      things.hidden = !show;
      hint.setAttribute('aria-expanded', String(show));
      stopNudge();
      layout();
      if (!show) return;
      studio.classList.add('hinting');
      setTimeout(() => studio.classList.remove('hinting'), 2600);
      // on phones the list opens below the screen: bring it into view
      things.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    setInterval(() => {
      // only time spent looking around the room counts, not reading a dialogue or being in another tab
      const looking = isAdventure() && !document.hidden && !current && things.hidden;
      if (!looking || explored.size === HOTSPOTS.length || hint.classList.contains('nudge')) return;
      idle += 1;
      if (idle < HINT_AFTER) return;
      hint.classList.add('nudge');
      setRestSentence(`Stuck? ${touch ? 'Tap' : 'Click'} Hint to see what's left.`);
    }, 1000);

    // --- Stage size: the whole room always fits the width of the screen, nothing to pan
    function layout() {
      if (!isAdventure()) return;
      if (tallRoom.matches) { stage.style.width = ''; return; } // sized in css/adventure.css
      const nav = document.querySelector('.top-navbar');
      const navH = nav ? nav.offsetHeight : 0;
      const ui = studio.querySelector('.studio-bar').offsetHeight + studio.querySelector('.studio-inventory').offsetHeight;
      const short = window.innerHeight < 500;
      // on a phone held sideways the room takes the whole screen and the controls scroll below it
      const avail = Math.max(220, window.innerHeight - navH - (short ? 0 : ui));
      // the picture's own shape, from the width/height on its <img>
      const art = stage.querySelector('.studio-art');
      const ratio = art ? art.getAttribute('width') / art.getAttribute('height') : 16 / 9;
      stage.style.width = `${Math.floor(Math.min(studio.clientWidth, avail * ratio))}px`; // rounding up would make the page scroll by 1px
    }
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    layout();

    // --- Dialogue
    function portrait() {
      const canvas = document.getElementById('dialoguePortrait');
      if (!canvas || canvas.dataset.drawn) return;
      const img = new Image();
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        const side = Math.min(img.width, img.height);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2 * 0.6, side, side, 0, 0, canvas.width, canvas.height);
        canvas.dataset.drawn = '1';
      };
      img.src = 'files/profilepicture.jpeg';
    }

    function type(text) {
      clearInterval(typing);
      lineFull.textContent = text;
      lineGhost.textContent = text; // invisible copy that holds the full line's space while it types
      if (reduceMotion) { lineEl.textContent = text; lineEl.classList.add('done'); return; }
      let i = 0;
      lineEl.textContent = '';
      lineEl.classList.remove('done');
      typing = setInterval(() => {
        i += 2;
        lineEl.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(typing); lineEl.classList.add('done'); }
      }, 22);
      lineEl.onclick = () => { clearInterval(typing); lineEl.textContent = text; lineEl.classList.add('done'); };
    }

    function returnBorrowed() {
      while (cleanups.length) cleanups.pop()();
      while (borrowed.length) {
        const [node, placeholder] = borrowed.pop();
        node.style.zoom = '';
        placeholder.replaceWith(node);
      }
      body.textContent = '';
    }

    // On laptops and desktops, shrink the content a little (not below MIN_ZOOM) so it fits the
    // dialogue without scrolling. Phones keep normal scrolling: shrinking there would be unreadable.
    const MIN_ZOOM = 0.7;
    function fitsAt(node, zoom) {
      node.style.zoom = zoom;
      return body.scrollHeight <= body.clientHeight + 1;
    }
    // shrinking lets text wrap into fewer lines, so height doesn't fall in step with the zoom:
    // search for the largest zoom that fits
    function bestZoom(node) {
      if (fitsAt(node, '')) return 1;
      if (!fitsAt(node, MIN_ZOOM)) return MIN_ZOOM;
      let lo = MIN_ZOOM;
      let hi = 1;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        if (fitsAt(node, mid.toFixed(3))) lo = mid;
        else hi = mid;
      }
      return lo;
    }
    function fit() {
      const node = body.firstElementChild;
      if (!node || dialogue.hidden) return;
      // cards animate every size change ("transition: all"), which would play out after the
      // measuring and overflow the box: switch that off while the size is worked out
      node.classList.add('is-fitting');
      node.style.zoom = '';
      if (window.innerWidth < 768) {
        node.getBoundingClientRect();
        node.classList.remove('is-fitting');
        return;
      }
      let zoom;
      const cards = Array.from(node.querySelectorAll('.quest-mode .experience-card'));
      if (cards.length) {
        // quest log: size for the longest job, so the text doesn't change size between jobs
        const active = cards.findIndex(card => card.classList.contains('is-active'));
        zoom = 1;
        cards.forEach((card, i) => {
          cards.forEach((other, j) => other.classList.toggle('is-active', i === j));
          zoom = Math.min(zoom, bestZoom(node));
        });
        cards.forEach((card, j) => card.classList.toggle('is-active', j === active));
      } else {
        zoom = bestZoom(node);
      }
      node.style.zoom = zoom === 1 ? '' : zoom.toFixed(3);
      node.getBoundingClientRect(); // apply the final size before animations come back on
      node.classList.remove('is-fitting');
    }
    window.addEventListener('resize', fit);

    // Experience as a quest log: a list of jobs on the left, the chosen one's details on the right
    function questLog(container) {
      const grid = container.querySelector('.experience-grid');
      if (!grid) return () => {};
      const cards = Array.from(grid.querySelectorAll('.experience-card'));
      const list = document.createElement('div');
      list.className = 'quest-list';
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', 'Jobs');
      const tabs = cards.map((card, i) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'quest-tab';
        tab.setAttribute('role', 'tab');
        const title = document.createElement('span');
        title.className = 'quest-tab-title';
        title.textContent = card.querySelector('.experience-title')?.textContent.trim() || `Quest ${i + 1}`;
        const date = document.createElement('span');
        date.className = 'quest-tab-date';
        date.textContent = card.querySelector('.experience-date')?.textContent.trim() || '';
        if (/present/i.test(date.textContent)) tab.classList.add('in-progress');
        tab.append(title, date);
        tab.addEventListener('click', () => select(i));
        tab.addEventListener('keydown', e => {
          const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
          if (!step) return;
          e.preventDefault();
          const next = (i + step + cards.length) % cards.length;
          select(next);
          tabs[next].focus();
        });
        list.appendChild(tab);
        return tab;
      });
      function select(index) {
        cards.forEach((card, j) => card.classList.toggle('is-active', j === index));
        tabs.forEach((tab, j) => {
          tab.setAttribute('aria-selected', String(j === index));
          tab.tabIndex = j === index ? 0 : -1;
        });
      }
      container.classList.add('quest-mode');
      grid.prepend(list);
      select(0);
      return () => {
        list.remove();
        container.classList.remove('quest-mode');
        cards.forEach(card => card.classList.remove('is-active'));
      };
    }

    function fill(spot) {
      returnBorrowed();
      let node;
      if (spot.build) {
        node = spot.build();
      } else {
        const source = document.querySelector(spot.block);
        if (!source) return;
        const placeholder = document.createComment(`studio: ${spot.key}`);
        source.before(placeholder);
        borrowed.push([source, placeholder]);
        node = source;
      }
      node.classList.add('visible');
      node.querySelectorAll('.animate-on-scroll, .animate-left, .animate-right').forEach(n => n.classList.add('visible'));
      body.appendChild(node);
      if (spot.layout === 'quest-log') cleanups.push(questLog(node));
      body.scrollTop = 0;
      // refit once the dialogue is showing, and again as pictures arrive
      requestAnimationFrame(fit);
      setTimeout(fit, 400); // and once the opening animation has settled
      node.querySelectorAll('img').forEach(img => {
        if (!img.complete) img.addEventListener('load', fit, { once: true });
      });
    }

    function setActiveNav(hash) {
      document.querySelectorAll('.nav a[href^="#"], .mobile-nav a[href^="#"]').forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === (hash || '#home'));
      });
    }

    function open(key, from) {
      const spot = byKey.get(key);
      if (!spot) return;
      if (!current) returnFocus = from || document.activeElement;
      current = spot;
      portrait();
      titleEl.textContent = spot.action;
      count.textContent = `${spot.index + 1} / ${HOTSPOTS.length}`;
      fill(spot);
      dialogue.hidden = false;
      document.body.classList.add('dialogue-open');
      type(spot.line);
      setActiveNav(spot.nav || spot.hash);
      markExplored(spot.key);
      box.focus({ preventScroll: true });
    }

    function close() {
      if (!current) return;
      clearInterval(typing);
      returnBorrowed();
      dialogue.hidden = true;
      document.body.classList.remove('dialogue-open');
      current = null;
      setActiveNav('#home');
      if (history.replaceState && location.hash) history.replaceState(null, '', location.pathname + location.search);
      if (returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
    }

    function step(delta) {
      if (!current) return;
      const next = HOTSPOTS[(current.index + delta + HOTSPOTS.length) % HOTSPOTS.length];
      open(next.key);
    }

    document.getElementById('dialogueClose').addEventListener('click', close);
    document.getElementById('dialoguePrev').addEventListener('click', () => step(-1));
    document.getElementById('dialogueNext').addEventListener('click', () => step(1));
    dialogue.addEventListener('click', e => { if (e.target === dialogue) close(); });

    document.addEventListener('keydown', e => {
      if (!current) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        // keep keyboard focus inside the dialogue
        const focusable = Array.from(box.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
          .filter(n => n.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // --- Navbar links (index.js hands "#section" links over to us in the studio view)
    function openFromHash(hash) {
      if (!hash || hash === '#home' || hash === '#') { close(); return; }
      const spot = HOTSPOTS.find(s => s.hash === hash);
      if (spot) open(spot.key);
    }

    window.siteAdventure.openFromHash = openFromHash;
    window.siteAdventure.close = close;
    if (isAdventure()) setActiveNav('#home');

    // Arriving with a link such as index.html#experience (e.g. from the portfolio page)
    if (isAdventure() && location.hash) {
      window.addEventListener('load', () => setTimeout(() => openFromHash(location.hash), 650));
    }

    // Switching views from elsewhere: close the dialogue and size the stage
    const observer = new MutationObserver(() => {
      if (!isAdventure()) {
        close();
      } else {
        layout();
        setActiveNav('#home');
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  // ------------------------------------------------------------------ Library (portfolio page)

  function initLibrary() {
    const shelf = document.getElementById('libraryShelf');
    const sentence = document.getElementById('librarySentence');
    const defaultSentence = sentence.textContent;
    const cards = Array.from(document.querySelectorAll('.portfolio-grid .project-card'));

    document.getElementById('libraryQuick').addEventListener('click', () => setView('quick'));

    cards.forEach(card => {
      const title = card.querySelector('.project-title')?.textContent.trim() || 'Game';
      const img = card.querySelector('.project-image');
      const engines = Array.from(card.querySelectorAll('.tech-stack-highlight img'))
        .map(i => (i.getAttribute('alt') || '').split(' ')[0]).filter(Boolean);
      const engine = engines[0] || '';
      const cart = document.createElement('button');
      cart.type = 'button';
      cart.className = `cartridge engine-${engine.toLowerCase() || 'other'}`;
      cart.dataset.title = title;
      cart.setAttribute('aria-label', `${title}${engines.length ? ` (${engines.join(' and ')})` : ''}: view details`);
      cart.innerHTML = `
        <span class="cartridge-label">${img ? `<img src="${img.getAttribute('src')}" alt="" loading="lazy">` : ''}</span>
        <span class="cartridge-name">${title}</span>
        <span class="cartridge-engine">${engines.join('/')}</span>`;
      const describe = `Look at ${title}${engines.length ? ` (${engines.join(' and ')})` : ''}`;
      cart.addEventListener('mouseenter', () => { sentence.textContent = describe; });
      cart.addEventListener('focus', () => { sentence.textContent = describe; });
      cart.addEventListener('mouseleave', () => { sentence.textContent = defaultSentence; });
      cart.addEventListener('blur', () => { sentence.textContent = defaultSentence; });
      cart.addEventListener('click', () => {
        const btn = card.querySelector('.view-features-btn');
        if (btn) btn.click();
      });
      shelf.appendChild(cart);
    });

    // Mark this week's featured game (portfolio.js fills #featuredGrid after load)
    const featured = document.getElementById('featuredGrid');
    function markFeatured() {
      const names = Array.from(document.querySelectorAll('#featuredGrid .project-title')).map(n => n.textContent.trim());
      shelf.querySelectorAll('.cartridge').forEach(c => {
        const on = names.includes(c.dataset.title);
        c.classList.toggle('featured', on);
        if (on) c.title = "This week's featured game";
      });
    }
    if (featured) new MutationObserver(markFeatured).observe(featured, { childList: true });
    markFeatured();
  }
})();
