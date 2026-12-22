# Rahul Kaushik — Game Developer Portfolio

Personal website and game portfolio of Rahul Kaushik, a game developer and development team lead working with Unity, Unreal, Godot and Flutter.

**Live site:** https://gamedevkaushik.github.io/rahul-kaushik-site/

## Pages

| Page | What it shows |
|---|---|
| [`index.html`](index.html) | Home: intro, upcoming game, about and technical skills, work experience, awards, education and a contact form |
| [`portfolio.html`](portfolio.html) | A "Featured Game" that changes every week, plus cards for all published projects with a details popup |

Each page has two views:

- **Point-and-click view (default).** The home page opens on a pixel-art game studio. Clicking an object, such as the trophy shelf, the quest board or Rahul himself, opens a dialogue box with that part of the page. There's a guided tour and a Hint button. Hint flashes every object and opens a list of things in the room that tracks what you've explored. It starts closed, and the button lights up when a visitor hasn't found anything new for 20 seconds (`HINT_AFTER` in `js/adventure.js`). The portfolio page opens on a game library: a shelf with one cartridge per project, which opens the details popup.
- **Quick view.** The plain scrolling page with everything on it, for anyone who wants the facts fast. The **Quick view** button switches to it and a **Back to the studio** button switches back. The choice is remembered in the browser.

Both pages work on desktop and mobile. Below 1280px wide the navbar becomes a hamburger menu, and on phones the social links move into that menu. On phones and tablets held upright, the studio is drawn as two floors so the whole room fits on the screen. Touch screens always show a name on each object ("Experience", "Contact"), since there is no mouse to hover with.

## Design

The site uses a **retro arcade** look: a near-black "cabinet" background with faint CRT scanlines, arcade yellow, red and green, chunky pixel borders and pixel fonts. Each section title has a small game-themed label above it, for example "Quest Log" above Experience and "Achievements Unlocked" above Awards.

The arcade design lives in [`css/theme-arcade.css`](css/theme-arcade.css), layered on top of the page stylesheets. It applies through `data-theme="arcade"` on the `<html>` tag of both pages, so removing that attribute and the stylesheet link brings back the plain base design.

The point-and-click views live in [`css/adventure.css`](css/adventure.css) and [`js/adventure.js`](js/adventure.js). Every piece of content is written once, in the normal page: while a dialogue is open, `js/adventure.js` moves that part of the page into it, and puts it back when the dialogue closes.

## Tech

- Plain HTML, CSS and JavaScript: no framework, no build step and no dependencies to install
- Fonts from Google Fonts: Press Start 2P (headings and buttons) and VT323 (text)
- Hosted on GitHub Pages

## Project structure

```
index.html              Home page
portfolio.html          Portfolio page
css/index.css           Styles for the home page
css/portfolio.css       Styles for the portfolio page
css/theme-arcade.css    Retro arcade design, shared by both pages
css/adventure.css       Point-and-click views: studio, dialogue box, game library
js/index.js             Home page: menus, scroll effects, contact form
js/portfolio.js         Portfolio page: featured game data and rotation, popup, menus
js/adventure.js         Point-and-click views: hotspots, dialogues, tour, library, view switch
tools/build_scene.py    Draws the studio pictures (see "The studio scene" below)
files/
  scene/studio.svg           The pixel-art studio as one wide room, made by tools/build_scene.py
  scene/studio-tall.svg      The same studio on two floors, for phones and tablets held upright
  Resume_Rahul_Kaushik.pdf   Résumé linked from the navbar
  profilepicture.jpeg        Hero photo
  projecticons/              Project and game icons
  companylogos/              Logos for the Experience section
  gameengines/               Unity, Unreal, Godot and Flutter logos
  socialprofiles/            Social media icons
app-ads.txt             AdMob authorised-sellers file (keep at the site root)
google*.html            Google Search Console verification (do not delete)
```

## Run locally

Serve the folder with any static web server. For example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/index.html.

Opening the HTML files directly from disk mostly works, but a local server behaves exactly like the live site.

## Updating content

### Add a project to the portfolio

1. Put the project's icon in `files/projecticons/`.
2. In `portfolio.html`, copy an existing `<div class="project-card">` block inside `.portfolio-grid` and edit:
   - `data-features`: a JSON list of features, shown in the "View Features" popup
   - the image, title and description
   - the engine badge (`.tech-stack-highlight`), using a logo from `files/gameengines/`. For a project built with more than one engine, see the Measure PM card.
   - the store links in `.project-links`

### Featured game of the week

The featured game is chosen in `js/portfolio.js`:

- `featuredGamesPool` holds the data for each game that can be featured. `tech` can be one engine (`'Unity'`) or a list (`['Flutter', 'Unity']`).
- `gameOrder` in `selectFeaturedGames()` sets the rotation order. The game changes every week, counted from 1 January 2025.

To feature a new game, add it to both `featuredGamesPool` and `gameOrder`.

### Home page

Experience, skills, awards and education are written directly in `index.html`. Experience durations (for example "5+ Years") are typed in by hand, so update them as time passes.

### The studio scene

- **What each object says and shows:** the `HOTSPOTS` list at the top of `js/adventure.js`. Each entry has the action ("Read the quest board"), the plain name shown on phones ("Experience"), Rahul's line, and either `block` (the part of `index.html` to show) or `build` (content only the studio has, such as the printer's résumé download).
- **Where the clickable areas are:** the `<button class="hotspot">` elements in the `#studio` section of `index.html`. `--x`, `--y`, `--w` and `--h` are the position in the wide picture, in its own 320×162 pixels. `--px`, `--py`, `--pw` and `--ph` are the position in the tall one (196×246).
- **The pictures themselves:** edit `tools/build_scene.py` and run it from the repository root. It rewrites both pictures in `files/scene/`. Each object is drawn once and placed in both rooms, so a change to an object shows up in both. If you move an object, move its hotspot too.

```bash
python3 tools/build_scene.py
```

New portfolio projects get a cartridge automatically: the shelf is built from the project cards in `portfolio.html`.

### Résumé

Replace `files/Resume_Rahul_Kaushik.pdf` and keep the same file name, so the navbar links keep working.

### Making changes show up

The CSS, JavaScript and studio picture are linked with a version number, such as `css/adventure.css?v=16`. Browsers keep their own copy of these files, so after changing one, raise the number in both `index.html` and `portfolio.html` (for example from `?v=16` to `?v=17`). Every visitor then gets the new file instead of the copy they already have.

## Deployment

GitHub Pages publishes the root of the `main` branch. Anything merged into `main` is live within a few minutes. There is no build step.
