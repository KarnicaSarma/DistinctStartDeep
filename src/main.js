const SLIDE_IMAGES = [
  '/images/nurse.webp',
  '/images/astronaut.webp',
  '/images/snowglobe.webp',
  '/images/flag.webp',
  '/images/vr.webp',
];

const INTRO_PAUSE_MS = 900;
const ENTRANCE_DURATION_MS = 1100;
const SLIDE_HOLD_MS = 4000;
const CORNER_IN_DURATION_MS = 500;
const ZOOM_OUT_DURATION_MS = 500;

const baseImage = document.getElementById('baseImage');
const incomingLayer = document.getElementById('incomingLayer');
const incomingImage = document.getElementById('incomingImage');

let currentIndex = 0;
let slideshowTimer = null;
let hasPlayedIntro = false;

/**
 * Preload and decode all slideshow images so transitions never flicker.
 */
function preloadImages(sources) {
  return Promise.all(
    sources.map((src) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === 'function') {
        return img.decode().catch(() => {});
      }
      return new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });
    })
  );
}

/**
 * Schedule a single slideshow step, ensuring only one timer runs at a time.
 */
function scheduleNext(callback, delayMs) {
  if (slideshowTimer !== null) {
    clearTimeout(slideshowTimer);
  }
  slideshowTimer = setTimeout(callback, delayMs);
}

/**
 * Transition to the next image using:
 * 1) Bottom-left corner-in clip-path reveal (500ms)
 * 2) Smooth zoom-out from 1.14 -> 1.0 (500ms)
 */
function transitionToNextSlide() {
  const nextIndex = (currentIndex + 1) % SLIDE_IMAGES.length;
  const nextSrc = SLIDE_IMAGES[nextIndex];

  // Reset incoming layer to initial clipped + zoomed-in state
  incomingLayer.classList.remove('is-corner-in', 'is-zoom-out');
  incomingImage.src = nextSrc;

  // Force reflow so the initial state is committed before starting Phase 1
  void incomingLayer.offsetWidth;

  // Animation 1: Bottom-left corner-in (500ms)
  incomingLayer.classList.add('is-corner-in');

  scheduleNext(() => {
    // Animation 2: Zoom-out (500ms)
    incomingLayer.classList.add('is-zoom-out');

    scheduleNext(() => {
      // Promote incoming image to base layer seamlessly
      baseImage.src = nextSrc;
      currentIndex = nextIndex;

      requestAnimationFrame(() => {
        incomingLayer.classList.remove('is-corner-in', 'is-zoom-out');
      });

      // Hold the newly displayed image for 4 seconds before next transition
      scheduleNext(transitionToNextSlide, SLIDE_HOLD_MS);
    }, ZOOM_OUT_DURATION_MS);
  }, CORNER_IN_DURATION_MS);
}

/**
 * Run the nurse introduction once per page load, then start the 4s slideshow loop.
 */
function startShowcase() {
  if (hasPlayedIntro) return;
  hasPlayedIntro = true;

  const minPause = new Promise((resolve) => setTimeout(resolve, INTRO_PAUSE_MS));

  Promise.all([preloadImages(SLIDE_IMAGES), minPause]).then(() => {
    requestAnimationFrame(() => {
      // Trigger simultaneous nurse shrink + left/right interface entrance
      document.body.classList.remove('is-intro');

      // Wait for entrance to settle, then hold nurse for 4s before astronaut
      scheduleNext(() => {
        scheduleNext(transitionToNextSlide, SLIDE_HOLD_MS);
      }, ENTRANCE_DURATION_MS);
    });
  });
}

startShowcase();
