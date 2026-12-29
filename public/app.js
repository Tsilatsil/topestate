const list = document.getElementById('list');
const form = document.getElementById('form');
const fields = ['title', 'deal', 'price', 'town', 'beds', 'description', 'phone'];

function addCard(p) {
  const card = document.createElement('div');
  card.className = 'card';

  const lines = [p.deal, p.title, p.price, p.town,
    'Bedrooms: ' + p.beds, p.description, 'Call: ' + p.phone];
  for (const text of lines) {
    const line = document.createElement('p');
    line.textContent = text;
    card.appendChild(line);
  }

  const button = document.createElement('button');
  button.textContent = 'Delete';
  button.addEventListener('click', async () => {
    if (!confirm('Delete this property?')) return;
    const response = await fetch('/properties/' + p.id, { method: 'DELETE' });
    if (response.ok) card.remove();
  });
  card.appendChild(button);
  list.appendChild(card);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const property = {};
  for (const name of fields) {
    property[name] = document.getElementById(name).value;
  }
  const response = await fetch('/properties', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(property)
  });
  if (!response.ok) return alert('Could not save the property.');
  addCard(await response.json());
  form.reset();
});

async function loadProperties() {
  const response = await fetch('/properties');
  (await response.json()).forEach(addCard);
}
loadProperties();
