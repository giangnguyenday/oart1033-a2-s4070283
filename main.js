//WORKS CARD SLIDERS
const navLinks = document.querySelectorAll('.nav-link');
const contactPill = document.querySelector('.contact-pill[data-scroll-target]');
const sections = document.querySelectorAll('.page-section');
const navToggle = document.getElementById('nav-toggle');
const mobileNav = document.getElementById('mobile-nav');
const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');
const mobileNavClose = document.getElementById('mobile-nav-close');
const workDeck = document.getElementById('works-deck');
const workOverlay = document.getElementById('work-overlay');
const overlayCloseButton = document.getElementById('work-overlay-close');
const overlayTitle = document.getElementById('overlay-title');
const overlayDescription = document.getElementById('overlay-description');
const overlayTag = document.getElementById('overlay-tag');
const overlayYear = document.getElementById('overlay-year');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayMedia = document.getElementById('overlay-media');
const prevBtn = document.getElementById('prev-card');
const nextBtn = document.getElementById('next-card');
let isCarouselMode = false;

// GALLERY OVERLAY ELEMENTS
const galleryOverlay      = document.getElementById('gallery-overlay');
const galleryOverlayClose = document.getElementById('gallery-overlay-close');
const galleryOverlayBack  = document.getElementById('gallery-overlay-backdrop');
const galleryTitle        = document.getElementById('gallery-overlay-title');
const galleryDescription  = document.getElementById('gallery-overlay-description');
const galleryYear         = document.getElementById('gallery-overlay-year');
const galleryKicker       = document.getElementById('gallery-overlay-kicker');
const galleryLink         = document.getElementById('gallery-overlay-link');
const galleryGrid         = document.getElementById('gallery-grid');
const galleryLightbox     = document.getElementById('gallery-lightbox');
const galleryLbImg        = document.getElementById('gallery-lb-img');
const galleryLbPrev       = document.getElementById('gallery-lb-prev');
const galleryLbNext       = document.getElementById('gallery-lb-next');
const galleryLbClose      = document.getElementById('gallery-lb-close');
let galleryImages = [];
let lightboxIndex = 0;


let workDeckReady = false;
let cardGap = 180;
let cardWidth = 500;
let mobile = window.innerWidth < 900;
let activeCardIndex = -1;
let navCloseTimer = null;

function isMobileNavOpen() {
  return !!mobileNav && !mobileNav.hidden && mobileNav.classList.contains('is-open');
}

function openMobileNav() {
  if (!navToggle || !mobileNav || !mobileNavBackdrop) return;
  window.clearTimeout(navCloseTimer);
  mobileNav.hidden = false;
  mobileNavBackdrop.hidden = false;
  navToggle.classList.add('is-open');
  navToggle.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => {
    mobileNav.classList.add('is-open');
    mobileNavBackdrop.classList.add('is-open');
  });
}

function closeMobileNav() {
  if (!navToggle || !mobileNav || !mobileNavBackdrop) return;
  window.clearTimeout(navCloseTimer);
  mobileNav.classList.remove('is-open');
  mobileNavBackdrop.classList.remove('is-open');
  navToggle.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navCloseTimer = window.setTimeout(() => {
    mobileNav.hidden = true;
    mobileNavBackdrop.hidden = true;
  }, 220);
}

function toggleMobileNav() {
  if (!navToggle || !mobileNav) return;
  if (!isMobileNavOpen()) {
    openMobileNav();
  } else {
    closeMobileNav();
  }
}

//GALLERY OVERLAY FOR CARD 3 AND 4

function openGalleryOverlay(cardElement) {
  if (!galleryOverlay) return;

  galleryTitle.textContent       = cardElement.dataset.title || '';
  galleryDescription.textContent = cardElement.dataset.description || '';
  galleryYear.textContent        = cardElement.dataset.year || '';
  galleryKicker.textContent      = cardElement.dataset.tag || '';
  if (galleryLink) galleryLink.href = cardElement.dataset.link || '#';

  try {
    galleryImages = JSON.parse(cardElement.dataset.galleryImages || '[]');
  } catch (e) {
    galleryImages = [];
  }

//MASONRY GRID
  galleryGrid.innerHTML = '';
  galleryImages.forEach((imgObj, idx) => {
    const item = document.createElement('div');
    item.className = `gallery-item size-${imgObj.size || 'small'}`;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', `Open illustration ${idx + 1}`);

    const img = document.createElement('img');
    img.src = imgObj.src;
    img.alt = imgObj.alt || `Illustration ${idx + 1}`;
    img.loading = 'lazy';

    item.appendChild(img);
    item.addEventListener('click', () => openLightbox(idx));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(idx); }
    });
    galleryGrid.appendChild(item);
  });

  galleryOverlay.hidden = false;
  galleryOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('work-overlay-open');
}

function closeGalleryOverlay() {
  if (!galleryOverlay) return;
  closeLightbox();
  galleryOverlay.hidden = true;
  galleryOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('work-overlay-open');
}

//LIGHTBOX
function openLightbox(index) {
  lightboxIndex = index;
  galleryLbImg.src = galleryImages[lightboxIndex].src;
  galleryLbImg.alt = galleryImages[lightboxIndex].alt || `Illustration ${lightboxIndex + 1}`;
  galleryLightbox.hidden = false;
}

function closeLightbox() {
  if (!galleryLightbox) return;
  galleryLightbox.hidden = true;
  galleryLbImg.src = '';
}

function stepLightbox(dir) {
  lightboxIndex = (lightboxIndex + dir + galleryImages.length) % galleryImages.length;
  galleryLbImg.src = galleryImages[lightboxIndex].src;
  galleryLbImg.alt = galleryImages[lightboxIndex].alt || `Illustration ${lightboxIndex + 1}`;
}

// GALLERY OVERLAY event listeners
if (galleryOverlayClose) galleryOverlayClose.addEventListener('click', closeGalleryOverlay);
if (galleryOverlayBack)  galleryOverlayBack.addEventListener('click', closeGalleryOverlay);
if (galleryLbClose)      galleryLbClose.addEventListener('click', closeLightbox);
if (galleryLbPrev)       galleryLbPrev.addEventListener('click', () => stepLightbox(-1));
if (galleryLbNext)       galleryLbNext.addEventListener('click', () => stepLightbox(1));

// KEYBOARD COMMAND - arrow keys for lightbox, Escape for both
document.addEventListener('keydown', (e) => {
  if (!galleryOverlay || galleryOverlay.hidden) return;
  if (!galleryLightbox.hidden) {
    if (e.key === 'ArrowLeft')  stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
    if (e.key === 'Escape')     closeLightbox();
  } else {
    if (e.key === 'Escape') closeGalleryOverlay();
  }
});

document.addEventListener('keydown', (e) => {
  if (!workOverlay || workOverlay.hidden) return;
  if (e.key === 'Escape') closeWorkOverlay();
});



//CARD OVERLAY INSIDE
function openWorkOverlay(cardElement) {
  if (!workOverlay) return;
  
  //DATA FROM HTML
  const title = cardElement.dataset.title;
  const tag = cardElement.dataset.tag;
  const year = cardElement.dataset.year;
  const description = cardElement.dataset.description;
  const videoUrl = cardElement.dataset.video;      
  
  //BOTH IMAGE PICKS FOR FALLBACK
  const mainImg = cardElement.dataset.mainImg;      // data-main-img
  const overviewImg = cardElement.dataset.overviewImg; // data-overview-img
  
  const projectLink = cardElement.dataset.link;     
  
  // GRADIENT FOR JUST IN CASE
  const artGradient = getComputedStyle(cardElement).getPropertyValue('--card-art');

  //DETAILS & DESCRIPTION CONTENT
  overlayTitle.textContent = title;
  overlayDescription.textContent = description;
  overlayYear.textContent = year;
  overlayKicker.textContent = tag;

  //VIEW PROJECT BUTTON
  const overlayLinkBtn = document.getElementById('overlay-link');
  if (overlayLinkBtn) {
    overlayLinkBtn.href = projectLink; 
  }

  //MEDIA INSIDE OVERLAY
  //youTube Video
  if (videoUrl) {
    overlayMedia.innerHTML = `<iframe src="${videoUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    overlayMedia.style.backgroundImage = 'none'; 
  } 
  else {
  
    overlayMedia.innerHTML = ''; 

    // PRIORITY: Use Main Image first, then Overview Image as fallback
    const finalImgPath = mainImg || overviewImg;

    if (finalImgPath) {
      // Clean the path in case there is a "url()" wrapper
      const cleanPath = finalImgPath.replace(/^url\(['"]?|['"]?\)$/g, '');
      overlayMedia.style.backgroundImage = `url(${cleanPath})`;
    } 
    else {
      // PRIORITY: Final Fallback to the gradient color
      overlayMedia.style.backgroundImage = artGradient;
    }
  }

  workOverlay.hidden = false;
  workOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('work-overlay-open');
}

function closeWorkOverlay() {
  if (!workOverlay) return;
  workOverlay.hidden = true;
  workOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('work-overlay-open');
}

function resizeShowcaseCards() {
  mobile = window.innerWidth < 900;
  isCarouselMode = window.innerWidth <= 768;
  
  cardWidth = 500;
  if (window.innerHeight < 900) cardWidth = 400;
  if (window.innerHeight < 750) cardWidth = 300;
  
  cardGap = mobile ? 66 : 100;
  
  if (!workDeck) return;
  workDeck.style.setProperty('--card-width', `${cardWidth}px`);
  workDeck.style.setProperty('--card-gap', `${cardGap}px`);
}

function clearCardOffsets() {
  if (!workDeck) return;

  workDeck.style.transform = '';
  workDeck.style.setProperty('--deck-shift', '0px');
  const cards = Array.from(workDeck.querySelectorAll('.work-card'));
  cards.forEach((card) => {
    card.classList.remove('is-hovered');
    card.style.setProperty('--space-offset', '0px');
    card.style.opacity = '';
    const baseZ = Number(card.dataset.baseZ || 1);
    card.style.zIndex = String(baseZ);
  });
}

// UPDATE: setActiveCard HANDLE DIFFERENT BEHAVIORS
function setActiveCard(index) {
  if (!workDeck) return;
  const cards = Array.from(workDeck.querySelectorAll('.work-card'));
  if (!cards.length) return;

  if (index < 0 || index >= cards.length) {
    activeCardIndex = -1;
    clearCardOffsets();
    return;
  }

  activeCardIndex = index;

  if (isCarouselMode) {

    const currentCardWidth = window.innerWidth * 0.8;
    const currentGap = 32; //GAP BETWEEN CARDS

    // DECK SHIFTS DIRECTION HEREEE
const offset = -(index * (currentCardWidth + currentGap));

    workDeck.style.transform = `translate3d(${offset}px, 0, 0)`;

    cards.forEach((card, i) => {
      card.classList.toggle('is-hovered', i === index);
      card.style.setProperty('--space-offset', '0px');
      card.style.zIndex = i === index ? '10' : '1';
      card.style.opacity = i === index ? '1' : '0.7';
    });

  } else {
    // --- SLIDE MODE (Original Desktop Logic) ---
    const revealSpace = (cardWidth - cardGap + 60) * 0.8;
    const centerIndex = (cards.length - 1) / 2;
    const distanceFromCenter = activeCardIndex - centerIndex;
    const maxDeckShift = revealSpace * 0.75;
    const rawDeckShift = distanceFromCenter * (cardGap * 0.5);
    const deckShift = Math.max(-maxDeckShift, Math.min(maxDeckShift, rawDeckShift));
    const activeVisualIndex = (cards.length - 1) - activeCardIndex;

    workDeck.style.setProperty('--deck-shift', `${deckShift}px`);

    cards.forEach((card, i) => {
      card.style.opacity = "1"; 
      card.classList.toggle('is-hovered', i === activeCardIndex);
      const baseZ = Number(card.dataset.baseZ || (i + 1));
      card.style.zIndex = String(baseZ);
      if (i === activeCardIndex) {
        card.style.setProperty('--space-offset', '0px');
        return;
      }
      const visualIndex = (cards.length - 1) - i;
      if (visualIndex < activeVisualIndex) {
        card.style.setProperty('--space-offset', `${-revealSpace}px`);
      } else {
        card.style.setProperty('--space-offset', `${revealSpace}px`);
      }
    });
  }
}

//EVENT LISTENER FOR CAROUSEL BUTTONS
if (prevBtn && nextBtn) {
prevBtn.addEventListener('click', () => {
  // Back: toward card-12 = decrease slot = increase DOM index... 
  // but now slot 0 IS card-12, so Back means lower index
  if (activeCardIndex > 0) setActiveCard(activeCardIndex - 1);
});

nextBtn.addEventListener('click', () => {
  // Next: toward card-3 = higher slot = higher DOM index
  const cards = document.querySelectorAll('.work-card');
  if (activeCardIndex < cards.length - 1) setActiveCard(activeCardIndex + 1);
});
}

//RESIZING WILL SWITCH TO ANOTHER MODE
window.addEventListener('resize', () => {
  resizeShowcaseCards();
  if (activeCardIndex >= 0) setActiveCard(activeCardIndex);
});

function initWorkDeck() {
  if (!workDeck || workDeckReady) return;

  const cards = workDeck.querySelectorAll('.work-card');
  
  cards.forEach((card, index) => {


    const overviewImg = card.dataset.overviewImg; 
    const mainImg = card.dataset.mainImg;
    const imageDiv = card.querySelector('.work-image');
    
    const finalImgPath = overviewImg || mainImg;

    if (finalImgPath && imageDiv) {
      const cleanPath = finalImgPath.replace(/^url\(['"]?|['"]?\)$/g, '');
      imageDiv.style.backgroundImage = `url(${cleanPath})`;
    }

    
    card.tabIndex = 0;
    card.dataset.baseZ = String(index + 1);
    card.style.zIndex = String(index + 1);

    card.addEventListener('mouseenter', () => setActiveCard(index));
    card.addEventListener('focus', () => setActiveCard(index));
    card.addEventListener('click', () => {
      if (card.dataset.gallery === 'true') {
        openGalleryOverlay(card);
      } else {
        openWorkOverlay(card);
      }
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (card.dataset.gallery === 'true') {
          openGalleryOverlay(card);
        } else {
          openWorkOverlay(card);
        }
      }
    });
    card.addEventListener('mouseleave', () => {
      if (!isCarouselMode && activeCardIndex === index) setActiveCard(-1);
    });
    card.addEventListener('blur', () => {
      if (!isCarouselMode && activeCardIndex === index) setActiveCard(-1);
    });
  });

  workDeck.addEventListener('mouseleave', () => {
    if (!isCarouselMode) setActiveCard(-1);
  });
  resizeShowcaseCards();
  clearCardOffsets();

  if (isCarouselMode) {
    const allCards = workDeck.querySelectorAll('.work-card');
    setActiveCard(0);
  }
  workDeckReady = true;
}

function showSection(targetId) {
  sections.forEach((section) => {
    const isTarget = section.id === targetId;
    section.classList.toggle('active', isTarget);
    section.hidden = !isTarget;
  });

  document.body.classList.toggle('home-locked', targetId === 'home');

  navLinks.forEach((link) => {
    const isActive = link.dataset.target === targetId;
    link.classList.toggle('active', isActive);
  });

  if (targetId === 'works') {
    initWorkDeck();
    resizeShowcaseCards();
    if (activeCardIndex >= 0) setActiveCard(activeCardIndex);
  } else if (targetId === 'about') {

//GSAP SCROLL TRIGGER EMPLOYED HERE
    initAboutScrollTrigger();
  } else {
    setActiveCard(-1);
    closeWorkOverlay();
    closeGalleryOverlay();
  }

  history.replaceState(null, '', `#${targetId}`);
  closeMobileNav();
  window.dispatchEvent(new CustomEvent('sectionchange', { detail: { targetId } }));
}

function scrollToElementById(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

let aboutScrollReady = false;

function getAboutStickerCenterOffset(element, axis) {
  const aboutWrap = document.querySelector('.about-ava-wrap');
  if (!aboutWrap) return 0;

  const wrapRect = aboutWrap.getBoundingClientRect();
  const stickerRect = element.getBoundingClientRect();
  const wrapCenterX = wrapRect.left + (wrapRect.width / 2);
  const wrapCenterY = wrapRect.top + (wrapRect.height / 2);
  const stickerCenterX = stickerRect.left + (stickerRect.width / 2);
  const stickerCenterY = stickerRect.top + (stickerRect.height / 2);

  return axis === 'x'
    ? wrapCenterX - stickerCenterX
    : wrapCenterY - stickerCenterY;
}

function initAboutScrollTrigger() {
  if (aboutScrollReady) {
    ScrollTrigger.refresh();
    return;
  }
  aboutScrollReady = true;

  gsap.registerPlugin(ScrollTrigger);

//HANDS AND EYES ON SCREEN POSITION MOVING
  gsap.set(['.tayL', '.eyeL'], { x: -1000 });
  gsap.set(['.tayR', '.eyeR'], { x: 1000 });
  const avatarStickers = gsap.utils.toArray('.about-ava-wrap .sticker3');

  const avaTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.ava-pin-wrapper',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      pin: '.about-ava-wrap',
      pinSpacing: false,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    }
  });

  avaTl
    .fromTo(
      avatarStickers,
      {
        x: (_, element) => getAboutStickerCenterOffset(element, 'x'),
        y: (_, element) => getAboutStickerCenterOffset(element, 'y'),
        autoAlpha: 0,
      },
      {
        x: 0,
        y: 0,
        autoAlpha: 1,
        duration: 1.1,
        ease: 'back.out(1.5)',
        stagger: {
          each: 0.08,
          from: 'center',
        },
      },
      0
    )
    .to('.tayL', { x: 0, duration: 1 }, 1.2)
    .to('.eyeL', { x: 0, duration: 1 }, 1.2)
    .to('.tayR', { x: 0, duration: 1 }, 2.2)
    .to('.eyeR', { x: 0, duration: 1 }, 2.2)
    .to('.tayL', { x: -1000, duration: 1 }, 3.2)
    .to('.tayR', { x: 1000, duration: 1 }, 4.2);

  initSkillsetScroll();

  ScrollTrigger.refresh();
}

//LINK IN SHOWCASE CARD
navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showSection(link.dataset.target);
  });
});

if (contactPill) {
  contactPill.addEventListener('click', (event) => {
    event.preventDefault();
    showSection(contactPill.dataset.target || 'about');
    scrollToElementById(contactPill.dataset.scrollTarget);
  });
}

if (navToggle) {
  navToggle.addEventListener('click', toggleMobileNav);
}

document.querySelectorAll('.apps').forEach((sticker) => {
  sticker.addEventListener('click', () => {
    sticker.classList.remove('is-popped');
    void sticker.offsetWidth;
    sticker.classList.add('is-popped');
  });
});

const initialSection = window.location.hash.replace('#', '') || 'home';
const validSection = document.getElementById(initialSection) ? initialSection : 'home';
showSection(validSection);

window.addEventListener('resize', () => {
  resizeShowcaseCards();
  if (activeCardIndex >= 0) setActiveCard(activeCardIndex);
  if (window.innerWidth > 768) closeMobileNav();
});

document.addEventListener('pointerdown', (event) => {
  if (!navToggle || !mobileNav || !isMobileNavOpen()) return;
  if (navToggle.contains(event.target) || mobileNav.contains(event.target)) return;
  closeMobileNav();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMobileNav();
});

if (mobileNavBackdrop) {
  mobileNavBackdrop.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    closeMobileNav();
  });
}

if (mobileNavClose) {
  mobileNavClose.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    closeMobileNav();
  });
}

// FIX FOR EXIT BUTTON
overlayCloseButton.addEventListener('click', closeWorkOverlay);
document.querySelector('.work-overlay-backdrop').addEventListener('click', closeWorkOverlay);
