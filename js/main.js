// PaharNama Tour Company Script
document.addEventListener('DOMContentLoaded', () => {
    // 1. Current year in footer
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // 2. Booking & Inquiry notification mockup
    const bookingForms = document.querySelectorAll('.booking-form');
    bookingForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = form.querySelector('input[type="email"]');
            const userEmail = emailInput ? emailInput.value : 'your email';
            alert(`Thank you for reaching out! A travel specialist will contact ${userEmail} shortly.`);
            form.reset();
        });
    });

    // 3. Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId !== '#') {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // 4. Stats Counter Animation on Scroll
    const statCounters = document.querySelectorAll('.stat-box-number[data-target]');
    if (statCounters.length > 0) {
        const animateCount = (counter) => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const suffix = counter.getAttribute('data-suffix') || '';
            const duration = 1800; // 1.8 seconds animation
            const startVal = 0;
            const startTime = performance.now();

            const update = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease-out curve
                const easeOutQuad = 1 - (1 - progress) * (1 - progress);
                const currentVal = Math.floor(easeOutQuad * (target - startVal) + startVal);

                counter.textContent = currentVal + suffix;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target + suffix;
                }
            };

            requestAnimationFrame(update);
        };

        const observerOptions = {
            threshold: 0.3
        };

        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    observer.unobserve(entry.target); // Run animation once
                }
            });
        }, observerOptions);

        statCounters.forEach(counter => {
            counterObserver.observe(counter);
        });
    }
});
