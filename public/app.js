const list = document.getElementById('list');
const form = document.getElementById('form');
const auth = document.getElementById('auth');
const logout = document.getElementById('logout');

function send(url, method, data) {
  return fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
}

function addCard(p) {
  const card = document.createElement('div');
  card.className = 'card';
  if (p.image) {
    const photo = document.createElement('img');
    photo.src = p.image;
    photo.alt = p.title;
    card.appendChild(photo);
  }
  for (const text of [p.deal, p.title, p.price, p.town, 'Bedrooms: ' + p.beds, p.description, 'Call: ' + p.phone]) {
    const line = document.createElement('p');
    line.textContent = text;
    card.appendChild(line);
  }
  if (p.mine) {
    const button = document.createElement('button');
    button.textContent = 'Delete';
    button.addEventListener('click', async () => {
      if (!confirm('Delete this property?')) return;
      const response = await send('/properties/' + p.id, 'DELETE');
      if (response.ok) card.remove();
    });
    card.appendChild(button);
  }
  list.appendChild(card);
}

auth.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(auth));
  const response = await send('/' + event.submitter.value, 'POST', data);
  if (!response.ok) return alert((await response.json()).error);
  location.reload();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const property = {};
  for (const name of ['title', 'deal', 'price', 'town', 'beds', 'description', 'phone', 'image']) {
    property[name] = document.getElementById(name).value;
  }
  const response = await send('/properties', 'POST', property);
  if (!response.ok) return alert('Could not save. Please log in again.');
  location.reload();
});

logout.addEventListener('click', async () => {
  await send('/logout', 'POST');
  location.reload();
});

async function start() {
  const me = await (await fetch('/me')).json();
  auth.hidden = me.loggedIn;
  form.hidden = !me.loggedIn;
  logout.hidden = !me.loggedIn;
  (await (await fetch('/properties')).json()).forEach(addCard);
}
start();
