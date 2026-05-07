const properties = [
  {
    id: 1,
    title: 'Sage Ridge Villa',
    location: 'Karen, Nairobi',
    category: 'Villa',
    type: 'short',
    price: 24500,
    unit: 'night',
    rating: 4.96,
    bedrooms: 4,
    amenities: ['WiFi', 'Parking', 'Pool'],
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 2,
    title: 'Diani Pearl Studio',
    location: 'Diani Beach, Kwale',
    category: 'Beachfront',
    type: 'short',
    price: 12800,
    unit: 'night',
    rating: 4.88,
    bedrooms: 1,
    amenities: ['WiFi', 'Parking'],
    image: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 3,
    title: 'Lavington Garden Apartment',
    location: 'Lavington, Nairobi',
    category: 'Apartment',
    type: 'long',
    price: 165000,
    unit: 'month',
    rating: 4.79,
    bedrooms: 3,
    amenities: ['WiFi', 'Parking', 'Pool'],
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 4,
    title: 'Naivasha Family Haven',
    location: 'Moi South Lake, Naivasha',
    category: 'Family Home',
    type: 'short',
    price: 18600,
    unit: 'night',
    rating: 4.91,
    bedrooms: 4,
    amenities: ['WiFi', 'Parking', 'Pool'],
    image: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 5,
    title: 'Westlands Executive Studio',
    location: 'Westlands, Nairobi',
    category: 'Studio',
    type: 'long',
    price: 82000,
    unit: 'month',
    rating: 4.72,
    bedrooms: 1,
    amenities: ['WiFi', 'Parking'],
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 6,
    title: 'Runda Courtyard Residence',
    location: 'Runda, Nairobi',
    category: 'Family Home',
    type: 'long',
    price: 260000,
    unit: 'month',
    rating: 4.85,
    bedrooms: 5,
    amenities: ['WiFi', 'Parking', 'Pool'],
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80'
  }
];

const state = {
  stayType: 'short',
  category: 'all',
  view: 'grid',
  maxPrice: 260000,
  bedrooms: 'all',
  amenities: new Set()
};

const formatKes = value => `KSh ${Number(value).toLocaleString('en-KE')}`;
const qs = selector => document.querySelector(selector);
const qsa = selector => [...document.querySelectorAll(selector)];

function propertyCard(property) {
  return `
    <article class="property-card reveal">
      <img src="${property.image}" alt="${property.title} in ${property.location}" loading="lazy" />
      <div class="property-card-body">
        <div class="card-meta"><span>${property.category} · ${property.bedrooms} bd</span><span class="rating">★ ${property.rating}</span></div>
        <h3>${property.title}</h3>
        <p>${property.location}</p>
        <div class="card-meta">
          <span class="price">${formatKes(property.price)} / ${property.unit}</span>
          <a class="primary-button" href="#checkout" aria-label="Book ${property.title}">Book Now</a>
        </div>
      </div>
    </article>`;
}

function filteredProperties() {
  return properties.filter(property => {
    const categoryMatch = state.category === 'all' || property.category === state.category;
    const typeMatch = property.type === state.stayType;
    const priceMatch = property.price <= state.maxPrice;
    const bedroomMatch = state.bedrooms === 'all' || property.bedrooms >= Number(state.bedrooms);
    const amenityMatch = [...state.amenities].every(amenity => property.amenities.includes(amenity));
    return categoryMatch && typeMatch && priceMatch && bedroomMatch && amenityMatch;
  });
}

function renderListings() {
  const grid = qs('.property-grid');
  const skeleton = qs('.skeleton-grid');
  const matches = filteredProperties();
  skeleton.hidden = false;
  grid.innerHTML = '';
  window.setTimeout(() => {
    skeleton.hidden = true;
    grid.innerHTML = matches.length
      ? matches.map(propertyCard).join('')
      : '<div class="confirmation-card"><h3>No stays match those filters.</h3><p>Try removing a filter or increasing the price range.</p></div>';
  }, 350);
}

function renderFeatured() {
  qs('.featured-carousel').innerHTML = properties.slice(0, 4).map(propertyCard).join('');
}

function renderCalendar() {
  const calendar = qs('.calendar-grid');
  calendar.innerHTML = Array.from({ length: 28 }, (_, index) => {
    const day = index + 1;
    const booked = [5, 6, 13, 19, 20].includes(day);
    return `<span class="${booked ? 'booked' : ''}" aria-label="May ${day}, 2026 ${booked ? 'booked' : 'available'}">${day}</span>`;
  }).join('');
}

function toast(message, type = 'success') {
  const toastElement = document.createElement('div');
  toastElement.className = `toast ${type === 'error' ? 'error' : ''}`;
  toastElement.textContent = message;
  qs('#toast-region').appendChild(toastElement);
  window.setTimeout(() => toastElement.remove(), 4000);
}

function setPaymentPanel(method) {
  qsa('.payment-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.payment === method));
  qsa('.payment-panel').forEach(panel => { panel.hidden = panel.dataset.panel !== method; });
}

function buildDemoMpesaResponse(bookingReference, amount) {
  return {
    status: 'success',
    message: 'GitHub Pages demo mode simulated the STK confirmation.',
    checkout_request_id: `demo_CO_${Date.now()}`,
    transaction_id: `DEMO-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    mpesa_receipt_number: `DEMO${Math.floor(Math.random() * 9000000 + 1000000)}`,
    booking_reference: bookingReference,
    amount
  };
}

function shouldUseStaticDemoFallback(error, response) {
  return window.location.hostname.endsWith('github.io') || !response || response.status === 404 || response.status === 405 || error.name === 'TypeError';
}

function showConfirmation(data) {
  const reference = data.booking_reference || `SE-${Date.now().toString().slice(-6)}`;
  const receipt = data.mpesa_receipt_number || `RCP${Math.floor(Math.random() * 900000 + 100000)}`;
  qs('.confirmation-details').innerHTML = `
    <p><strong>Reference</strong><span>${reference}</span></p>
    <p><strong>Property</strong><span>Sage Ridge Villa</span></p>
    <p><strong>Dates</strong><span>May 20 – May 24, 2026</span></p>
    <p><strong>Total paid</strong><span>KSh 106,000</span></p>
    <p><strong>M-Pesa receipt</strong><span>${receipt}</span></p>
    <p><strong>Transaction ID</strong><span>${data.transaction_id || 'TXN-STAYEASE'}</span></p>`;
  qs('#confirmation').hidden = false;
  window.location.hash = 'confirmation';
}

async function initiateMpesaPayment() {
  const phoneInput = qs('#mpesa-phone');
  const status = qs('#payment-status');
  const phone = phoneInput.value.trim();

  if (!/^2547\d{8}$/.test(phone)) {
    toast('Enter a valid M-Pesa number in the format 2547XXXXXXXX.', 'error');
    phoneInput.focus();
    return;
  }

  const bookingReference = `SE-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000 + 10000)}`;
  status.innerHTML = '<span class="spinner"></span>Check your phone for the M-Pesa prompt...';

  let response;
  try {
    response = await fetch('/api/mpesa/stk-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone_number: phone, amount: 106000, booking_reference: bookingReference })
    });
    const result = await response.json();
    if (!response.ok || result.status !== 'success') throw new Error(result.message || 'Payment failed');

    status.textContent = 'Payment received. Preparing your booking confirmation...';
    toast('M-Pesa payment confirmed.');
    window.setTimeout(() => showConfirmation(result), 700);
  } catch (error) {
    if (shouldUseStaticDemoFallback(error, response)) {
      status.innerHTML = '<span class="spinner"></span>GitHub Pages demo mode: simulating payment confirmation...';
      toast('Static demo mode is simulating M-Pesa confirmation.');
      window.setTimeout(() => showConfirmation(buildDemoMpesaResponse(bookingReference, 106000)), 900);
      return;
    }

    status.innerHTML = `<span>${error.message}. Please retry or use card payment.</span>`;
    toast('Payment could not be completed. Please try again.', 'error');
  }
}

function bindEvents() {
  qs('.menu-toggle').addEventListener('click', event => {
    const menu = qs('#primary-menu');
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });

  qs('.search-card').addEventListener('submit', event => {
    event.preventDefault();
    toast('Searching StayEase homes with your trip details.');
    window.location.hash = 'listings';
  });

  qsa('.tab').forEach(tab => tab.addEventListener('click', () => {
    state.stayType = tab.dataset.type;
    qsa('.tab').forEach(item => item.classList.toggle('active', item === tab));
    renderListings();
  }));

  qsa('.chip').forEach(chip => chip.addEventListener('click', () => {
    state.category = chip.dataset.category;
    qsa('.chip').forEach(item => item.classList.toggle('active', item === chip));
    renderListings();
  }));

  qs('#price-range').addEventListener('input', event => {
    state.maxPrice = Number(event.target.value);
    qs('#price-value').textContent = `Up to ${formatKes(state.maxPrice)}`;
    renderListings();
  });

  qs('#bedroom-filter').addEventListener('change', event => {
    state.bedrooms = event.target.value;
    renderListings();
  });

  qsa('.amenity-filter').forEach(input => input.addEventListener('change', () => {
    input.checked ? state.amenities.add(input.value) : state.amenities.delete(input.value);
    renderListings();
  }));

  qsa('.toggle').forEach(toggle => toggle.addEventListener('click', () => {
    state.view = toggle.dataset.view;
    qsa('.toggle').forEach(item => item.classList.toggle('active', item === toggle));
    qs('.property-grid').hidden = state.view === 'map';
    qs('.map-view').hidden = state.view !== 'map';
    toast(`${state.view === 'map' ? 'Map' : 'Grid'} view enabled.`);
  }));

  qsa('[data-carousel]').forEach(button => button.addEventListener('click', () => {
    const carousel = qs('.featured-carousel');
    const direction = button.dataset.carousel === 'next' ? 1 : -1;
    carousel.scrollBy({ left: direction * 360, behavior: 'smooth' });
  }));

  qsa('.thumbs button').forEach(button => button.addEventListener('click', () => {
    const mainPhoto = qs('.main-photo');
    const thumbnail = button.querySelector('img');
    mainPhoto.src = thumbnail.src.replace('w=400', 'w=1200');
    mainPhoto.alt = thumbnail.alt.replace(' thumbnail', '');
  }));

  qsa('.payment-tab').forEach(tab => tab.addEventListener('click', () => setPaymentPanel(tab.dataset.payment)));
  qs('#mpesa-pay').addEventListener('click', initiateMpesaPayment);
  qs('#card-pay').addEventListener('click', () => {
    toast('Card payment fallback is ready for Stripe or Flutterwave integration.');
    showConfirmation({ booking_reference: `SE-CARD-${Date.now().toString().slice(-5)}`, mpesa_receipt_number: 'CARD-FALLBACK', transaction_id: 'CARD-DEMO' });
  });

  qs('.theme-toggle').addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    qs('.theme-toggle').textContent = dark ? '☀️' : '🌙';
    toast(`${dark ? 'Dark' : 'Light'} mode enabled.`);
  });

  qs('#download-receipt').addEventListener('click', () => toast('Receipt download started.'));
  qs('#email-receipt').addEventListener('click', () => toast('Receipt sent to your email.'));
}

renderFeatured();
renderCalendar();
renderListings();
bindEvents();
