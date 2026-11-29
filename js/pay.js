/* ==========================================================================
   PaharNama — Checkout & Payment Logic (js/pay.js)
   Handles sticky header navigation, localStorage hydration ('paharnama_checkout'),
   standalone demo switcher, live PKR calculation (Base, PAHAR10 10% promo,
   5% Gov. Tourism Tax on net subtotal), 5-state vertical checkout transitions,
   Pakistani payment rail validation, 2-second gateway simulation, and
   persistent e-receipt storage ('paharnama_receipts').
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    CHECKOUT: 'paharnama_checkout',
    RECEIPTS: 'paharnama_receipts'
  };

  const TAX_RATE = 0.05; // 5% Government Tourism Tax
  const PROMO_CODE = 'PAHAR10';
  const PROMO_DISCOUNT_RATE = 0.1; // 10% discount

  const SAMPLE_BOOKINGS = {
    tour: {
      itemType: 'Tour Package',
      name: 'Hunza & Skardu 5-Day Explorer Package',
      region: 'Hunza & Skardu',
      ratePerNight: 45000,
      nights: 1,
      guests: 2,
      image: '../images/gallery_passu.png',
      subtitle: '5 Days / 4 Nights · Guided Mountain Expedition',
      pricingMode: 'per_guest'
    },
    hotel: {
      itemType: 'Hotel Stay',
      name: "Eagle's Nest Hotel",
      region: 'Hunza',
      roomType: 'Deluxe Valley Suite',
      ratePerNight: 40000,
      nights: 2,
      guests: 2,
      image: '../images/hotel_eaglesnest.png',
      subtitle: 'Deluxe Valley Suite · Verified Certified Stay',
      pricingMode: 'per_unit'
    },
    transport: {
      itemType: 'Transportation',
      name: '4x4 Prado Mountain Charter (Islamabad – Skardu)',
      region: 'Skardu & Deosai',
      ratePerNight: 18500,
      nights: 4,
      guests: 4,
      image: '../images/gallery_deosai.png',
      subtitle: 'Private 4x4 SUV · Experienced Karakoram Driver',
      pricingMode: 'per_unit'
    }
  };

  const state = {
    currentStep: 1, // 1..5
    maxCompletedStep: 0,
    isFallbackDemo: false,
    promoApplied: false,
    booking: null,
    traveller: {
      fullName: '',
      email: '',
      idType: 'cnic',
      idNumber: '',
      mobile: '',
      checkinDate: '',
      notes: ''
    },
    paymentMethod: 'wallet', // 'wallet' | 'raast' | 'card'
    activeReceipt: null,
    receipts: [],
    verificationTimers: []
  };

  const dom = {};

  function cacheDom() {
    // Header navigation
    dom.locationsDropdown = document.getElementById('locations-dropdown');
    dom.locationsToggle = document.getElementById('locations-toggle');
    dom.hamburgerBtn = document.getElementById('hamburger-btn');
    dom.mobileNav = document.getElementById('mobile-nav');
    dom.mobileLocationsToggle = document.getElementById('mobile-locations-toggle');
    dom.mobileLocationsMenu = document.getElementById('mobile-locations-menu');

    // Demo fallback & progress bar
    dom.fallbackBanner = document.getElementById('fallback-banner');
    dom.fallbackBannerText = document.getElementById('fallback-banner-text');
    dom.sampleBtns = document.querySelectorAll('.sample-btn');
    dom.stepItems = document.querySelectorAll('#step-progress-list .step-item');
    dom.checkoutWorkspace = document.getElementById('checkout-workspace');

    // State 1
    dom.state1Card = document.getElementById('state-1-card');
    dom.state1Body = document.getElementById('state-1-body');
    dom.state1Summary = document.getElementById('state-1-summary');
    dom.editStep1Btn = document.getElementById('edit-step-1-btn');
    dom.inlineItemImg = document.getElementById('inline-item-img');
    dom.inlineItemType = document.getElementById('inline-item-type');
    dom.inlineItemRegion = document.getElementById('inline-item-region');
    dom.inlineItemName = document.getElementById('inline-item-name');
    dom.inlineItemFormula = document.getElementById('inline-item-formula');
    dom.travellerForm = document.getElementById('traveller-form');
    dom.travellerName = document.getElementById('traveller-name');
    dom.travellerEmail = document.getElementById('traveller-email');
    dom.idTypeRadios = document.querySelectorAll('input[name="idType"]');
    dom.idNumberLabel = document.getElementById('id-number-label');
    dom.travellerIdNumber = document.getElementById('traveller-id-number');
    dom.travellerMobile = document.getElementById('traveller-mobile');
    dom.travellerCheckin = document.getElementById('traveller-checkin');
    dom.travellerNotes = document.getElementById('traveller-notes');

    // State 2
    dom.state2Card = document.getElementById('state-2-card');
    dom.state2Body = document.getElementById('state-2-body');
    dom.state2Summary = document.getElementById('state-2-summary');
    dom.editStep2Btn = document.getElementById('edit-step-2-btn');
    dom.methodCards = document.querySelectorAll('.method-card');
    dom.methodRadios = document.querySelectorAll('input[name="paymentMethod"]');
    dom.backToState1Btn = document.getElementById('back-to-state-1-btn');
    dom.continueToState3Btn = document.getElementById('continue-to-state-3-btn');

    // State 3
    dom.state3Card = document.getElementById('state-3-card');
    dom.state3Subtitle = document.getElementById('state-3-subtitle');
    dom.state3Body = document.getElementById('state-3-body');
    dom.paymentDetailsForm = document.getElementById('payment-details-form');
    dom.paneWallet = document.getElementById('pane-wallet');
    dom.paneRaast = document.getElementById('pane-raast');
    dom.paneCard = document.getElementById('pane-card');
    dom.walletMobile = document.getElementById('wallet-mobile');
    dom.walletMpin = document.getElementById('wallet-mpin');
    dom.useTravellerMobileBtn = document.getElementById('use-traveller-mobile-btn');
    dom.paharnamaIban = document.getElementById('paharnama-iban');
    dom.copyIbanBtn = document.getElementById('copy-iban-btn');
    dom.raastBank = document.getElementById('raast-bank');
    dom.raastRef = document.getElementById('raast-ref');
    dom.cardNetworkBadge = document.getElementById('card-network-badge');
    dom.cardHolder = document.getElementById('card-holder');
    dom.cardNumber = document.getElementById('card-number');
    dom.cardExpiry = document.getElementById('card-expiry');
    dom.cardCvv = document.getElementById('card-cvv');
    dom.termsField = document.getElementById('terms-field');
    dom.acceptTermsCheckbox = document.getElementById('accept-terms-checkbox');
    dom.backToState2Btn = document.getElementById('back-to-state-2-btn');
    dom.confirmPaymentBtn = document.getElementById('confirm-payment-btn');

    // State 4
    dom.state4Card = document.getElementById('state-4-card');
    dom.processingSubstatus = document.getElementById('processing-substatus');
    dom.processingProgressFill = document.getElementById('processing-progress-fill');

    // Sidebar Summary
    dom.toggleDemoSwitcherBtn = document.getElementById('toggle-demo-switcher-btn');
    dom.summaryImg = document.getElementById('summary-img');
    dom.summaryItemType = document.getElementById('summary-item-type');
    dom.summaryRegion = document.getElementById('summary-region');
    dom.summaryName = document.getElementById('summary-name');
    dom.summarySubmeta = document.getElementById('summary-submeta');
    dom.summaryUnitsGroup = document.getElementById('summary-units-group');
    dom.summaryUnitsLabel = document.getElementById('summary-units-label');
    dom.summaryUnitsInput = document.getElementById('summary-units-input');
    dom.unitsDecBtn = document.getElementById('units-dec-btn');
    dom.unitsIncBtn = document.getElementById('units-inc-btn');
    dom.summaryGuestsInput = document.getElementById('summary-guests-input');
    dom.guestsDecBtn = document.getElementById('guests-dec-btn');
    dom.guestsIncBtn = document.getElementById('guests-inc-btn');
    dom.promoCodeInput = document.getElementById('promo-code-input');
    dom.applyPromoBtn = document.getElementById('apply-promo-btn');
    dom.promoFeedback = document.getElementById('promo-feedback');
    dom.breakdownBaseLabel = document.getElementById('breakdown-base-label');
    dom.breakdownBaseAmount = document.getElementById('breakdown-base-amount');
    dom.breakdownDiscountRow = document.getElementById('breakdown-discount-row');
    dom.breakdownDiscountAmount = document.getElementById('breakdown-discount-amount');
    dom.breakdownTaxAmount = document.getElementById('breakdown-tax-amount');
    dom.breakdownGrandTotal = document.getElementById('breakdown-grand-total');

    // State 5 Receipt
    dom.state5Card = document.getElementById('state-5-card');
    dom.receiptRefId = document.getElementById('receipt-ref-id');
    dom.receiptTimestamp = document.getElementById('receipt-timestamp');
    dom.receiptMethod = document.getElementById('receipt-method');
    dom.receiptPaidTotal = document.getElementById('receipt-paid-total');
    dom.rcptTravellerName = document.getElementById('rcpt-traveller-name');
    dom.rcptTravellerId = document.getElementById('rcpt-traveller-id');
    dom.rcptTravellerMobile = document.getElementById('rcpt-traveller-mobile');
    dom.rcptTravellerEmail = document.getElementById('rcpt-traveller-email');
    dom.rcptTravellerCheckin = document.getElementById('rcpt-traveller-checkin');
    dom.rcptItemName = document.getElementById('rcpt-item-name');
    dom.rcptItemRegion = document.getElementById('rcpt-item-region');
    dom.rcptItemUnits = document.getElementById('rcpt-item-units');
    dom.rcptItemGuests = document.getElementById('rcpt-item-guests');
    dom.rcptItemNotes = document.getElementById('rcpt-item-notes');
    dom.rcptBaseLabel = document.getElementById('rcpt-base-label');
    dom.rcptBaseAmount = document.getElementById('rcpt-base-amount');
    dom.rcptDiscountRow = document.getElementById('rcpt-discount-row');
    dom.rcptDiscountAmount = document.getElementById('rcpt-discount-amount');
    dom.rcptTaxAmount = document.getElementById('rcpt-tax-amount');
    dom.rcptTotalAmount = document.getElementById('rcpt-total-amount');
    dom.printReceiptBtn = document.getElementById('print-receipt-btn');
    dom.downloadJsonBtn = document.getElementById('download-json-btn');
    dom.startNewCheckoutBtn = document.getElementById('start-new-checkout-btn');

    // History & Toast
    dom.receiptsCountPill = document.getElementById('receipts-count-pill');
    dom.receiptsHistoryList = document.getElementById('receipts-history-list');
    dom.toast = document.getElementById('pay-toast');
  }

  /* --------------------------------------------------------------------------
     Storage, Formatting & Security Helpers
     -------------------------------------------------------------------------- */
  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJsonStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function removeStorageKey(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      // Ignore storage failures
    }
  }

  function formatPKR(amount) {
    return `PKR ${Math.round(Number(amount || 0)).toLocaleString('en-PK')}`;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
  }

  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.removeAttribute('hidden');
    window.clearTimeout(showToast.timerId);
    showToast.timerId = window.setTimeout(() => {
      dom.toast.setAttribute('hidden', '');
    }, 3400);
  }

  function getIsoDateOffset(daysFromToday) {
    const date = new Date();
    date.setDate(date.getDate() + daysFromToday);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /* --------------------------------------------------------------------------
     Header Navigation (Desktop Dropdown & Mobile Drawer)
     -------------------------------------------------------------------------- */
  function bindHeaderEvents() {
    if (dom.locationsToggle && dom.locationsDropdown) {
      dom.locationsToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = dom.locationsDropdown.classList.toggle('open');
        dom.locationsToggle.setAttribute('aria-expanded', String(isOpen));
      });

      document.addEventListener('click', (event) => {
        if (!dom.locationsDropdown.contains(event.target)) {
          dom.locationsDropdown.classList.remove('open');
          dom.locationsToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    if (dom.hamburgerBtn && dom.mobileNav) {
      dom.hamburgerBtn.addEventListener('click', () => {
        const isOpen = dom.mobileNav.hasAttribute('hidden');
        if (isOpen) {
          dom.mobileNav.removeAttribute('hidden');
        } else {
          dom.mobileNav.setAttribute('hidden', '');
        }
        dom.hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    if (dom.mobileLocationsToggle && dom.mobileLocationsMenu) {
      dom.mobileLocationsToggle.addEventListener('click', () => {
        const isOpening = dom.mobileLocationsMenu.hasAttribute('hidden');
        if (isOpening) {
          dom.mobileLocationsMenu.removeAttribute('hidden');
        } else {
          dom.mobileLocationsMenu.setAttribute('hidden', '');
        }
        dom.mobileLocationsToggle.setAttribute('aria-expanded', String(isOpening));
      });
    }
  }

  /* --------------------------------------------------------------------------
     Checkout Hydration & Pricing Engine
     -------------------------------------------------------------------------- */
  function normalizeBooking(raw) {
    const fallback = SAMPLE_BOOKINGS.tour;
    if (!raw || typeof raw !== 'object' || !raw.name) {
      return { ...fallback };
    }

    const itemType = raw.itemType || 'Hotel Stay';
    const isTour = itemType.toLowerCase().includes('tour') && raw.pricingMode !== 'per_unit';
    const rate = Math.max(500, Number(raw.ratePerNight || raw.rate || raw.price) || fallback.ratePerNight);
    const units = Math.min(14, Math.max(1, parseInt(raw.nights || raw.days || raw.units || 1, 10)));
    const guests = Math.min(12, Math.max(1, parseInt(raw.guests || 2, 10)));
    const pricingMode = raw.pricingMode || (isTour ? 'per_guest' : 'per_unit');

    let subtitle = raw.subtitle || '';
    if (!subtitle) {
      if (raw.roomType) {
        subtitle = `${raw.roomType} · Verified Partner Stay`;
      } else if (itemType.toLowerCase().includes('transport')) {
        subtitle = 'Private Mountain Transport · Driver Included';
      } else if (isTour) {
        subtitle = 'Guided Mountain Package';
      } else {
        subtitle = 'Verified Partner Stay';
      }
    }

    return {
      itemType,
      name: String(raw.name),
      region: String(raw.region || 'Northern Pakistan'),
      roomType: raw.roomType ? String(raw.roomType) : '',
      ratePerNight: rate,
      nights: units,
      guests,
      image: raw.image ? String(raw.image) : '../images/gallery_passu.png',
      subtitle,
      pricingMode
    };
  }

  function hydrateBookingFromStorage() {
    const saved = readJsonStorage(STORAGE_KEYS.CHECKOUT, null);
    if (saved && saved.name) {
      state.isFallbackDemo = false;
      state.booking = normalizeBooking(saved);
      dom.fallbackBanner.setAttribute('hidden', '');
    } else {
      state.isFallbackDemo = true;
      state.booking = { ...SAMPLE_BOOKINGS.tour };
      dom.fallbackBanner.removeAttribute('hidden');
      highlightActiveSampleButton('tour');
    }
  }

  function highlightActiveSampleButton(sampleKey) {
    dom.sampleBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.sample === sampleKey);
    });
  }

  function loadSampleBooking(sampleKey) {
    const sample = SAMPLE_BOOKINGS[sampleKey];
    if (!sample) return;

    state.booking = { ...sample };
    writeJsonStorage(STORAGE_KEYS.CHECKOUT, state.booking);
    highlightActiveSampleButton(sampleKey);
    renderOrderSummary();
    showToast(`Loaded sample: ${sample.name}`);
  }

  function calculatePricing() {
    const b = state.booking;
    const isPerGuest = b.pricingMode === 'per_guest';
    const multiplier = isPerGuest ? b.guests : b.nights;
    const unitNoun = isPerGuest
      ? b.guests === 1
        ? 'guest'
        : 'guests'
      : b.itemType.toLowerCase().includes('transport')
        ? b.nights === 1
          ? 'day'
          : 'days'
        : b.nights === 1
          ? 'night'
          : 'nights';

    const baseSubtotal = b.ratePerNight * multiplier;
    const discountAmount = state.promoApplied ? Math.round(baseSubtotal * PROMO_DISCOUNT_RATE) : 0;
    const discountedSubtotal = baseSubtotal - discountAmount;
    const taxAmount = Math.round(discountedSubtotal * TAX_RATE);
    const grandTotal = discountedSubtotal + taxAmount;

    return {
      isPerGuest,
      multiplier,
      unitNoun,
      formulaText: `${formatPKR(b.ratePerNight)} × ${multiplier} ${unitNoun}`,
      baseSubtotal,
      discountAmount,
      taxAmount,
      grandTotal
    };
  }

  function renderOrderSummary() {
    const b = state.booking;
    const pricing = calculatePricing();

    // Sidebar media & metadata
    dom.summaryImg.src = b.image;
    dom.summaryImg.alt = `${b.name} in ${b.region}`;
    dom.summaryItemType.textContent = b.itemType;
    dom.summaryRegion.textContent = b.region;
    dom.summaryName.textContent = b.name;
    dom.summarySubmeta.textContent = b.subtitle;

    // Inline State 1 preview
    dom.inlineItemImg.src = b.image;
    dom.inlineItemImg.alt = `${b.name} preview`;
    dom.inlineItemType.textContent = b.itemType;
    dom.inlineItemRegion.textContent = b.region;
    dom.inlineItemName.textContent = b.name;
    dom.inlineItemFormula.textContent = `${pricing.formulaText} = ${formatPKR(pricing.baseSubtotal)}`;

    // Quantity editor visibility & labels
    if (pricing.isPerGuest) {
      dom.summaryUnitsGroup.setAttribute('hidden', '');
    } else {
      dom.summaryUnitsGroup.removeAttribute('hidden');
      dom.summaryUnitsLabel.textContent = b.itemType.toLowerCase().includes('transport') ? 'Days' : 'Nights';
      dom.summaryUnitsInput.value = String(b.nights);
    }
    dom.summaryGuestsInput.value = String(b.guests);

    // Breakdown rows
    dom.breakdownBaseLabel.textContent = `Base Rate (${pricing.formulaText})`;
    dom.breakdownBaseAmount.textContent = formatPKR(pricing.baseSubtotal);

    if (state.promoApplied) {
      dom.breakdownDiscountRow.removeAttribute('hidden');
      dom.breakdownDiscountAmount.textContent = `- ${formatPKR(pricing.discountAmount)}`;
    } else {
      dom.breakdownDiscountRow.setAttribute('hidden', '');
    }

    dom.breakdownTaxAmount.textContent = formatPKR(pricing.taxAmount);
    dom.breakdownGrandTotal.textContent = formatPKR(pricing.grandTotal);
    dom.confirmPaymentBtn.textContent = `Pay ${formatPKR(pricing.grandTotal)} Now`;
  }

  function updateUnitsOrGuests(field, newValue) {
    if (field === 'nights') {
      state.booking.nights = Math.min(14, Math.max(1, parseInt(newValue, 10) || 1));
    } else if (field === 'guests') {
      state.booking.guests = Math.min(12, Math.max(1, parseInt(newValue, 10) || 1));
    }
    if (!state.isFallbackDemo) {
      writeJsonStorage(STORAGE_KEYS.CHECKOUT, state.booking);
    }
    renderOrderSummary();
  }

  function handlePromoAction() {
    if (state.promoApplied) {
      state.promoApplied = false;
      dom.promoCodeInput.value = '';
      dom.promoCodeInput.disabled = false;
      dom.applyPromoBtn.textContent = 'Apply';
      dom.promoFeedback.textContent = 'Promo code removed.';
      dom.promoFeedback.className = 'promo-feedback';
      renderOrderSummary();
      return;
    }

    const entered = dom.promoCodeInput.value.trim().toUpperCase();
    if (!entered) {
      dom.promoFeedback.textContent = 'Enter a promo code (hint: PAHAR10).';
      dom.promoFeedback.className = 'promo-feedback is-error';
      return;
    }

    if (entered === PROMO_CODE) {
      state.promoApplied = true;
      dom.promoCodeInput.value = PROMO_CODE;
      dom.promoCodeInput.disabled = true;
      dom.applyPromoBtn.textContent = 'Remove';
      dom.promoFeedback.textContent = 'PAHAR10 applied — 10% explorer discount unlocked!';
      dom.promoFeedback.className = 'promo-feedback is-success';
      renderOrderSummary();
      showToast('Promo code PAHAR10 applied (10% off).');
    } else {
      dom.promoFeedback.textContent = `Invalid code "${entered}". Use PAHAR10 for 10% off.`;
      dom.promoFeedback.className = 'promo-feedback is-error';
    }
  }

  /* --------------------------------------------------------------------------
     Input Formatters & Validation Helpers
     -------------------------------------------------------------------------- */
  function formatPakistaniMobile(rawValue) {
    const digits = rawValue.replace(/\D/g, '').slice(0, 11);
    if (digits.length > 4) {
      return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    }
    return digits;
  }

  function formatCnic(rawValue) {
    const digits = rawValue.replace(/\D/g, '').slice(0, 13);
    if (digits.length > 12) {
      return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
    }
    if (digits.length > 5) {
      return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    }
    return digits;
  }

  function formatCardNumber(rawValue) {
    const digits = rawValue.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  function formatCardExpiry(rawValue) {
    const digits = rawValue.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  }

  function setFieldError(inputEl, errorElId, message) {
    const errorEl = document.getElementById(errorElId);
    const fieldWrap = inputEl.classList.contains('form-field') ? inputEl : inputEl.closest('.form-field');
    if (errorEl) errorEl.textContent = message;
    if (fieldWrap) fieldWrap.classList.toggle('has-error', Boolean(message));
  }

  function getSelectedIdType() {
    const checked = document.querySelector('input[name="idType"]:checked');
    return checked ? checked.value : 'cnic';
  }

  function updateIdFieldMode() {
    const idType = getSelectedIdType();
    if (idType === 'cnic') {
      dom.idNumberLabel.innerHTML = 'CNIC Number <span class="req">*</span>';
      dom.travellerIdNumber.placeholder = '35202-1234567-1';
      dom.travellerIdNumber.maxLength = 15;
      dom.travellerIdNumber.value = formatCnic(dom.travellerIdNumber.value);
    } else {
      dom.idNumberLabel.innerHTML = 'Passport Number <span class="req">*</span>';
      dom.travellerIdNumber.placeholder = 'AB1234567';
      dom.travellerIdNumber.maxLength = 9;
      dom.travellerIdNumber.value = dom.travellerIdNumber.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 9);
    }
    setFieldError(dom.travellerIdNumber, 'error-traveller-id', '');
  }

  /* --------------------------------------------------------------------------
     State 1 Validation (Traveller Details)
     -------------------------------------------------------------------------- */
  function validateTravellerField(fieldId) {
    if (fieldId === 'traveller-name') {
      const val = dom.travellerName.value.trim();
      const msg = val.length < 3 ? 'Enter full name (at least 3 characters).' : '';
      setFieldError(dom.travellerName, 'error-traveller-name', msg);
      return !msg;
    }

    if (fieldId === 'traveller-email') {
      const val = dom.travellerEmail.value.trim();
      const msg = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val) ? 'Enter a valid email address.' : '';
      setFieldError(dom.travellerEmail, 'error-traveller-email', msg);
      return !msg;
    }

    if (fieldId === 'traveller-id-number') {
      const idType = getSelectedIdType();
      let msg = '';
      if (idType === 'cnic') {
        const formatted = formatCnic(dom.travellerIdNumber.value);
        dom.travellerIdNumber.value = formatted;
        if (!/^\d{5}-\d{7}-\d$/.test(formatted)) {
          msg = 'Enter a valid 13-digit CNIC (XXXXX-XXXXXXX-X).';
        }
      } else {
        const cleaned = dom.travellerIdNumber.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 9);
        dom.travellerIdNumber.value = cleaned;
        if (!/^[A-Z0-9]{6,9}$/.test(cleaned)) {
          msg = 'Enter a valid Passport number (6–9 alphanumeric characters).';
        }
      }
      setFieldError(dom.travellerIdNumber, 'error-traveller-id', msg);
      return !msg;
    }

    if (fieldId === 'traveller-mobile') {
      const formatted = formatPakistaniMobile(dom.travellerMobile.value);
      dom.travellerMobile.value = formatted;
      const msg = !/^03\d{2}-\d{7}$/.test(formatted) ? 'Enter a valid 11-digit mobile (03XX-XXXXXXX).' : '';
      setFieldError(dom.travellerMobile, 'error-traveller-mobile', msg);
      return !msg;
    }

    if (fieldId === 'traveller-checkin') {
      const val = dom.travellerCheckin.value;
      const todayIso = getIsoDateOffset(0);
      let msg = '';
      if (!val) {
        msg = 'Please select a check-in or travel date.';
      } else if (val < todayIso) {
        msg = 'Check-in date cannot be in the past.';
      }
      setFieldError(dom.travellerCheckin, 'error-traveller-checkin', msg);
      return !msg;
    }

    return true;
  }

  function validateState1() {
    const fields = [
      'traveller-name',
      'traveller-email',
      'traveller-id-number',
      'traveller-mobile',
      'traveller-checkin'
    ];
    let firstInvalidId = null;
    fields.forEach((id) => {
      if (!validateTravellerField(id) && !firstInvalidId) {
        firstInvalidId = id;
      }
    });

    if (firstInvalidId) {
      const el = document.getElementById(firstInvalidId);
      if (el) el.focus();
      showToast('Please fix the highlighted traveller details.');
      return false;
    }

    state.traveller = {
      fullName: dom.travellerName.value.trim(),
      email: dom.travellerEmail.value.trim(),
      idType: getSelectedIdType(),
      idNumber: dom.travellerIdNumber.value.trim(),
      mobile: dom.travellerMobile.value.trim(),
      checkinDate: dom.travellerCheckin.value,
      notes: dom.travellerNotes.value.trim()
    };

    return true;
  }

  /* --------------------------------------------------------------------------
     State 2 & State 3 Validation (Payment Rail & Details)
     -------------------------------------------------------------------------- */
  function getMethodLabel(methodKey) {
    if (methodKey === 'wallet') {
      const provider = document.querySelector('input[name="walletProvider"]:checked');
      return `${provider ? provider.value : 'JazzCash'} Mobile Wallet`;
    }
    if (methodKey === 'raast') {
      const bank = dom.raastBank.value || 'Bank Transfer';
      return `RAAST / ${bank}`;
    }
    const cardKind = document.querySelector('input[name="cardKind"]:checked');
    const network = dom.cardNetworkBadge.textContent.includes('Visa')
      ? 'Visa'
      : dom.cardNetworkBadge.textContent.includes('Mastercard')
        ? 'Mastercard'
        : 'Card';
    return `${cardKind ? cardKind.value : 'Card'} (${network})`;
  }

  function updateActivePaymentPane() {
    const method = state.paymentMethod;
    dom.paneWallet.hidden = method !== 'wallet';
    dom.paneRaast.hidden = method !== 'raast';
    dom.paneCard.hidden = method !== 'card';

    if (method === 'wallet') {
      dom.state3Subtitle.textContent = 'Enter your JazzCash or EasyPaisa 11-digit number and 4-digit MPIN.';
    } else if (method === 'raast') {
      dom.state3Subtitle.textContent = 'Transfer via RAAST IBAN and submit your Transaction Reference ID.';
    } else {
      dom.state3Subtitle.textContent = 'Enter your 16-digit Visa or Mastercard details.';
    }
  }

  function validateCardExpiryValue(mmYy) {
    if (!/^\d{2}\/\d{2}$/.test(mmYy)) {
      return 'Use MM/YY format (e.g., 08/28).';
    }
    const [mmStr, yyStr] = mmYy.split('/');
    const month = parseInt(mmStr, 10);
    const year = 2000 + parseInt(yyStr, 10);
    if (month < 1 || month > 12) {
      return 'Expiry month must be between 01 and 12.';
    }
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return 'This card appears to be expired.';
    }
    return '';
  }

  function validatePaymentDetailField(fieldId) {
    if (fieldId === 'wallet-mobile') {
      const formatted = formatPakistaniMobile(dom.walletMobile.value);
      dom.walletMobile.value = formatted;
      const msg = !/^03\d{2}-\d{7}$/.test(formatted) ? 'Enter a valid 11-digit wallet mobile (03XX-XXXXXXX).' : '';
      setFieldError(dom.walletMobile, 'error-wallet-mobile', msg);
      return !msg;
    }

    if (fieldId === 'wallet-mpin') {
      const digits = dom.walletMpin.value.replace(/\D/g, '').slice(0, 4);
      dom.walletMpin.value = digits;
      const msg = !/^\d{4}$/.test(digits) ? 'Enter your 4-digit wallet MPIN.' : '';
      setFieldError(dom.walletMpin, 'error-wallet-mpin', msg);
      return !msg;
    }

    if (fieldId === 'raast-bank') {
      const msg = !dom.raastBank.value ? 'Select your sending Pakistani bank.' : '';
      setFieldError(dom.raastBank, 'error-raast-bank', msg);
      return !msg;
    }

    if (fieldId === 'raast-ref') {
      const val = dom.raastRef.value.trim().toUpperCase();
      dom.raastRef.value = val;
      const msg = !/^[A-Z0-9-]{6,24}$/.test(val)
        ? 'Enter a valid Transaction Reference ID (min 6 letters/digits).'
        : '';
      setFieldError(dom.raastRef, 'error-raast-ref', msg);
      return !msg;
    }

    if (fieldId === 'card-holder') {
      const val = dom.cardHolder.value.trim();
      const msg = val.length < 3 ? 'Enter the cardholder name.' : '';
      setFieldError(dom.cardHolder, 'error-card-holder', msg);
      return !msg;
    }

    if (fieldId === 'card-number') {
      const formatted = formatCardNumber(dom.cardNumber.value);
      dom.cardNumber.value = formatted;
      const digits = formatted.replace(/\s/g, '');
      const msg = digits.length !== 16 ? 'Enter a complete 16-digit card number.' : '';
      setFieldError(dom.cardNumber, 'error-card-number', msg);
      return !msg;
    }

    if (fieldId === 'card-expiry') {
      const formatted = formatCardExpiry(dom.cardExpiry.value);
      dom.cardExpiry.value = formatted;
      const msg = validateCardExpiryValue(formatted);
      setFieldError(dom.cardExpiry, 'error-card-expiry', msg);
      return !msg;
    }

    if (fieldId === 'card-cvv') {
      const digits = dom.cardCvv.value.replace(/\D/g, '').slice(0, 4);
      dom.cardCvv.value = digits;
      const msg = !/^\d{3,4}$/.test(digits) ? 'Enter 3 or 4 digit CVV.' : '';
      setFieldError(dom.cardCvv, 'error-card-cvv', msg);
      return !msg;
    }

    if (fieldId === 'accept-terms-checkbox') {
      const ok = dom.acceptTermsCheckbox.checked;
      setFieldError(dom.termsField, 'error-terms', ok ? '' : 'Please accept the booking terms and cancellation policy.');
      return ok;
    }

    return true;
  }

  function validateState3() {
    let fields = [];
    if (state.paymentMethod === 'wallet') {
      fields = ['wallet-mobile', 'wallet-mpin'];
    } else if (state.paymentMethod === 'raast') {
      fields = ['raast-bank', 'raast-ref'];
    } else {
      fields = ['card-holder', 'card-number', 'card-expiry', 'card-cvv'];
    }
    fields.push('accept-terms-checkbox');

    let firstInvalidId = null;
    fields.forEach((id) => {
      if (!validatePaymentDetailField(id) && !firstInvalidId) {
        firstInvalidId = id;
      }
    });

    if (firstInvalidId) {
      const el = document.getElementById(firstInvalidId);
      if (el) el.focus();
      showToast('Please complete all required payment details.');
      return false;
    }

    return true;
  }

  function buildMaskedPaymentDetail() {
    if (state.paymentMethod === 'wallet') {
      const provider = document.querySelector('input[name="walletProvider"]:checked')?.value || 'JazzCash';
      const mobile = dom.walletMobile.value.trim();
      return `${provider} (${mobile.slice(0, 5)}***${mobile.slice(-4)})`;
    }
    if (state.paymentMethod === 'raast') {
      return `RAAST · ${dom.raastBank.value} (Ref: ${dom.raastRef.value.trim()})`;
    }
    const digits = dom.cardNumber.value.replace(/\D/g, '');
    const kind = document.querySelector('input[name="cardKind"]:checked')?.value || 'Card';
    return `${kind} (•••• ${digits.slice(-4)})`;
  }

  /* --------------------------------------------------------------------------
     5-State Stepper Controller
     -------------------------------------------------------------------------- */
  function updateProgressIndicator() {
    dom.stepItems.forEach((item) => {
      const stepNum = Number(item.dataset.step);
      item.classList.remove('is-active', 'is-completed');
      item.removeAttribute('aria-current');

      if (stepNum < state.currentStep || (state.currentStep === 5 && stepNum === 5)) {
        item.classList.add('is-completed');
      }
      if (stepNum === state.currentStep && state.currentStep < 5) {
        item.classList.add('is-active');
        item.setAttribute('aria-current', 'step');
      } else if (stepNum === 5 && state.currentStep === 5) {
        item.setAttribute('aria-current', 'step');
      }
    });
  }

  function renderStepSummaries() {
    if (state.maxCompletedStep >= 1 && state.traveller.fullName) {
      dom.state1Summary.innerHTML = `
        <span><strong>Traveller:</strong> ${escapeHtml(state.traveller.fullName)}</span>
        <span><strong>ID:</strong> ${escapeHtml(state.traveller.idNumber)}</span>
        <span><strong>Mobile:</strong> ${escapeHtml(state.traveller.mobile)}</span>
        <span><strong>Date:</strong> ${escapeHtml(state.traveller.checkinDate)}</span>
      `;
    }
    if (state.maxCompletedStep >= 2) {
      dom.state2Summary.innerHTML = `
        <span><strong>Selected Rail:</strong> ${escapeHtml(getMethodLabel(state.paymentMethod))}</span>
      `;
    }
  }

  function goToStep(stepNumber) {
    state.currentStep = stepNumber;
    updateProgressIndicator();
    renderStepSummaries();

    if (stepNumber === 5) {
      dom.checkoutWorkspace.setAttribute('hidden', '');
      dom.fallbackBanner.setAttribute('hidden', '');
      dom.state5Card.removeAttribute('hidden');
      dom.state5Card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    dom.checkoutWorkspace.removeAttribute('hidden');
    dom.state5Card.setAttribute('hidden', '');
    if (state.isFallbackDemo) {
      dom.fallbackBanner.removeAttribute('hidden');
    }

    // Toggle State 4 verification panel vs steps 1–3
    const isProcessing = stepNumber === 4;
    dom.state1Card.hidden = isProcessing;
    dom.state2Card.hidden = isProcessing;
    dom.state3Card.hidden = isProcessing;
    dom.state4Card.hidden = !isProcessing;

    if (isProcessing) {
      dom.state4Card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Configure Step 1 card state
    configureStepCard(dom.state1Card, dom.state1Body, dom.state1Summary, dom.editStep1Btn, 1);
    // Configure Step 2 card state
    configureStepCard(dom.state2Card, dom.state2Body, dom.state2Summary, dom.editStep2Btn, 2);
    // Configure Step 3 card state
    configureStepCard(dom.state3Card, dom.state3Body, null, null, 3);

    if (stepNumber === 3) {
      updateActivePaymentPane();
    }

    const activeCard = document.getElementById(`state-${stepNumber}-card`);
    if (activeCard) {
      activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function configureStepCard(cardEl, bodyEl, summaryEl, editBtnEl, stepNum) {
    const isOpen = state.currentStep === stepNum;
    const isCompleted = state.currentStep > stepNum || state.maxCompletedStep >= stepNum;

    cardEl.classList.toggle('is-open', isOpen);
    cardEl.classList.toggle('is-completed', !isOpen && isCompleted);
    cardEl.classList.toggle('is-locked', !isOpen && !isCompleted);

    if (isOpen) {
      bodyEl.removeAttribute('hidden');
      if (summaryEl) summaryEl.setAttribute('hidden', '');
      if (editBtnEl) editBtnEl.setAttribute('hidden', '');
    } else {
      bodyEl.setAttribute('hidden', '');
      if (isCompleted) {
        if (summaryEl) summaryEl.removeAttribute('hidden');
        if (editBtnEl) editBtnEl.removeAttribute('hidden');
      } else {
        if (summaryEl) summaryEl.setAttribute('hidden', '');
        if (editBtnEl) editBtnEl.setAttribute('hidden', '');
      }
    }
  }

  /* --------------------------------------------------------------------------
     State 4 Verification Simulation & State 5 Receipt Generation
     -------------------------------------------------------------------------- */
  function generateReceiptRefId() {
    const existing = new Set(state.receipts.map((item) => item.referenceId));
    let refId = '';
    do {
      const code = Math.floor(1000 + Math.random() * 9000);
      refId = `#PAHAR-PAY-${code}`;
    } while (existing.has(refId));
    return refId;
  }

  function clearVerificationTimers() {
    state.verificationTimers.forEach((id) => window.clearTimeout(id));
    state.verificationTimers = [];
  }

  function startPaymentVerification() {
    clearVerificationTimers();
    goToStep(4);

    dom.processingSubstatus.textContent = 'Establishing secure handshake with Pakistani payment gateway...';
    dom.processingProgressFill.style.transition = 'none';
    dom.processingProgressFill.style.width = '0%';

    // Trigger smooth 2-second progress animation on next frame
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        dom.processingProgressFill.style.transition = 'width 2s linear';
        dom.processingProgressFill.style.width = '100%';
      });
    });

    const t1 = window.setTimeout(() => {
      dom.processingSubstatus.textContent = `Authorizing ${formatPKR(calculatePricing().grandTotal)} via ${getMethodLabel(state.paymentMethod)}...`;
    }, 900);

    const t2 = window.setTimeout(() => {
      completePaymentAndBuildReceipt();
    }, 2000);

    state.verificationTimers.push(t1, t2);
  }

  function completePaymentAndBuildReceipt() {
    const pricing = calculatePricing();
    const b = state.booking;
    const now = new Date();

    const receipt = {
      referenceId: generateReceiptRefId(),
      issuedAtIso: now.toISOString(),
      issuedAtFormatted: now.toLocaleString('en-PK', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
      paymentMethodKey: state.paymentMethod,
      paymentMethodDisplay: buildMaskedPaymentDetail(),
      traveller: { ...state.traveller },
      booking: { ...b },
      promoCode: state.promoApplied ? PROMO_CODE : null,
      pricing: {
        formulaText: pricing.formulaText,
        baseSubtotal: pricing.baseSubtotal,
        discountAmount: pricing.discountAmount,
        taxAmount: pricing.taxAmount,
        grandTotal: pricing.grandTotal
      }
    };

    state.receipts = [receipt, ...state.receipts];
    writeJsonStorage(STORAGE_KEYS.RECEIPTS, state.receipts);
    removeStorageKey(STORAGE_KEYS.CHECKOUT);

    state.activeReceipt = receipt;
    state.maxCompletedStep = 5;
    renderReceipt(receipt);
    renderReceiptsHistory();
    goToStep(5);
    showToast(`Payment confirmed! Receipt ${receipt.referenceId} saved.`);
  }

  function renderReceipt(receipt) {
    const b = receipt.booking;
    const t = receipt.traveller;
    const p = receipt.pricing;

    dom.receiptRefId.textContent = receipt.referenceId;
    dom.receiptTimestamp.textContent = receipt.issuedAtFormatted;
    dom.receiptMethod.textContent = receipt.paymentMethodDisplay;
    dom.receiptPaidTotal.textContent = formatPKR(p.grandTotal);

    dom.rcptTravellerName.textContent = t.fullName;
    dom.rcptTravellerId.textContent = `${t.idType.toUpperCase()}: ${t.idNumber}`;
    dom.rcptTravellerMobile.textContent = t.mobile;
    dom.rcptTravellerEmail.textContent = t.email;
    dom.rcptTravellerCheckin.textContent = t.checkinDate;

    dom.rcptItemName.textContent = b.roomType ? `${b.name} (${b.roomType})` : b.name;
    dom.rcptItemRegion.textContent = `${b.itemType} · ${b.region}`;
    dom.rcptItemUnits.textContent =
      b.pricingMode === 'per_guest'
        ? b.subtitle
        : `${b.nights} ${b.itemType.toLowerCase().includes('transport') ? 'day(s)' : 'night(s)'}`;
    dom.rcptItemGuests.textContent = `${b.guests} ${b.guests === 1 ? 'Guest' : 'Guests'}`;
    dom.rcptItemNotes.textContent = t.notes || 'None';

    dom.rcptBaseLabel.textContent = `Base Rate (${p.formulaText})`;
    dom.rcptBaseAmount.textContent = formatPKR(p.baseSubtotal);

    if (receipt.promoCode && p.discountAmount > 0) {
      dom.rcptDiscountRow.removeAttribute('hidden');
      dom.rcptDiscountAmount.textContent = `- ${formatPKR(p.discountAmount)}`;
    } else {
      dom.rcptDiscountRow.setAttribute('hidden', '');
    }

    dom.rcptTaxAmount.textContent = formatPKR(p.taxAmount);
    dom.rcptTotalAmount.textContent = formatPKR(p.grandTotal);
  }

  function downloadReceiptAsJson(receipt) {
    if (!receipt) return;
    const cleanId = receipt.referenceId.replace('#', '');
    const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `paharnama-receipt-${cleanId}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${cleanId}.json`);
  }

  function renderReceiptsHistory() {
    dom.receiptsCountPill.textContent = String(state.receipts.length);

    if (state.receipts.length === 0) {
      dom.receiptsHistoryList.innerHTML = `
        <div class="history-empty">
          No completed payments recorded in this browser yet. Complete the 5-step checkout above to generate an official e-receipt.
        </div>
      `;
      return;
    }

    dom.receiptsHistoryList.innerHTML = state.receipts
      .map(
        (rcpt) => `
        <article class="history-item">
          <div class="history-item-top">
            <span class="history-ref">${escapeHtml(rcpt.referenceId)}</span>
            <span class="history-status">Paid</span>
          </div>
          <h3 class="history-item-name">${escapeHtml(rcpt.booking.name)}</h3>
          <p class="history-item-meta">
            ${escapeHtml(rcpt.traveller.fullName)} &middot; ${escapeHtml(rcpt.issuedAtFormatted)}
          </p>
          <p class="history-item-meta">${escapeHtml(rcpt.paymentMethodDisplay)}</p>
          <div class="history-item-footer">
            <strong class="history-item-total">${formatPKR(rcpt.pricing.grandTotal)}</strong>
            <div class="history-item-actions">
              <button type="button" class="btn-history-sm" data-history-action="view" data-ref="${escapeHtml(rcpt.referenceId)}">View</button>
              <button type="button" class="btn-history-sm" data-history-action="download" data-ref="${escapeHtml(rcpt.referenceId)}">JSON</button>
            </div>
          </div>
        </article>
      `
      )
      .join('');
  }

  function resetCheckoutForNewDemo() {
    clearVerificationTimers();
    state.promoApplied = false;
    state.maxCompletedStep = 0;
    state.activeReceipt = null;
    state.isFallbackDemo = true;
    state.booking = { ...SAMPLE_BOOKINGS.tour };

    dom.promoCodeInput.value = '';
    dom.promoCodeInput.disabled = false;
    dom.applyPromoBtn.textContent = 'Apply';
    dom.promoFeedback.textContent = '';
    dom.promoFeedback.className = 'promo-feedback';

    dom.travellerForm.reset();
    dom.paymentDetailsForm.reset();
    dom.travellerCheckin.value = getIsoDateOffset(1);
    updateIdFieldMode();
    selectPaymentMethod('wallet');
    highlightActiveSampleButton('tour');
    renderOrderSummary();
    goToStep(1);
  }

  function selectPaymentMethod(methodKey) {
    state.paymentMethod = methodKey;
    dom.methodCards.forEach((card) => {
      const isMatch = card.dataset.method === methodKey;
      card.classList.toggle('is-selected', isMatch);
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = isMatch;
    });
    updateActivePaymentPane();
  }

  /* --------------------------------------------------------------------------
     Event Binding
     -------------------------------------------------------------------------- */
  function bindCheckoutEvents() {
    // Sample switcher buttons
    dom.sampleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        loadSampleBooking(btn.dataset.sample);
      });
    });

    dom.toggleDemoSwitcherBtn.addEventListener('click', () => {
      const isHidden = dom.fallbackBanner.hasAttribute('hidden');
      if (isHidden) {
        dom.fallbackBanner.removeAttribute('hidden');
      } else {
        dom.fallbackBanner.setAttribute('hidden', '');
      }
    });

    // Summary quantity & guest steppers
    dom.unitsDecBtn.addEventListener('click', () => updateUnitsOrGuests('nights', state.booking.nights - 1));
    dom.unitsIncBtn.addEventListener('click', () => updateUnitsOrGuests('nights', state.booking.nights + 1));
    dom.summaryUnitsInput.addEventListener('change', () => updateUnitsOrGuests('nights', dom.summaryUnitsInput.value));

    dom.guestsDecBtn.addEventListener('click', () => updateUnitsOrGuests('guests', state.booking.guests - 1));
    dom.guestsIncBtn.addEventListener('click', () => updateUnitsOrGuests('guests', state.booking.guests + 1));
    dom.summaryGuestsInput.addEventListener('change', () => updateUnitsOrGuests('guests', dom.summaryGuestsInput.value));

    // Promo code
    dom.applyPromoBtn.addEventListener('click', handlePromoAction);
    dom.promoCodeInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handlePromoAction();
      }
    });

    // State 1 inputs & live formatting
    dom.idTypeRadios.forEach((radio) => {
      radio.addEventListener('change', updateIdFieldMode);
    });

    dom.travellerIdNumber.addEventListener('input', () => {
      if (getSelectedIdType() === 'cnic') {
        dom.travellerIdNumber.value = formatCnic(dom.travellerIdNumber.value);
      } else {
        dom.travellerIdNumber.value = dom.travellerIdNumber.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 9);
      }
      if (dom.travellerIdNumber.closest('.form-field').classList.contains('has-error')) {
        validateTravellerField('traveller-id-number');
      }
    });

    dom.travellerMobile.addEventListener('input', () => {
      dom.travellerMobile.value = formatPakistaniMobile(dom.travellerMobile.value);
      if (dom.travellerMobile.closest('.form-field').classList.contains('has-error')) {
        validateTravellerField('traveller-mobile');
      }
    });

    ['traveller-name', 'traveller-email', 'traveller-id-number', 'traveller-mobile', 'traveller-checkin'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('blur', () => validateTravellerField(id));
      el.addEventListener('input', () => {
        if (el.closest('.form-field').classList.contains('has-error')) {
          validateTravellerField(id);
        }
      });
    });

    dom.travellerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (validateState1()) {
        state.maxCompletedStep = Math.max(state.maxCompletedStep, 1);
        goToStep(2);
      }
    });

    dom.editStep1Btn.addEventListener('click', () => goToStep(1));

    // State 2 method selection
    dom.methodRadios.forEach((radio) => {
      radio.addEventListener('change', () => {
        selectPaymentMethod(radio.value);
      });
    });

    dom.backToState1Btn.addEventListener('click', () => goToStep(1));
    dom.continueToState3Btn.addEventListener('click', () => {
      state.maxCompletedStep = Math.max(state.maxCompletedStep, 2);
      goToStep(3);
    });
    dom.editStep2Btn.addEventListener('click', () => goToStep(2));

    // State 3 dynamic fields & formatting
    dom.useTravellerMobileBtn.addEventListener('click', () => {
      const mobile = state.traveller.mobile || dom.travellerMobile.value.trim();
      if (mobile) {
        dom.walletMobile.value = mobile;
        validatePaymentDetailField('wallet-mobile');
      } else {
        showToast('Enter a mobile number in State 1 first.');
      }
    });

    dom.walletMobile.addEventListener('input', () => {
      dom.walletMobile.value = formatPakistaniMobile(dom.walletMobile.value);
      if (dom.walletMobile.closest('.form-field').classList.contains('has-error')) {
        validatePaymentDetailField('wallet-mobile');
      }
    });

    dom.walletMpin.addEventListener('input', () => {
      dom.walletMpin.value = dom.walletMpin.value.replace(/\D/g, '').slice(0, 4);
    });

    dom.copyIbanBtn.addEventListener('click', () => {
      const iban = dom.paharnamaIban.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(iban).then(
          () => showToast(`Copied RAAST IBAN: ${iban}`),
          () => showToast(`IBAN: ${iban}`)
        );
      } else {
        showToast(`IBAN: ${iban}`);
      }
    });

    dom.cardNumber.addEventListener('input', () => {
      dom.cardNumber.value = formatCardNumber(dom.cardNumber.value);
      const raw = dom.cardNumber.value.replace(/\s/g, '');
      if (raw.startsWith('4')) {
        dom.cardNetworkBadge.textContent = 'Visa Detected';
      } else if (/^5[1-5]/.test(raw)) {
        dom.cardNetworkBadge.textContent = 'Mastercard Detected';
      } else {
        dom.cardNetworkBadge.textContent = 'Visa / Mastercard';
      }
      if (dom.cardNumber.closest('.form-field').classList.contains('has-error')) {
        validatePaymentDetailField('card-number');
      }
    });

    dom.cardExpiry.addEventListener('input', () => {
      dom.cardExpiry.value = formatCardExpiry(dom.cardExpiry.value);
      if (dom.cardExpiry.closest('.form-field').classList.contains('has-error')) {
        validatePaymentDetailField('card-expiry');
      }
    });

    dom.cardCvv.addEventListener('input', () => {
      dom.cardCvv.value = dom.cardCvv.value.replace(/\D/g, '').slice(0, 4);
    });

    ['wallet-mobile', 'wallet-mpin', 'raast-bank', 'raast-ref', 'card-holder', 'card-number', 'card-expiry', 'card-cvv'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('blur', () => validatePaymentDetailField(id));
    });

    dom.acceptTermsCheckbox.addEventListener('change', () => validatePaymentDetailField('accept-terms-checkbox'));
    dom.backToState2Btn.addEventListener('click', () => goToStep(2));

    dom.paymentDetailsForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (validateState3()) {
        state.maxCompletedStep = Math.max(state.maxCompletedStep, 3);
        startPaymentVerification();
      }
    });

    // State 5 Receipt actions
    dom.printReceiptBtn.addEventListener('click', () => window.print());
    dom.downloadJsonBtn.addEventListener('click', () => downloadReceiptAsJson(state.activeReceipt));
    dom.startNewCheckoutBtn.addEventListener('click', resetCheckoutForNewDemo);

    // Saved Receipts History delegation
    dom.receiptsHistoryList.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-history-action]');
      if (!btn) return;
      const { historyAction, ref } = btn.dataset;
      const found = state.receipts.find((item) => item.referenceId === ref);
      if (!found) return;

      if (historyAction === 'view') {
        state.activeReceipt = found;
        state.maxCompletedStep = 5;
        renderReceipt(found);
        goToStep(5);
      } else if (historyAction === 'download') {
        downloadReceiptAsJson(found);
      }
    });
  }

  /* --------------------------------------------------------------------------
     Bootstrap Initialization
     -------------------------------------------------------------------------- */
  function init() {
    cacheDom();

    const savedReceipts = readJsonStorage(STORAGE_KEYS.RECEIPTS, []);
    state.receipts = Array.isArray(savedReceipts) ? savedReceipts : [];

    // Default Check-in Date to tomorrow, prevent past dates
    dom.travellerCheckin.min = getIsoDateOffset(0);
    dom.travellerCheckin.value = getIsoDateOffset(1);

    bindHeaderEvents();
    hydrateBookingFromStorage();
    renderOrderSummary();
    renderReceiptsHistory();
    bindCheckoutEvents();
    goToStep(1);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
