const toolbar = document.querySelector('.tools');
const filters = toolbar.querySelectorAll('[role="group"] button');
const shelf = document.querySelector('.shelf');
const preview = document.querySelector('#preview');

for (const button of filters) {
  button.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', option === button);
    const genre = button.textContent;
    for (const game of shelf.children) {
      game.hidden = genre !== 'All' && game.dataset.genre !== genre;
    }
  });
}
preview.addEventListener('click', () => {
  preview.setAttribute('aria-pressed', shelf.classList.toggle('previews'));
});
toolbar.hidden = false;
