
const list = document.getElementById('list');

function addCard(p) {
  const card = document.createElement('div');
  card.className = 'card';
  for (const text of [p.deal, p.title, p.price]) {
    const line = document.createElement('p');
    line.textContent = text;   // shows typed text safely
    card.appendChild(line);
  }
    const button = document.createElement('button');
  button.textContent = 'Delete';
  button.addEventListener('click', () => {
    if (confirm('Delete this property?')) {
      card.remove();             // take this card off the page
    }
  });
  card.appendChild(button);
  list.appendChild(card);
}



document.getElementById('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const response = await fetch('/properties', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: document.getElementById('title').value,
      deal: document.getElementById('deal').value,
      price: document.getElementById('price').value
    })
  });
  addCard(await response.json());
  event.target.reset();
});

async function loadProperties() {
  const response = await fetch('/properties');
  const saved = await response.json();
  saved.forEach(addCard);
}
loadProperties();