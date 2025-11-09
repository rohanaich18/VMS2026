
// Manual-transfer booking demo script (Option B)
// Categories (counts)
const CATS = [
  { key: 'cat1000', label: '₹1000 Section', price: 1000, initial: 500 },
  { key: 'cat500', label: '₹500 Section', price: 500, initial: 500 },
  { key: 'cat300', label: '₹300 Section', price: 300, initial: 200 }
];

const KEY_COUNTS = 'vms_counts_manual';
const KEY_BOOKINGS = 'vms_bookings_manual';

let counts = loadCounts();
let selection = null;

const categoriesDiv = document.getElementById('categories');
const selectionDiv = document.getElementById('selection');
const amountEl = document.getElementById('amount');
const paidCheckbox = document.getElementById('paidCheckbox');
const paidBtn = document.getElementById('paidBtn');
const adminLink = document.getElementById('adminLink');

function loadCounts() {
  const raw = localStorage.getItem(KEY_COUNTS);
  if (raw) return JSON.parse(raw);
  const obj = {};
  CATS.forEach(c => obj[c.key] = c.initial);
  localStorage.setItem(KEY_COUNTS, JSON.stringify(obj));
  return obj;
}

function saveCounts() {
  localStorage.setItem(KEY_COUNTS, JSON.stringify(counts));
}

function renderCategories() {
  categoriesDiv.innerHTML = '';
  CATS.forEach(cat => {
    const avail = counts[cat.key] || 0;
    const status = avail > 0 ? 'Available' : 'Full';
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div><h4>${cat.label}</h4><div class="small">${avail} seats left — ${status}</div></div><div><button class="btn" ${avail===0?'disabled':''}>Select</button></div>`;
    const btn = card.querySelector('button');
    btn.addEventListener('click', () => selectCat(cat));
    categoriesDiv.appendChild(card);
  });
}

function selectCat(cat) {
  // if full, auto-skip to next available
  if ((counts[cat.key]||0) === 0) {
    const next = CATS.find(c => (counts[c.key]||0) > 0);
    if (!next) return alert('All categories full');
    cat = next;
  }
  selection = cat;
  selectionDiv.innerHTML = `<strong>${cat.label}</strong>`;
  amountEl.textContent = cat.price;
  paidCheckbox.checked = false;
  paidBtn.disabled = true;
  window.scrollTo(0,0);
}

paidCheckbox.addEventListener('change', () => {
  paidBtn.disabled = !paidCheckbox.checked;
});

paidBtn.addEventListener('click', () => {
  if (!selection) return alert('Select a category first');
  if (!paidCheckbox.checked) return alert('Please confirm payment has been done');
  // decrement count
  counts[selection.key] = Math.max(0, (counts[selection.key]||0) - 1);
  saveCounts();
  // create booking and save
  const booking = { id: 'BK' + Date.now(), category: selection.label, price: selection.price, ts: new Date().toISOString() };
  const all = JSON.parse(localStorage.getItem(KEY_BOOKINGS) || '[]');
  all.push(booking);
  localStorage.setItem(KEY_BOOKINGS, JSON.stringify(all));
  // generate PDF ticket
  generatePDF(booking);
  // reset selection
  selection = null;
  selectionDiv.innerHTML = 'No selection';
  amountEl.textContent = '0';
  paidCheckbox.checked = false;
  paidBtn.disabled = true;
  renderCategories();
});

function generatePDF(bk) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:'pt', format:[400,200]});
  doc.setFontSize(14);
  doc.text('Vivekananda Milan Sangha Concert 2026', 20, 30);
  doc.setFontSize(11);
  doc.text('Singer: Ankita Bhattacharjee (Sa Re Ga Ma Pa)', 20, 50);
  doc.text('Date: 17 Jan 2026', 20, 70);
  doc.text('Venue: Vivekananda Milan Sangha, Pramathanagar, Jamshedpur', 20, 90);
  doc.text('Booking ID: ' + bk.id, 20, 110);
  doc.text('Category: ' + bk.category + ' — Amount: ₹' + bk.price, 20, 130);
  doc.text('Show this ticket at entry. Thank you!', 20, 150);
  doc.save(bk.id + '.pdf');
  alert('Ticket downloaded (PDF).');
}

// admin link
adminLink.addEventListener('click', () => {
  const pw = prompt('Admin password:');
  if (pw !== 'VMS2026') return alert('Wrong password');
  const action = prompt('Admin actions:\n1 = Set counts (format:1000,500,200)\n2 = View bookings\n3 = Reset all\nEnter 1/2/3');
  if (action === '1') {
    const input = prompt('Enter counts as cat1000,cat500,cat300 (e.g. 500,500,200)');
    if (!input) return;
    const parts = input.split(',').map(x => parseInt(x.trim()));
    if (parts.length !== 3 || parts.some(isNaN)) return alert('Invalid input');
    counts['cat1000'] = parts[0]; counts['cat500'] = parts[1]; counts['cat300'] = parts[2];
    saveCounts();
    renderCategories();
    alert('Counts updated');
  } else if (action === '2') {
    const all = JSON.parse(localStorage.getItem(KEY_BOOKINGS) || '[]');
    if (all.length === 0) return alert('No bookings');
    alert(all.map(b => `${b.id} | ${b.category} | ₹${b.price}`).join('\n'));
  } else if (action === '3') {
    if (!confirm('Reset counts and bookings?')) return;
    localStorage.removeItem(KEY_COUNTS);
    localStorage.removeItem(KEY_BOOKINGS);
    counts = loadCounts();
    renderCategories();
    alert('Reset done');
  }
});

// initial render
renderCategories();
