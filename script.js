const wrapper = document.getElementById('swipeWrapper');
const slides = document.querySelectorAll('.slide');
const pills = document.querySelectorAll('.pill');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const currentPageEl = document.getElementById('currentPage');

// Modal elements
const modal = document.getElementById('projectModal');
const modalClose = document.getElementById('modalClose');
const modalBadge = document.getElementById('modalBadge');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalTags = document.getElementById('modalTags');
const modalGithub = document.getElementById('modalGithub');

const totalSlides = slides.length;
let currentIndex = 0;

function goToSlide(index) {
  if (index < 0) index = 0;
  if (index >= totalSlides) index = totalSlides - 1;
  currentIndex = index;

  wrapper.style.transform = `translateX(-${currentIndex * 100}vw)`;

  pills.forEach((p, i) => p.classList.toggle('active', i === currentIndex));
  dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
  slides.forEach((s, i) => s.classList.toggle('active', i === currentIndex));

  currentPageEl.textContent = currentIndex + 1;
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === totalSlides - 1;

  slides[currentIndex].scrollTop = 0;
}

prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

pills.forEach((pill) => {
  pill.addEventListener('click', () => goToSlide(parseInt(pill.dataset.index, 10)));
});
dots.forEach((dot) => {
  dot.addEventListener('click', () => goToSlide(parseInt(dot.dataset.index, 10)));
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  if (modal.classList.contains('open')) {
    if (e.key === 'Escape') closeModal();
    return;
  }
  if (e.key === 'ArrowRight') goToSlide(currentIndex + 1);
  if (e.key === 'ArrowLeft') goToSlide(currentIndex - 1);
});

// Project Card Click / Tap -> Open Modal
function openProjectModal(card) {
  modalBadge.textContent = card.dataset.badge || 'Project';
  modalTitle.textContent = card.dataset.title || '';
  modalDesc.textContent = card.dataset.desc || '';
  modalGithub.href = card.dataset.github || 'https://github.com/MrGuru-VK';

  modalTags.innerHTML = '';
  const tags = (card.dataset.tags || '').split(',').map(t => t.trim()).filter(Boolean);
  tags.forEach(tag => {
    const span = document.createElement('span');
    span.textContent = tag;
    modalTags.appendChild(span);
  });

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('click', () => openProjectModal(card));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openProjectModal(card);
    }
  });
});

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

// Touch Swipe Support: Horizontal + Smart Vertical (swipe up scrolls below; if at bottom, moves to next slide)
let startX = 0;
let startY = 0;
let startScrollTop = 0;
let isSwiping = false;

wrapper.addEventListener('touchstart', (e) => {
  if (modal.classList.contains('open')) return;
  const activeSlide = slides[currentIndex];
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
  startScrollTop = activeSlide.scrollTop;
  isSwiping = true;
}, { passive: true });

wrapper.addEventListener('touchend', (e) => {
  if (!isSwiping || modal.classList.contains('open')) return;
  const activeSlide = slides[currentIndex];
  const endX = e.changedTouches[0].clientX;
  const endY = e.changedTouches[0].clientY;

  const diffX = startX - endX;
  const diffY = startY - endY; // positive = swiped UP (scroll down)

  const threshold = 45;

  // Clear horizontal swipe
  if (Math.abs(diffX) > threshold && Math.abs(diffX) > Math.abs(diffY) * 1.2) {
    if (diffX > 0) goToSlide(currentIndex + 1);
    else goToSlide(currentIndex - 1);
  }
  // Clear vertical swipe
  else if (Math.abs(diffY) > threshold && Math.abs(diffY) > Math.abs(diffX) * 1.2) {
    const tolerance = 5;
    const isAtBottom = startScrollTop + activeSlide.clientHeight >= activeSlide.scrollHeight - tolerance;
    const isAtTop = startScrollTop <= tolerance;

    if (diffY > 0 && isAtBottom) {
      // Swiped up while already at the bottom (no more content below) -> next slide
      goToSlide(currentIndex + 1);
    } else if (diffY < 0 && isAtTop) {
      // Swiped down while already at the top (no more content above) -> previous slide
      goToSlide(currentIndex - 1);
    }
  }

  isSwiping = false;
}, { passive: true });

// Mouse drag support for desktop
let mouseDownX = null;
wrapper.addEventListener('mousedown', (e) => {
  if (modal.classList.contains('open')) return;
  mouseDownX = e.clientX;
});
wrapper.addEventListener('mouseup', (e) => {
  if (mouseDownX === null || modal.classList.contains('open')) return;
  const diff = mouseDownX - e.clientX;
  if (Math.abs(diff) > 80) {
    if (diff > 0) goToSlide(currentIndex + 1);
    else goToSlide(currentIndex - 1);
  }
  mouseDownX = null;
});

// Initialize
goToSlide(0);
