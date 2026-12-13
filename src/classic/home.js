(() => {
  const panel = document.getElementById('three-day-prayer-card');
  const heading = panel.previousElementSibling;
  const details = document.createElement('details');
  details.className = 'classic-days';
  details.innerHTML = '<summary><i data-lucide="calendar-days" width="20" height="20"></i>Namaz Vakitleri</summary>';
  heading.before(details);
  details.append(heading, panel);
})();
