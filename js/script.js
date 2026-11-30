/**
 * Destinations data array
 */
const destinations = [
  {
    title: "Hunza Valley",
    subtext: "Attabad Lake",
    tag1: { text: "Gilgit", color: "blue" },
    tag2: null,
    rating: "4.9",
    img: "../images/hunza.jpg"
  },
  {
    title: "Kalash Valley",
    subtext: "Shandur Pass",
    tag1: { text: "Chitral", color: "blue" },
    tag2: { text: "Trending", color: "orange" },
    rating: "4.8",
    img: "../images/kalash.jpg"
  },
  {
    title: "Shangrila Lake",
    subtext: "Deosai Plains",
    tag1: { text: "Skardu", color: "blue" },
    tag2: { text: "Top Rated", color: "blue" },
    rating: "4.9",
    img: "../images/shangrila.jpg"
  }
];

/**
 * Generates and renders Bootstrap cards inside #cards-container
 * @param {Array} items - Array of destination objects
 * @param {string} containerId - Target container element ID
 */
function renderDestinationCards(items, containerId = "cards-container") {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  items.forEach((item) => {
    // Generate tag helper: Blue tag or Orange tag
    const getTagHtml = (tag) => {
      if (!tag || !tag.text) return "";
      const isOrange = tag.color && tag.color.toLowerCase() === "orange";
      const badgeClass = isOrange ? "badge-orange" : "badge-blue";
      return `<span class="badge ${badgeClass} destination-badge-pill">${tag.text}</span>`;
    };

    const tag1Html = getTagHtml(item.tag1);
    const tag2Html = getTagHtml(item.tag2);

    const searchKeywords = [
      item.title,
      item.subtext,
      item.tag1 ? item.tag1.text : "",
      item.tag2 ? item.tag2.text : ""
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4 destination-col";
    col.setAttribute("data-search", searchKeywords);

    col.innerHTML = `
      <div class="card destination-card h-100 p-3 text-center border-0">
        <div class="destination-img-wrap mb-3 position-relative">
          <img src="${item.img}" alt="${item.title}" class="img-fluid rounded" loading="lazy">
        </div>
        <div class="card-body p-1 d-flex flex-column">
          <h2 class="destination-title mb-1">${item.title}</h2>
          <p class="destination-subtext text-muted mb-2">${item.subtext}</p>
          <div class="d-flex flex-wrap justify-content-center gap-2 mb-3">
            ${tag1Html}
            ${tag2Html}
          </div>
          <p class="destination-rating mb-3">
            <i class="bi bi-star-fill text-warning me-1" aria-hidden="true"></i>
            <strong>${item.rating}</strong>
          </p>
          <a href="#" class="btn btn-view-details w-100 mt-auto">
            <i class="bi bi-arrow-right me-1" aria-hidden="true"></i> View Details
          </a>
        </div>
      </div>
    `;

    container.appendChild(col);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Render destination cards dynamically
  renderDestinationCards(destinations, "cards-container");

  const destinationSearch = document.getElementById("destination-search");
  const noDestinationsMsg = document.getElementById("no-destinations-msg");

  // Search filter functionality
  if (destinationSearch) {
    destinationSearch.addEventListener("input", () => {
      const query = destinationSearch.value.trim().toLowerCase();
      const destinationCols = document.querySelectorAll(".destination-col");
      let visibleCount = 0;

      destinationCols.forEach((col) => {
        const keywords = (col.dataset.search || "").toLowerCase();
        const matches = query === "" || keywords.includes(query);
        col.classList.toggle("d-none", !matches);
        if (matches) {
          visibleCount += 1;
        }
      });

      if (noDestinationsMsg) {
        noDestinationsMsg.classList.toggle("d-none", visibleCount > 0);
      }
    });
  }
});
