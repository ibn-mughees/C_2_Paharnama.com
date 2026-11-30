/* ==========================================================================
   PaharNama Tour Packages Page Script
   Builds package cards and dropdowns from JavaScript data, handles selecting
   ready-made or customized packages, and navigates to the Booking page.
   ========================================================================== */

/* ==========================================================================
   1. Package Data, Allowed Areas, and Storage Key
   ========================================================================== */

/* List of ready-made tour packages; bookingName matches tourPackageOptions in booking.js */
const tourPackages = [
  {
    id: "field-trip",
    name: "Field Trip",
    bookingName: "Field Trip",
    bestFor: "School/College Trips",
    price: 50000,
    days: 6,
    duration: "5 nights, 6 days",
    areas: ["Skardu", "Gilgit"],
    image: "../images/fieldtrip_tourpackages_nabeeha.png",
    imageAlt: "Students on a school trip at a fort in northern Pakistan"
  },
  {
    id: "wedding-packages",
    name: "Wedding Packages",
    bookingName: "Wedding Packages",
    bestFor: "Newly weds",
    price: 17000,
    days: 3,
    duration: "2 nights, 3 days",
    areas: ["Chitral", "Skardu"],
    image: "../images/wedding_tourpackages_nabeeha.png",
    imageAlt: "Scenic mountain valley decorated for a wedding tour in northern Pakistan"
  },
  {
    id: "birthday-packages",
    name: "Birthday Packages",
    bookingName: "Birthday Packages",
    bestFor: "Kids/All ages",
    price: 2000,
    days: 3,
    duration: "2 nights, 3 days",
    areas: ["Gilgit", "Chitral"],
    image: "../images/birthday_tourpackages_nabeeha.png",
    imageAlt: "Friends and family celebrating a birthday outdoors in northern Pakistan"
  }
];

/* List of areas customers are allowed to type in the Customize form */
const allowedAreas = ["Gilgit", "Skardu", "Chitral"];

/* localStorage key shared with the Booking page */
const STORAGE_KEY_SELECTED_PACKAGE = "paharnamaSelectedPackage";

/* ==========================================================================
   2. Helper Functions
   ========================================================================== */

/* Formats a numeric price with commas (for example, 50000 becomes "50,000") */
function formatPriceWithCommas(amount) {
  return amount.toLocaleString("en-US");
}

/* Finds and returns a package object by its name, or null if not found */
function findPackageByName(packageName) {
  for (let i = 0; i < tourPackages.length; i++) {
    if (tourPackages[i].name === packageName) {
      return tourPackages[i];
    }
  }
  return null;
}

/* Capitalizes the first letter of each word in a theme string */
function formatThemeTitleCase(rawTheme) {
  const words = rawTheme.trim().split(/\s+/);
  const formattedWords = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (word.length > 0) {
      formattedWords.push(word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
    }
  }

  return formattedWords.join(" ");
}

/* Matches an area name against allowedAreas without case sensitivity; returns proper case or null */
function matchAllowedArea(rawArea) {
  const cleaned = rawArea.trim().toLowerCase();
  for (let i = 0; i < allowedAreas.length; i++) {
    if (allowedAreas[i].toLowerCase() === cleaned) {
      return allowedAreas[i];
    }
  }
  return null;
}

/* Safely reads and parses the saved package from localStorage, returning null if empty or damaged */
function readSavedPackageFromStorage() {
  try {
    const rawValue = localStorage.getItem(STORAGE_KEY_SELECTED_PACKAGE);
    if (!rawValue) {
      return null;
    }

    const parsed = JSON.parse(rawValue);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    if (parsed.type === "ready" || parsed.type === "custom") {
      return parsed;
    }
  } catch (error) {
    /* Ignore storage errors or damaged JSON */
  }

  return null;
}

/* Safely writes the selected or customized package object to localStorage */
function savePackageToStorage(packageData) {
  try {
    localStorage.setItem(STORAGE_KEY_SELECTED_PACKAGE, JSON.stringify(packageData));
  } catch (error) {
    /* Ignore storage errors if localStorage is disabled or full */
  }
}

/* ==========================================================================
   3. Building Package Cards and Dropdowns
   ========================================================================== */

/* Creates a single detail list item for a package dropdown */
function createDetailItem(label, value) {
  const item = document.createElement("li");
  item.className = "package-detail-item";

  const labelSpan = document.createElement("span");
  labelSpan.className = "package-detail-label";
  labelSpan.textContent = label + ": ";

  const valueText = document.createTextNode(value);

  item.appendChild(labelSpan);
  item.appendChild(valueText);
  return item;
}

/* Builds and displays all 3 package cards and their Bootstrap collapse dropdowns */
function renderPackageCards() {
  const container = document.getElementById("packages-cards-container");
  container.innerHTML = "";

  for (let i = 0; i < tourPackages.length; i++) {
    const pkg = tourPackages[i];

    /* Responsive column: 3 across on medium+ screens, stacked on phones */
    const column = document.createElement("div");
    column.className = "col-12 col-md-4";

    /* Card container */
    const card = document.createElement("article");
    card.className = "package-card";
    card.setAttribute("data-package-name", pkg.name);

    /* Package picture at the top of the card */
    const packageImage = document.createElement("img");
    packageImage.src = pkg.image;
    packageImage.alt = pkg.imageAlt;
    packageImage.className = "package-image";

    /* Unique collapse ID for this card's dropdown */
    const collapseId = "package-dropdown-" + pkg.id;

    /* Orange button that opens or closes only this card's dropdown */
    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "btn btn-sunrise w-100 package-toggle-btn";
    toggleButton.setAttribute("data-bs-toggle", "collapse");
    toggleButton.setAttribute("data-bs-target", "#" + collapseId);
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.setAttribute("aria-controls", collapseId);

    const buttonLabel = document.createElement("span");
    buttonLabel.textContent = pkg.name;

    const arrowSpan = document.createElement("span");
    arrowSpan.className = "package-arrow";
    arrowSpan.setAttribute("aria-hidden", "true");
    arrowSpan.innerHTML = "&#9662;";

    toggleButton.appendChild(buttonLabel);
    toggleButton.appendChild(arrowSpan);

    /* Bootstrap collapse dropdown; data-bs-parent keeps only one dropdown open at a time */
    const collapseContainer = document.createElement("div");
    collapseContainer.id = collapseId;
    collapseContainer.className = "collapse mt-3";
    collapseContainer.setAttribute("data-bs-parent", "#packages-cards-container");

    /* Inner details box inside the dropdown */
    const detailsBox = document.createElement("div");
    detailsBox.className = "package-details-box";

    const detailsList = document.createElement("ul");
    detailsList.className = "package-details-list";

    detailsList.appendChild(createDetailItem("Best for", pkg.bestFor));
    detailsList.appendChild(
      createDetailItem("Price", "PKR " + formatPriceWithCommas(pkg.price) + " for " + pkg.days + " days")
    );
    detailsList.appendChild(createDetailItem("Areas", pkg.areas.join(", ")));
    detailsList.appendChild(createDetailItem("Duration", pkg.duration));

    /* Orange "Select this Package" button at the bottom of the dropdown */
    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "btn btn-sunrise w-100 mt-3 package-select-btn";
    selectButton.textContent = "Select this Package";
    selectButton.setAttribute("aria-pressed", "false");

    selectButton.addEventListener("click", function () {
      selectReadyPackage(pkg.name);
    });

    detailsBox.appendChild(detailsList);
    detailsBox.appendChild(selectButton);
    collapseContainer.appendChild(detailsBox);

    card.appendChild(packageImage);
    card.appendChild(toggleButton);
    card.appendChild(collapseContainer);
    column.appendChild(card);
    container.appendChild(column);
  }
}

/* ==========================================================================
   4. Ready-Made Package Selection & Visual State
   ========================================================================== */

/* Removes highlight and resets the button text on all 3 package cards */
function clearReadyPackageSelectionUI() {
  const allCards = document.querySelectorAll(".package-card");

  for (let i = 0; i < allCards.length; i++) {
    const card = allCards[i];
    const selectButton = card.querySelector(".package-select-btn");
    card.classList.remove("selected");
    selectButton.textContent = "Select this Package";
    selectButton.setAttribute("aria-pressed", "false");
  }

  const selectionMessage = document.getElementById("package-selection-message");
  selectionMessage.textContent = "";
  selectionMessage.classList.add("d-none");
}

/* Highlights the selected package card, updates its button, and shows the green message */
function applyReadyPackageSelectionUI(packageName) {
  const allCards = document.querySelectorAll(".package-card");

  for (let i = 0; i < allCards.length; i++) {
    const card = allCards[i];
    const cardName = card.getAttribute("data-package-name");
    const selectButton = card.querySelector(".package-select-btn");

    if (cardName === packageName) {
      card.classList.add("selected");
      selectButton.textContent = "Selected ✓";
      selectButton.setAttribute("aria-pressed", "true");
    } else {
      card.classList.remove("selected");
      selectButton.textContent = "Select this Package";
      selectButton.setAttribute("aria-pressed", "false");
    }
  }

  const selectionMessage = document.getElementById("package-selection-message");
  selectionMessage.textContent = "You selected the " + packageName + " package. Press Booking to continue.";
  selectionMessage.classList.remove("d-none");
}

/* Saves the chosen ready-made package and updates the page state */
function selectReadyPackage(packageName) {
  const pkg = findPackageByName(packageName);
  if (!pkg) {
    return;
  }

  savePackageToStorage({
    type: "ready",
    name: pkg.name,
    bookingName: pkg.bookingName,
    price: pkg.price,
    days: pkg.days,
    areas: pkg.areas
  });

  applyReadyPackageSelectionUI(pkg.name);
  hideCustomizeSuccessMessage();
  hideBookingActionError();
}

/* ==========================================================================
   5. Customized Package Form Validation and Saving
   ========================================================================== */

/* Displays a red validation error message below a customize form input */
function showCustomizeFieldError(inputElement, errorElement, message) {
  inputElement.classList.add("is-invalid");
  inputElement.setAttribute("aria-invalid", "true");
  errorElement.textContent = message;
}

/* Clears the red validation error from a single customize form input */
function clearCustomizeFieldError(inputElement, errorElement) {
  inputElement.classList.remove("is-invalid");
  inputElement.removeAttribute("aria-invalid");
  errorElement.textContent = "";
}

/* Shows the green confirmation message under the Customize button */
function showCustomizeSuccessMessage() {
  const successMessage = document.getElementById("customize-success-message");
  successMessage.textContent = "Your customized package is saved. Press Booking to continue.";
  successMessage.classList.remove("d-none");
}

/* Hides the green confirmation message under the Customize button */
function hideCustomizeSuccessMessage() {
  const successMessage = document.getElementById("customize-success-message");
  successMessage.textContent = "";
  successMessage.classList.add("d-none");
}

/* Validates the Areas input; returns an array of matched area names or null if invalid */
function parseAndValidateAreas(rawAreasText) {
  const trimmed = rawAreasText.trim();
  if (trimmed === "") {
    return null;
  }

  const parts = trimmed.split(",");
  const matchedAreas = [];

  for (let i = 0; i < parts.length; i++) {
    const matched = matchAllowedArea(parts[i]);
    if (!matched) {
      return null;
    }
    if (matchedAreas.indexOf(matched) === -1) {
      matchedAreas.push(matched);
    }
  }

  if (matchedAreas.length === 0) {
    return null;
  }

  return matchedAreas;
}

/* Checks whether the Theme input is non-empty and contains at least 3 letters */
function isValidTheme(rawThemeText) {
  const trimmed = rawThemeText.trim();
  if (trimmed === "") {
    return false;
  }

  const lettersOnly = trimmed.match(/[A-Za-z]/g);
  return lettersOnly !== null && lettersOnly.length >= 3;
}

/* Handles submitting the Customize form: validates inputs, saves custom package, updates UI */
function handleCustomizeSubmit(event) {
  event.preventDefault();

  const areasInput = document.getElementById("custom-areas");
  const themeInput = document.getElementById("custom-theme");
  const areasError = document.getElementById("custom-areas-error");
  const themeError = document.getElementById("custom-theme-error");

  clearCustomizeFieldError(areasInput, areasError);
  clearCustomizeFieldError(themeInput, themeError);
  hideCustomizeSuccessMessage();

  const parsedAreas = parseAndValidateAreas(areasInput.value);
  const themeValid = isValidTheme(themeInput.value);
  let formIsValid = true;

  if (!parsedAreas) {
    showCustomizeFieldError(areasInput, areasError, "Please choose areas from Gilgit, Skardu or Chitral.");
    formIsValid = false;
  }

  if (!themeValid) {
    showCustomizeFieldError(themeInput, themeError, "Please enter a theme with at least 3 letters.");
    formIsValid = false;
  }

  if (!formIsValid) {
    return;
  }

  const rawTheme = themeInput.value.trim();
  const formattedTheme = formatThemeTitleCase(rawTheme);

  savePackageToStorage({
    type: "custom",
    bookingName: formattedTheme,
    areas: parsedAreas,
    theme: rawTheme
  });

  clearReadyPackageSelectionUI();
  showCustomizeSuccessMessage();
  hideBookingActionError();
}

/* ==========================================================================
   6. Booking Button Navigation and Error Handling
   ========================================================================== */

/* Hides the red error message above the Booking button */
function hideBookingActionError() {
  const errorBox = document.getElementById("booking-action-error");
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

/* Checks if a valid ready-made or customized package is saved before going to booking.html */
function handleBookingButtonClick() {
  const savedPackage = readSavedPackageFromStorage();

  if (savedPackage && savedPackage.type === "ready" && findPackageByName(savedPackage.name)) {
    hideBookingActionError();
    window.location.href = "booking.html";
    return;
  }

  if (savedPackage && savedPackage.type === "custom" && typeof savedPackage.bookingName === "string" && savedPackage.bookingName.trim() !== "") {
    hideBookingActionError();
    window.location.href = "booking.html";
    return;
  }

  const errorBox = document.getElementById("booking-action-error");
  errorBox.textContent = "Please select a package or customize one before booking.";
  errorBox.classList.remove("d-none");
}

/* ==========================================================================
   7. Restoring Saved State on Page Load
   ========================================================================== */

/* Restores a saved ready-made or customized package from localStorage when the page loads */
function restoreSavedPackageState() {
  const savedPackage = readSavedPackageFromStorage();
  if (!savedPackage) {
    return;
  }

  if (savedPackage.type === "ready" && findPackageByName(savedPackage.name)) {
    applyReadyPackageSelectionUI(savedPackage.name);
    return;
  }

  if (savedPackage.type === "custom") {
    const areasInput = document.getElementById("custom-areas");
    const themeInput = document.getElementById("custom-theme");

    if (Array.isArray(savedPackage.areas)) {
      areasInput.value = savedPackage.areas.join(", ");
    } else if (typeof savedPackage.areas === "string") {
      areasInput.value = savedPackage.areas;
    }

    if (typeof savedPackage.theme === "string") {
      themeInput.value = savedPackage.theme;
    }

    clearReadyPackageSelectionUI();
    showCustomizeSuccessMessage();
  }
}

/* ==========================================================================
   8. Page Initialization
   ========================================================================== */

/* Sets up package cards, saved selection state, and form/button event listeners */
function initializeTourPackagesPage() {
  renderPackageCards();
  restoreSavedPackageState();

  const areasInput = document.getElementById("custom-areas");
  const themeInput = document.getElementById("custom-theme");
  const customizeForm = document.getElementById("customize-form");
  const bookingButton = document.getElementById("go-to-booking-btn");

  /* Clear inline field error as the user edits the Areas or Theme box */
  areasInput.addEventListener("input", function () {
    clearCustomizeFieldError(areasInput, document.getElementById("custom-areas-error"));
  });

  themeInput.addEventListener("input", function () {
    clearCustomizeFieldError(themeInput, document.getElementById("custom-theme-error"));
  });

  customizeForm.addEventListener("submit", handleCustomizeSubmit);
  bookingButton.addEventListener("click", handleBookingButtonClick);
}

/* Run initialization once the HTML document has finished loading */
document.addEventListener("DOMContentLoaded", initializeTourPackagesPage);
