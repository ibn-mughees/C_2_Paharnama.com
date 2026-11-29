// ═══════════════════════════════════════════════════
//  Paharnama – Location Cards Data & Renderer
// ═══════════════════════════════════════════════════

const locations = [
  {
    title:   'Hunza Valley',
    subtext: 'Attabad Lake',
    tag1:    { label: 'Gilgit',    color: 'blue'   },
    tag2:    null,
    rating:  '4.9',
    img:     '../images/hunza-valley.jpg'
  },
  {
    title:   'Kalash Valley',
    subtext: 'Shandur Pass',
    tag1:    { label: 'Chitral',   color: 'blue'   },
    tag2:    { label: 'Trending',  color: 'orange' },
    rating:  '4.8',
    img:     '../images/kalash-valley.jpg'
  },
  {
    title:   'Shangrila Lake',
    subtext: 'Deosai Plains',
    tag1:    { label: 'Skardu',    color: 'blue'   },
    tag2:    { label: 'Top Rated', color: 'blue'   },
    rating:  '4.9',
    img:     '../images/shangrila-lake.jpg'
  }
];

// ── Tag helpers ──────────────────────────────────────────────

/** Tag1 → bottom-left of image (always blue) */
function buildTag1(tag) {
  if (!tag) return '';
  return `<span class="loc-tag loc-tag--bottom-left">${tag.label}</span>`;
}

/** Tag2 → top-right of image (blue or orange from data) */
function buildTag2(tag) {
  if (!tag) return '';
  const cls = tag.color === 'orange' ? 'loc-tag--orange' : 'loc-tag--blue-solid';
  return `<span class="loc-tag loc-tag--top-right ${cls}">${tag.label}</span>`;
}

/** Five filled yellow stars */
function buildStars() {
  return '★★★★★';
}

// ── Card builder ─────────────────────────────────────────────

function buildCard(loc) {
  return `
    <div class="col-12 col-sm-6 col-lg-4 mb-4">
      <div class="loc-card">

        <!-- ── Image ── -->
        <div class="loc-card__img-wrap">
          <img
            src="${loc.img}"
            alt="${loc.title}"
            class="loc-card__img"
            loading="lazy"
          />
          ${buildTag1(loc.tag1)}
          ${buildTag2(loc.tag2)}
        </div>

        <!-- ── Body ── -->
        <div class="loc-card__body">

          <h5 class="loc-card__title">${loc.title}</h5>

          <p class="loc-card__subtext">📍 ${loc.subtext}</p>

          <div class="loc-card__stars">
            <span class="loc-card__star-icons">${buildStars()}</span>
            <span class="loc-card__rating-num">${loc.rating}</span>
          </div>

          <a href="#" class="loc-card__btn">View Details</a>

        </div><!-- /.loc-card__body -->
      </div><!-- /.loc-card -->
    </div>`;
}

// ── Renderer ─────────────────────────────────────────────────

function renderCards() {
  const container = document.getElementById('cards-container');
  if (!container) return;
  container.innerHTML = locations.map(buildCard).join('');
}

document.addEventListener('DOMContentLoaded', renderCards);
