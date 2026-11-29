// destinations data
const destinations = [
  {
    title: "Hunza Valley",
    image: "images/hunza.jpg",
    location: "Attabad Lake",
    tag: "Gilgit",
    rating: 4.9,
    badge: "Trending"
  },
  {
    title: "Kalash Valley",
    image: "images/kalash.jpg",
    location: "Shandur Pass",
    tag: "Chitral",
    rating: 4.8
  },
  {
    title: "Shangrila Lake",
    image: "images/shangrila.jpg",
    location: "Deosai Plains",
    tag: "Skardu",
    rating: 4.9,
    badge: "Top Rated"
  }
];

function renderCards() {
  const row = document.getElementById("cards-row");
  if (!row) return;
  destinations.forEach((dest, idx) => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-4";
    const badgeHtml = dest.badge ? `<span class="position-absolute top-0 end-0 bg-warning text-white px-2 py-1 rounded-bottom-left" style="font-size:0.8rem;">${dest.badge}</span>` : "";
    const card = `
      <div class="card h-100 position-relative">
        ${badgeHtml}
        <img src="${dest.image}" class="card-img-top" alt="${dest.title}">
        <div class="card-body d-flex flex-column">
          <span class="position-absolute top-0 start-0 bg-primary text-white px-2 py-1 rounded-bottom-right" style="font-size:0.8rem;">${dest.tag}</span>
          <h5 class="card-title mt-3">${dest.title}</h5>
          <p class="card-text mb-2"><i class="bi bi-geo-alt-fill"></i> ${dest.location}</p>
          <div class="mb-3">
            ${"★".repeat(Math.round(dest.rating))}${"☆".repeat(5-Math.round(dest.rating))} (${dest.rating})
          </div>
          <button type="button" class="btn btn-warning mt-auto w-100 view-details" data-index="${idx}">View Details</button>
        </div>
      </div>`;
    col.innerHTML = card;
    row.appendChild(col);
  });

  // Attach click listeners for View Details buttons
  document.querySelectorAll('.view-details').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = e.currentTarget.getAttribute('data-index');
      const dest = destinations[i];
      // Populate modal content
      document.getElementById('modalTitle').textContent = dest.title;
      const imgEl = document.getElementById('modalImage');
      imgEl.src = dest.image;
      imgEl.alt = dest.title;
      // Save to localStorage
      localStorage.setItem('lastViewedDestination', dest.title);
      // Reset form
      document.getElementById('numDays').value = '';
      document.getElementById('costResult').textContent = '';
      // Show modal via Bootstrap
      const modal = new bootstrap.Modal(document.getElementById('detailModal'));
      modal.show();
    });
  });
}

// Cost calculation logic
function setupCostCalc() {
  const calcBtn = document.getElementById('calcBtn');
  if (!calcBtn) return;
  calcBtn.addEventListener('click', () => {
    const days = parseInt(document.getElementById('numDays').value, 10);
    if (isNaN(days) || days <= 0) {
      document.getElementById('costResult').textContent = 'Please enter a valid number of days.';
      return;
    }
    const total = days * 5000; // 5000 PKR per day
    document.getElementById('costResult').textContent = `Total cost: ${total.toLocaleString()} PKR`;
  });
}

// Welcome back banner
function showWelcomeBanner() {
  const name = localStorage.getItem('lastViewedDestination');
  if (!name) return;
  const banner = document.createElement('div');
  banner.className = 'alert alert-info text-center mb-0';
  banner.textContent = `Welcome back! Continue exploring ${name}`;
  // Insert at top of body
  document.body.prepend(banner);
}

document.addEventListener('DOMContentLoaded', () => {
  showWelcomeBanner();
  renderCards();
  setupCostCalc();
});

const destinations = [
  {
    title: "Hunza Valley",
    image: "images/hunza.jpg",
    location: "Attabad Lake",
    tag: "Gilgit",
    rating: 4.9,
    badge: "Trending"
  },
  {
    title: "Kalash Valley",
    image: "images/kalash.jpg",
    location: "Shandur Pass",
    tag: "Chitral",
    rating: 4.8
  },
  {
    title: "Shangrila Lake",
    image: "images/shangrila.jpg",
    location: "Deosai Plains",
    tag: "Skardu",
    rating: 4.9,
    badge: "Top Rated"
  }
];

function renderCards() {
  const row = document.getElementById("cards-row");
  if (!row) return;
  destinations.forEach((dest, idx) => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-4";
    const badgeHtml = dest.badge ? `<span class="position-absolute top-0 end-0 bg-warning text-white px-2 py-1 rounded-bottom-left" style="font-size:0.8rem;">${dest.badge}</span>` : "";
    const card = `
      <div class="card h-100 position-relative">
        ${badgeHtml}
        <img src="${dest.image}" class="card-img-top" alt="${dest.title}">
        <div class="card-body d-flex flex-column">
          <span class="position-absolute top-0 start-0 bg-primary text-white px-2 py-1 rounded-bottom-right" style="font-size:0.8rem;">${dest.tag}</span>
          <h5 class="card-title mt-3">${dest.title}</h5>
          <p class="card-text mb-2"><i class="bi bi-geo-alt-fill"></i> ${dest.location}</p>
          <div class="mb-3">
            ${"★".repeat(Math.round(dest.rating))}${"☆".repeat(5-Math.round(dest.rating))} (${dest.rating})
          </div>
          <button type="button" class="btn btn-warning mt-auto w-100 view-details" data-index="${idx}">View Details</button>
        </div>
      </div>`;
    col.innerHTML = card;
    row.appendChild(col);
  });

  // Attach click listeners for View Details buttons
  document.querySelectorAll('.view-details').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = e.currentTarget.getAttribute('data-index');
      const dest = destinations[i];
      // Populate modal content
      document.getElementById('modalTitle').textContent = dest.title;
      const imgEl = document.getElementById('modalImage');
      imgEl.src = dest.image;
      imgEl.alt = dest.title;
      // Reset form
      document.getElementById('numDays').value = '';
      document.getElementById('costResult').textContent = '';
      // Show modal via Bootstrap
      const modal = new bootstrap.Modal(document.getElementById('detailModal'));
      modal.show();
    });
  });
}

// Cost calculation logic
function setupCostCalc() {
  const calcBtn = document.getElementById('calcBtn');
  if (!calcBtn) return;
  calcBtn.addEventListener('click', () => {
    const days = parseInt(document.getElementById('numDays').value, 10);
    if (isNaN(days) || days <= 0) {
      document.getElementById('costResult').textContent = 'Please enter a valid number of days.';
      return;
    }
    const total = days * 5000; // 5000 PKR per day
    document.getElementById('costResult').textContent = `Total cost: ${total.toLocaleString()} PKR`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderCards();
  setupCostCalc();
});

const destinations = [
  {
    title: "Hunza Valley",
    image: "images/hunza.jpg",
    location: "Attabad Lake",
    tag: "Gilgit",
    rating: 4.9,
    badge: "Trending"
  },
  {
    title: "Kalash Valley",
    image: "images/kalash.jpg",
    location: "Shandur Pass",
    tag: "Chitral",
    rating: 4.8
  },
  {
    title: "Shangrila Lake",
    image: "images/shangrila.jpg",
    location: "Deosai Plains",
    tag: "Skardu",
    rating: 4.9,
    badge: "Top Rated"
  }
];

function renderCards() {
  const row = document.getElementById("cards-row");
  if (!row) return;
  destinations.forEach(dest => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-4";
    const badgeHtml = dest.badge ? `<span class="position-absolute top-0 end-0 bg-warning text-white px-2 py-1 rounded-bottom-left" style="font-size:0.8rem;">${dest.badge}</span>` : "";
    const card = `
      <div class="card h-100 position-relative">
        ${badgeHtml}
        <img src="${dest.image}" class="card-img-top" alt="${dest.title}">
        <div class="card-body d-flex flex-column">
          <span class="position-absolute top-0 start-0 bg-primary text-white px-2 py-1 rounded-bottom-right" style="font-size:0.8rem;">${dest.tag}</span>
          <h5 class="card-title mt-3">${dest.title}</h5>
          <p class="card-text mb-2"><i class="bi bi-geo-alt-fill"></i> ${dest.location}</p>
          <div class="mb-3">
            ${"★".repeat(Math.round(dest.rating))}${"☆".repeat(5-Math.round(dest.rating))} (${dest.rating})
          </div>
          <a href="#" class="btn btn-warning mt-auto w-100">View Details</a>
        </div>
      </div>`;
    col.innerHTML = card;
    row.appendChild(col);
  });
}

document.addEventListener("DOMContentLoaded", renderCards);
