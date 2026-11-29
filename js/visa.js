'use strict';

// Nationalities dropdown data for Visa Eligibility Check
const NATIONALITIES = [
  { label: 'United Kingdom', category: 'E-Visa / Visa Prior to Arrival', processingDays: 7, validityDays: 90 },
  { label: 'United States', category: 'E-Visa / Visa Prior to Arrival', processingDays: 7, validityDays: 90 },
  { label: 'Canada', category: 'E-Visa / Visa Prior to Arrival', processingDays: 7, validityDays: 90 },
  { label: 'Germany', category: 'E-Visa / Visa Prior to Arrival', processingDays: 7, validityDays: 90 },
  { label: 'France', category: 'E-Visa / Visa Prior to Arrival', processingDays: 7, validityDays: 90 },
  { label: 'Australia', category: 'E-Visa / Visa Prior to Arrival', processingDays: 7, validityDays: 90 },
  { label: 'Saudi Arabia', category: 'Visa Prior to Arrival (Tourist)', processingDays: 5, validityDays: 90 },
  { label: 'United Arab Emirates', category: 'Visa Prior to Arrival (Tourist)', processingDays: 5, validityDays: 90 },
  { label: 'Turkey', category: 'E-Visa / Tourist Visa', processingDays: 7, validityDays: 90 },
  { label: 'Malaysia', category: 'E-Visa / Tourist Visa', processingDays: 7, validityDays: 90 },
  { label: 'Japan', category: 'E-Visa / Visa Prior to Arrival', processingDays: 7, validityDays: 90 },
  { label: 'China', category: 'E-Visa / Tourist Visa', processingDays: 10, validityDays: 90 },
  { label: 'Country not listed', category: 'Unlisted', processingDays: 14, validityDays: 0 }
];

const VISA_PURPOSES = [
  { value: 'tourism', label: 'Tourism & Sightseeing (Gilgit, Skardu, Chitral)', extraDays: 0, note: 'Standard Pakistan Tourist E-Visa covers all open valley roads.' },
  { value: 'trekking', label: 'High-Altitude Trekking & Mountaineering', extraDays: 5, note: 'Restricted peaks and glaciers also require a trekking permit arranged alongside your visa.' },
  { value: 'photography', label: 'Travel Photography & Cultural Visits', extraDays: 0, note: 'Tourist visa applies for personal photography; commercial filming needs prior clearance.' },
  { value: 'group', label: 'Guided Family or Group Tour', extraDays: 0, note: 'Each traveler submits an individual online visa form with shared hotel bookings.' }
];

// 5-Step Timeline & matching Guide Text Wall content
const VISA_GUIDE_STEPS = [
  {
    id: 'step-check',
    number: 1,
    shortTitle: 'Check',
    shortCaption: 'Eligibility & arrival dates',
    heading: '1. Check Your Eligibility & Timeline',
    paragraphs: [
      'Before booking flights into Islamabad International Airport, confirm whether your passport qualifies for Pakistan’s Visa Prior to Arrival (Tourist) or standard Online Tourist E-Visa.',
      'Your passport must remain valid for at least 6 months beyond your planned arrival date and contain at least two blank pages. Apply at least 2 to 3 weeks ahead of departure so embassy or NADRA portal reviews finish comfortably before your flight.'
    ],
    bullets: [
      'Use the Visa Eligibility Check above with your exact arrival date.',
      'Ensure your arrival date falls within the visa validity window (typically 90 days from issue).'
    ]
  },
  {
    id: 'step-documents',
    number: 2,
    shortTitle: 'Documents',
    shortCaption: 'Passport, photo & bookings',
    heading: '2. Prepare Embassy & Portal Documents',
    paragraphs: [
      'Digital scans must be clear, cropped cleanly, and under the portal file-size limit. Having these files ready prevents delays or resubmission requests during embassy screening.',
      'If you are traveling with PaharNama, we supply your confirmed hotel reservations and day-by-day Northern Pakistan route sheet once your trip is booked.'
    ],
    bullets: [
      'Color scan of your passport bio-data page (6+ months validity).',
      'Recent passport-style photograph on a plain white background.',
      'Confirmed hotel booking voucher and day-by-day Northern Pakistan itinerary.',
      'Return flight reservation or tentative flight schedule.'
    ]
  },
  {
    id: 'step-apply',
    number: 3,
    shortTitle: 'Apply Online',
    shortCaption: 'Official portal & embassy review',
    heading: '3. Apply Online Through the Official Portal',
    paragraphs: [
      'Create an account on the official Pakistan Online Visa System (visa.nadra.gov.pk) and select the Tourist / Visit category matching your purpose.',
      'Fill in your personal details accurately, upload your document scans and invitation letter, and submit the application for embassy review. Visa Prior to Arrival applications for eligible countries generally process within 5 to 10 business days.'
    ],
    bullets: [
      'Double-check passport spelling and arrival dates before final submission.',
      'Save your application tracking ID to monitor embassy approval status.'
    ]
  },
  {
    id: 'step-invitation',
    number: 4,
    shortTitle: 'Invitation',
    shortCaption: 'Tour LOI from PaharNama',
    heading: '4. Invitation Letter From PaharNama',
    paragraphs: [
      'Once your tour dates and package are approved and confirmed with us, PaharNama prepares a formal Letter of Invitation (LOI) on company letterhead confirming your travel route, verified hotels, and 4x4 transport.',
      'Foreign travelers can attach this invitation letter to their visa file or carry a printed copy to confirm local host support during embassy checks and northern valley travel.'
    ],
    bullets: [
      'Submit the Request an Invitation Letter form on the right with your travel dates.',
      'We verify your itinerary and send your formal invitation package by email.'
    ]
  },
  {
    id: 'step-arrive',
    number: 5,
    shortTitle: 'Arrive & Register',
    shortCaption: 'Airport entry & checkpoints',
    heading: '5. Arrive in Islamabad & Register on Route',
    paragraphs: [
      'Print two copies of your approved Electronic Travel Authorization (ETA) or e-Visa grant notice before boarding your flight to Islamabad.',
      'When traveling north along the Karakoram Highway toward Gilgit, Skardu, or Chitral, routine police and tourism checkpoints ask to see your passport, visa copy, and hotel itinerary—keeping printed copies handy makes every stop quick and smooth.'
    ],
    bullets: [
      'Keep printed copies of your ETA/visa and PaharNama invitation letter in your daypack.',
      'Our Islamabad team greets you on arrival and coordinates all northern route check-ins.'
    ]
  }
];

// Package choices for Invitation Letter form
const TOUR_PACKAGES = [
  'Chitral Valley Explorer (5 Days)',
  'Gilgit & Hunza Corridor (6 Days)',
  'Skardu & Baltistan Lakes (7 Days)',
  'Custom Northern Pakistan Route'
];

/**
 * Parse DD/MM/YYYY (or YYYY-MM-DD) into a valid local Date at midnight, or null if invalid.
 */
function parseTravelDate(rawValue) {
  const value = rawValue.trim();
  if (!value) return null;

  let day;
  let month;
  let year;

  const dmyMatch = value.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  const ymdMatch = value.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);

  if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else if (ymdMatch) {
    year = Number(ymdMatch[1]);
    month = Number(ymdMatch[2]);
    day = Number(ymdMatch[3]);
  } else {
    return null;
  }

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function getTodayMidnight() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function formatReadableDate(dateObj) {
  return dateObj.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Sticky scroll-up header behavior matching index.html and maps.html.
 */
function initSmartStickyHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  let lastScrollY = window.scrollY;

  window.addEventListener(
    'scroll',
    function () {
      const currentY = window.scrollY;
      const headerHeight = header.offsetHeight;
      const mobileMenuOpen = Boolean(document.querySelector('#mainNavbar.show'));
      const dropdownOpen = Boolean(header.querySelector('.dropdown-menu.show'));

      if (currentY <= 10 || mobileMenuOpen || dropdownOpen) {
        header.classList.remove('header-hidden');
      } else if (currentY > lastScrollY && currentY > headerHeight) {
        header.classList.add('header-hidden');
      } else if (currentY < lastScrollY) {
        header.classList.remove('header-hidden');
      }

      lastScrollY = currentY;
    },
    { passive: true }
  );
}

/**
 * Populate and wire the Visa Eligibility Check form.
 */
function initVisaEligibilityChecker() {
  const nationalitySelect = document.getElementById('checkNationality');
  const purposeSelect = document.getElementById('checkPurpose');
  const arrivalInput = document.getElementById('checkArrivalDate');
  const form = document.getElementById('visaCheckForm');
  const resultBox = document.getElementById('visaCheckResult');

  if (!nationalitySelect || !purposeSelect || !arrivalInput || !form || !resultBox) return;

  NATIONALITIES.forEach(function (country) {
    const opt = document.createElement('option');
    opt.value = country.label;
    opt.textContent = country.label;
    nationalitySelect.appendChild(opt);
  });

  VISA_PURPOSES.forEach(function (purpose) {
    const opt = document.createElement('option');
    opt.value = purpose.value;
    opt.textContent = purpose.label;
    purposeSelect.appendChild(opt);
  });

  function showCheckerMessage(stateClass, titleText, metaItems, bodyText, actionLink) {
    resultBox.className = `visa-result-box mt-4 ${stateClass}`.trim();
    resultBox.hidden = false;
    resultBox.replaceChildren();

    const title = document.createElement('h3');
    title.className = 'visa-result-title';
    title.textContent = titleText;
    resultBox.appendChild(title);

    if (metaItems.length > 0) {
      const metaWrap = document.createElement('div');
      metaWrap.className = 'visa-result-meta';
      metaItems.forEach(function (text) {
        const span = document.createElement('span');
        span.textContent = text;
        metaWrap.appendChild(span);
      });
      resultBox.appendChild(metaWrap);
    }

    const body = document.createElement('p');
    body.className = 'mb-0';
    body.textContent = bodyText;
    resultBox.appendChild(body);

    if (actionLink) {
      const actionWrap = document.createElement('div');
      actionWrap.className = 'mt-3';
      actionWrap.appendChild(actionLink);
      resultBox.appendChild(actionWrap);
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const nationalityValue = nationalitySelect.value;
    const purposeValue = purposeSelect.value;
    const rawArrival = arrivalInput.value;

    if (!nationalityValue) {
      showCheckerMessage(
        'is-error',
        'Please select your nationality',
        [],
        'Choose your passport country from the Nationality dropdown to check visa eligibility.'
      );
      nationalitySelect.focus();
      return;
    }

    if (!purposeValue) {
      showCheckerMessage(
        'is-error',
        'Please select your travel purpose',
        [],
        'Choose the primary purpose of your Northern Pakistan visit.'
      );
      purposeSelect.focus();
      return;
    }

    const arrivalDate = parseTravelDate(rawArrival);
    const today = getTodayMidnight();

    if (!arrivalDate) {
      showCheckerMessage(
        'is-error',
        'Please enter a valid arrival date',
        [],
        'Use the DD/MM/YYYY format (for example, 15/06/2027).'
      );
      arrivalInput.focus();
      return;
    }

    if (arrivalDate < today) {
      showCheckerMessage(
        'is-error',
        'Arrival date cannot be in the past',
        [],
        'Enter your upcoming arrival date in Pakistan to check processing lead time and validity.'
      );
      arrivalInput.focus();
      return;
    }

    const countryData = NATIONALITIES.find(function (c) {
      return c.label === nationalityValue;
    });
    const purposeData = VISA_PURPOSES.find(function (p) {
      return p.value === purposeValue;
    });

    if (!countryData || countryData.category === 'Unlisted') {
      const contactBtn = document.createElement('a');
      contactBtn.href = 'contact.html';
      contactBtn.className = 'btn-sunrise';
      contactBtn.textContent = 'Contact Our Visa Team';

      showCheckerMessage(
        'is-warning',
        'Country not listed in quick checker',
        [`Planned Arrival: ${formatReadableDate(arrivalDate)}`],
        'Please contact our Islamabad team so we can confirm embassy requirements and prepare a tailored invitation letter for your nationality.',
        contactBtn
      );
      return;
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const daysUntilArrival = Math.round((arrivalDate - today) / msPerDay);
    const requiredLeadDays = countryData.processingDays + (purposeData ? purposeData.extraDays : 0);
    const validUntilDate = new Date(arrivalDate.getTime() + countryData.validityDays * msPerDay);

    const requestBtn = document.createElement('button');
    requestBtn.type = 'button';
    requestBtn.className = 'btn-sunrise';
    requestBtn.textContent = 'Request Invitation Letter';
    requestBtn.addEventListener('click', function () {
      const inviteCard = document.getElementById('invitationCard');
      const inviteName = document.getElementById('inviteName');
      const inviteFrom = document.getElementById('inviteFromDate');
      if (inviteFrom && !inviteFrom.value.trim()) {
        inviteFrom.value = rawArrival.trim();
      }
      if (inviteCard) {
        inviteCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (inviteName) {
        inviteName.focus({ preventScroll: true });
      }
    });

    if (daysUntilArrival >= requiredLeadDays) {
      showCheckerMessage(
        '',
        `Eligible & Ready in Time for ${formatReadableDate(arrivalDate)}`,
        [
          `Visa Type: ${countryData.category}`,
          `Estimated Processing: ~${requiredLeadDays} days`,
          `Valid Until: ~${formatReadableDate(validUntilDate)} (${countryData.validityDays}-day stay)`
        ],
        `You have ${daysUntilArrival} days before arrival, which is enough time to apply online and receive approval. ${purposeData ? purposeData.note : ''}`,
        requestBtn
      );
    } else {
      showCheckerMessage(
        'is-warning',
        `Tight Timeline for ${formatReadableDate(arrivalDate)}`,
        [
          `Visa Type: ${countryData.category}`,
          `Typical Processing: ~${requiredLeadDays} days`,
          `Days Remaining: ${daysUntilArrival}`
        ],
        `Standard processing usually takes around ${requiredLeadDays} days, so your visa may not be approved before ${formatReadableDate(arrivalDate)}. Apply immediately or request an invitation letter and contact our team for guidance.`,
        requestBtn
      );
    }
  });
}

/**
 * Render the 5-step interactive timeline and detailed left-column guide from VISA_GUIDE_STEPS.
 */
function initTimelineAndGuide() {
  const timelineList = document.getElementById('visaTimelineList');
  const guideContent = document.getElementById('visaGuideContent');
  if (!timelineList || !guideContent) return;

  VISA_GUIDE_STEPS.forEach(function (step, index) {
    // Timeline step button
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `timeline-step-btn${index === 0 ? ' is-active' : ''}`;
    btn.setAttribute('data-target-id', step.id);

    const badge = document.createElement('span');
    badge.className = 'timeline-step-number';
    badge.textContent = String(step.number);

    const textWrap = document.createElement('span');
    const title = document.createElement('span');
    title.className = 'timeline-step-title';
    title.textContent = step.shortTitle;

    const caption = document.createElement('span');
    caption.className = 'timeline-step-caption';
    caption.textContent = step.shortCaption;

    textWrap.append(title, caption);
    btn.append(badge, textWrap);

    btn.addEventListener('click', function () {
      timelineList.querySelectorAll('.timeline-step-btn').forEach(function (otherBtn) {
        otherBtn.classList.remove('is-active');
      });
      btn.classList.add('is-active');

      const targetSection = document.getElementById(step.id);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    li.appendChild(btn);
    timelineList.appendChild(li);

    // Guide article section
    const article = document.createElement('article');
    article.className = 'visa-guide-step';
    article.id = step.id;

    const heading = document.createElement('h3');
    heading.className = 'visa-guide-step-title';
    heading.textContent = step.heading;
    article.appendChild(heading);

    step.paragraphs.forEach(function (paraText) {
      const p = document.createElement('p');
      p.textContent = paraText;
      article.appendChild(p);
    });

    const ul = document.createElement('ul');
    ul.className = 'visa-guide-bullets';
    step.bullets.forEach(function (bulletText) {
      const item = document.createElement('li');
      item.textContent = bulletText;
      ul.appendChild(item);
    });
    article.appendChild(ul);

    guideContent.appendChild(article);
  });
}

/**
 * Populate and validate the Request an Invitation Letter form (no passport numbers collected).
 */
function initInvitationForm() {
  const form = document.getElementById('invitationForm');
  const nameInput = document.getElementById('inviteName');
  const emailInput = document.getElementById('inviteEmail');
  const fromInput = document.getElementById('inviteFromDate');
  const toInput = document.getElementById('inviteToDate');
  const packageSelect = document.getElementById('invitePackage');
  const passportConfirm = document.getElementById('invitePassportConfirm');
  const feedbackBox = document.getElementById('invitationFeedback');

  if (!form || !nameInput || !emailInput || !fromInput || !toInput || !packageSelect || !passportConfirm || !feedbackBox) {
    return;
  }

  TOUR_PACKAGES.forEach(function (pkgName) {
    const opt = document.createElement('option');
    opt.value = pkgName;
    opt.textContent = pkgName;
    packageSelect.appendChild(opt);
  });

  function setFieldError(inputEl, message) {
    const errorEl = document.getElementById(`${inputEl.id}Error`);
    if (message) {
      inputEl.classList.add('is-invalid');
      inputEl.classList.remove('is-valid');
      if (errorEl) errorEl.textContent = message;
      return false;
    }
    inputEl.classList.remove('is-invalid');
    inputEl.classList.add('is-valid');
    if (errorEl) errorEl.textContent = '';
    return true;
  }

  function validateName() {
    const val = nameInput.value.trim();
    if (val.length < 2) {
      return setFieldError(nameInput, 'Enter your full name (at least 2 characters).');
    }
    return setFieldError(nameInput, '');
  }

  function validateEmail() {
    const val = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(val)) {
      return setFieldError(emailInput, 'Enter a valid email address.');
    }
    return setFieldError(emailInput, '');
  }

  function validateFromDate() {
    const parsed = parseTravelDate(fromInput.value);
    if (!parsed) {
      return setFieldError(fromInput, 'Use DD/MM/YYYY format.');
    }
    if (parsed < getTodayMidnight()) {
      return setFieldError(fromInput, 'Start date cannot be in the past.');
    }
    return setFieldError(fromInput, '');
  }

  function validateToDate() {
    const toParsed = parseTravelDate(toInput.value);
    if (!toParsed) {
      return setFieldError(toInput, 'Use DD/MM/YYYY format.');
    }
    const fromParsed = parseTravelDate(fromInput.value);
    if (fromParsed && toParsed < fromParsed) {
      return setFieldError(toInput, 'Return date must be on or after start date.');
    }
    return setFieldError(toInput, '');
  }

  function validatePackage() {
    if (!packageSelect.value) {
      return setFieldError(packageSelect, 'Please choose a tour package.');
    }
    return setFieldError(packageSelect, '');
  }

  function validatePassportConfirm() {
    if (!passportConfirm.checked) {
      return setFieldError(passportConfirm, 'Please confirm your passport validity.');
    }
    return setFieldError(passportConfirm, '');
  }

  // Live validation as user edits fields
  nameInput.addEventListener('input', validateName);
  emailInput.addEventListener('input', validateEmail);
  fromInput.addEventListener('input', function () {
    validateFromDate();
    if (toInput.value.trim()) validateToDate();
  });
  toInput.addEventListener('input', validateToDate);
  packageSelect.addEventListener('change', validatePackage);
  passportConfirm.addEventListener('change', validatePassportConfirm);

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const validResults = [
      validateName(),
      validateEmail(),
      validateFromDate(),
      validateToDate(),
      validatePackage(),
      validatePassportConfirm()
    ];

    if (validResults.includes(false)) {
      feedbackBox.hidden = true;
      return;
    }

    const travelerName = nameInput.value.trim();
    const chosenPackage = packageSelect.value;

    feedbackBox.hidden = false;
    feedbackBox.replaceChildren();

    const strong = document.createElement('strong');
    strong.textContent = 'Request received!';

    const detail = document.createElement('p');
    detail.className = 'mb-0 mt-1';
    detail.textContent = `Thank you, ${travelerName}. Your simulated invitation letter request for "${chosenPackage}" has been recorded for review.`;

    feedbackBox.append(strong, detail);

    form.reset();
    [nameInput, emailInput, fromInput, toInput, packageSelect, passportConfirm].forEach(function (el) {
      el.classList.remove('is-valid', 'is-invalid');
    });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initSmartStickyHeader();
  initVisaEligibilityChecker();
  initTimelineAndGuide();
  initInvitationForm();
});
