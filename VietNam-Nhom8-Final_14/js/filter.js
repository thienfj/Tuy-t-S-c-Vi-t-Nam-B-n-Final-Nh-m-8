/* ============================================================
   filter.js v2 — Destination card filtering
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards      = document.querySelectorAll('.dest-card');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      let delay = 0;
      cards.forEach(card => {
        const matches = filter === 'all' || card.dataset.category === filter;
        if (matches) {
          card.classList.remove('hidden');
          card.style.position = '';
          card.style.visibility = '';
          card.style.transitionDelay = `${delay * 0.06}s`;
          delay++;
        } else {
          card.classList.add('hidden');
          card.style.transitionDelay = '0s';
          setTimeout(() => {
            if (card.classList.contains('hidden')) {
              card.style.position = 'absolute';
              card.style.visibility = 'hidden';
            }
          }, 380);
        }
      });
      setTimeout(() => cards.forEach(c => c.style.transitionDelay = ''), 700);
    });
  });
});
