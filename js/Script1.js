// Custom validation & scripts for PaharNama Contact Page
document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('contactForm');
  const destinationInput = document.getElementById('destination');

  // Auto-restore saved destination from localStorage on page load
  if (destinationInput) {
    const savedDestination = localStorage.getItem('paharnama_destination');
    if (savedDestination) {
      destinationInput.value = savedDestination;
      console.log('Draft destination restored');
    }

    // Auto-save Destination as the user types
    destinationInput.addEventListener('input', (e) => {
      localStorage.setItem('paharnama_destination', e.target.value);
    });
  }

  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    // Helper: remove previous error message
    const clearError = (input) => {
      input.classList.remove('is-invalid');
      const existingError = input.parentElement.querySelector('.error-message');
      if (existingError) {
        existingError.remove();
      }
    };

    // Helper: show red error message under input
    const showError = (input, message) => {
      clearError(input);
      input.classList.add('is-invalid');
      const errorDiv = document.createElement('div');
      errorDiv.className = 'error-message text-danger small mt-1';
      errorDiv.innerText = message;
      input.parentElement.appendChild(errorDiv);
      isValid = false;
    };

    // Form inputs to validate
    const nameInput = document.getElementById('name');
    const whatsappInput = document.getElementById('whatsapp');
    const peopleInput = document.getElementById('people');
    const dateInput = document.getElementById('travelDate');
    const messageInput = document.getElementById('message');

    const fields = [
      { input: nameInput, label: 'Name' },
      { input: whatsappInput, label: 'WhatsApp' },
      { input: destinationInput, label: 'Destination' },
      { input: peopleInput, label: 'People' },
      { input: dateInput, label: 'Date' },
      { input: messageInput, label: 'Message' }
    ];

    // Clear previous errors first
    fields.forEach(({ input }) => clearError(input));

    // Validate empty fields
    fields.forEach(({ input, label }) => {
      const val = input.value.trim();
      if (!val) {
        showError(input, `${label} cannot be empty.`);
      }
    });

    // Validate WhatsApp digits (must be at least 10 digits)
    if (whatsappInput.value.trim()) {
      const digitsOnly = whatsappInput.value.replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        showError(whatsappInput, 'WhatsApp number must be at least 10 digits.');
      }
    }

    // If valid, alert, reset, and clear stored draft
    if (isValid) {
      alert('Message Sent Successfully!');
      contactForm.reset();
      localStorage.removeItem('paharnama_destination');
      fields.forEach(({ input }) => clearError(input));
    }
  });
});
