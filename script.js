/* ============================================================================
   JAVASCRIPT - Interactive Functionality & DOM Manipulation
   ============================================================================
   This file demonstrates:
   - DOM API manipulation
   - Event handling (mouse, keyboard, scroll)
   - Data attributes access
   - Dynamic class management
   - LocalStorage usage
   - Debouncing for performance
*/

// ============================================================================
// 1. UTILITY FUNCTIONS
// ============================================================================

/**
 * Debounce function - prevents excessive function calls during rapid events
 * @param {Function} func - The function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} - Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function - limits function execution frequency
 * @param {Function} func - The function to throttle
 * @param {number} limit - Limit time in milliseconds
 * @returns {Function} - Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ============================================================================
// 2. CARD INTERACTION MODULE
// ============================================================================

class CardInteraction {
    constructor() {
        this.cards = document.querySelectorAll('.card');
        this.initCardListeners();
        this.initKeyboardNavigation();
        this.storeCardState();
    }

    /**
     * Initialize mouse and touch event listeners on cards
     */
    initCardListeners() {
        this.cards.forEach((card) => {
            // Mouse enter event
            card.addEventListener('mouseenter', (e) => {
                this.handleCardHover(e);
            });

            // Mouse leave event
            card.addEventListener('mouseleave', (e) => {
                this.handleCardLeave(e);
            });

            // Click event
            card.addEventListener('click', (e) => {
                this.handleCardClick(e);
            });

            // Touch events for mobile
            card.addEventListener('touchstart', (e) => {
                this.handleCardHover(e);
            });

            card.addEventListener('touchend', (e) => {
                this.handleCardLeave(e);
            });
        });
    }

    /**
     * Handle card hover state
     */
    handleCardHover(event) {
        const card = event.currentTarget;
        const cardId = card.dataset.cardId;

        // Log interaction (could send to analytics)
        console.log(`Card ${cardId} hovered`);

        // Add visual feedback
        card.style.zIndex = 10;
    }

    /**
     * Handle card leave state
     */
    handleCardLeave(event) {
        const card = event.currentTarget;
        card.style.zIndex = 'auto';
    }

    /**
     * Handle card click event
     */
    handleCardClick(event) {
        const card = event.currentTarget;
        const cardData = {
            id: card.dataset.cardId,
            category: card.dataset.category,
            timestamp: new Date().toISOString()
        };

        // Store last clicked card
        this.saveCardPreference(cardData);
        
        // Add feedback
        this.createClickFeedback(event);
    }

    /**
     * Initialize keyboard navigation (Tab, Enter, Arrow keys)
     */
    initKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && document.activeElement.classList.contains('card')) {
                this.handleCardClick({ currentTarget: document.activeElement });
            }
        });
    }

    /**
     * Store card interaction preference
     */
    saveCardPreference(cardData) {
        try {
            // Get existing preferences
            let preferences = JSON.parse(localStorage.getItem('cardPreferences')) || [];
            
            // Add new interaction
            preferences.push(cardData);
            
            // Keep only last 10 interactions
            if (preferences.length > 10) {
                preferences = preferences.slice(-10);
            }
            
            // Save to localStorage
            localStorage.setItem('cardPreferences', JSON.stringify(preferences));
        } catch (error) {
            console.warn('localStorage not available:', error);
        }
    }

    /**
     * Retrieve stored preferences
     */
    getCardPreferences() {
        try {
            return JSON.parse(localStorage.getItem('cardPreferences')) || [];
        } catch (error) {
            console.warn('Could not retrieve preferences:', error);
            return [];
        }
    }

    /**
     * Create visual feedback on card click
     */
    createClickFeedback(event) {
        const card = event.currentTarget;
        const rect = card.getBoundingClientRect();
        
        // Create ripple effect
        const ripple = document.createElement('div');
        ripple.style.position = 'fixed';
        ripple.style.left = event.clientX + 'px';
        ripple.style.top = event.clientY + 'px';
        ripple.style.width = '20px';
        ripple.style.height = '20px';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'radial-gradient(circle, rgba(236, 72, 153, 0.8), rgba(236, 72, 153, 0))';
        ripple.style.pointerEvents = 'none';
        ripple.style.transform = 'translate(-50%, -50%)';
        ripple.style.zIndex = 9999;
        
        document.body.appendChild(ripple);
        
        // Animate ripple
        let size = 20;
        const expandRipple = setInterval(() => {
            size += 5;
            ripple.style.width = size + 'px';
            ripple.style.height = size + 'px';
            ripple.style.opacity = 1 - (size / 100);
            
            if (size > 100) {
                clearInterval(expandRipple);
                ripple.remove();
            }
        }, 10);
    }

    /**
     * Store initial card state for reference
     */
    storeCardState() {
        const cardStates = Array.from(this.cards).map(card => ({
            id: card.dataset.cardId,
            category: card.dataset.category,
            rotation: card.dataset.rotation
        }));

        console.log('Card states:', cardStates);
    }
}

// ============================================================================
// 3. SCROLL ANIMATION MODULE
// ============================================================================

class ScrollAnimations {
    constructor() {
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };
        this.initIntersectionObserver();
    }

    /**
     * Initialize Intersection Observer for scroll animations
     */
    initIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add animation class when element comes into view
                    entry.target.style.animation = 'none';
                    setTimeout(() => {
                        entry.target.style.animation = '';
                    }, 10);
                    
                    // Only observe once if desired
                    // observer.unobserve(entry.target);
                }
            });
        }, this.observerOptions);

        // Observe all cards
        document.querySelectorAll('.card').forEach(card => {
            observer.observe(card);
        });

        // Observe about cards
        document.querySelectorAll('.about-card').forEach(card => {
            observer.observe(card);
        });
    }
}

// ============================================================================
// 4. FORM HANDLING MODULE
// ============================================================================

class FormHandler {
    constructor() {
        this.form = document.querySelector('.contact-form');
        if (this.form) {
            this.initFormListeners();
        }
    }

    /**
     * Initialize form event listeners
     */
    initFormListeners() {
        this.form.addEventListener('submit', (e) => {
            this.handleFormSubmit(e);
        });

        // Form validation on input
        const inputs = this.form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
        });
    }

    /**
     * Handle form submission
     */
    handleFormSubmit(event) {
        event.preventDefault();

        // Get form data
        const formData = new FormData(this.form);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message'),
            timestamp: new Date().toISOString()
        };

        // Validate data
        if (this.validateForm(data)) {
            this.submitForm(data);
        } else {
            this.showError('Please fill out all fields correctly');
        }
    }

    /**
     * Validate entire form
     */
    validateForm(data) {
        // Check required fields
        if (!data.name.trim() || !data.email.trim() || !data.message.trim()) {
            return false;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            return false;
        }

        return true;
    }

    /**
     * Validate individual field
     */
    validateField(field) {
        const value = field.value.trim();
        
        if (field.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            field.style.borderColor = emailRegex.test(value) ? '#10b981' : '#ec4899';
        } else if (field.value.length > 0) {
            field.style.borderColor = '#10b981';
        }
    }

    /**
     * Submit form (mock submission)
     */
    submitForm(data) {
        console.log('Form submitted:', data);

        // Show success message
        this.showSuccess('Message sent successfully! (This is a demo)');

        // Clear form
        this.form.reset();

        // Reset field styles
        const inputs = this.form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.style.borderColor = '';
        });

        // In a real application, you would send data to a server
        // Example:
        // fetch('/api/contact', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(data)
        // }).then(response => response.json())
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    /**
     * Show error message
     */
    showError(message) {
        this.showNotification(message, 'error');
    }

    /**
     * Display notification
     */
    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 16px 24px;
            background: ${type === 'success' ? '#10b981' : '#ec4899'};
            color: white;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            box-shadow: 0 10px 15px rgba(0, 0, 0, 0.2);
        `;

        document.body.appendChild(notification);

        // Auto remove
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// ============================================================================
// 5. UTILITY & INITIALIZATION
// ============================================================================

class PageUtilities {
    constructor() {
        this.updateYear();
        this.initSmoothScroll();
        this.initParallaxEffect();
    }

    /**
     * Update footer year
     */
    updateYear() {
        const yearElement = document.querySelector('.year');
        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }
    }

    /**
     * Initialize smooth scroll behavior (already in CSS, but can enhance)
     */
    initSmoothScroll() {
        // CSS scroll-behavior handles most of it
        // This can be enhanced with custom behavior if needed
    }

    /**
     * Initialize parallax effect on scroll
     */
    initParallaxEffect() {
        const parallaxElements = document.querySelectorAll('.gradient-blob');
        
        const handleScroll = throttle(() => {
            const scrollY = window.scrollY;
            parallaxElements.forEach((element, index) => {
                // Different parallax speeds for each blob
                const speed = 0.5 + (index * 0.1);
                element.style.transform = `translateY(${scrollY * speed}px)`;
            });
        }, 16); // ~60fps

        window.addEventListener('scroll', handleScroll);
    }
}

// ============================================================================
// 6. RESPONSIVE MENU (for future mobile menu)
// ============================================================================

class ResponsiveMenu {
    constructor() {
        this.initMenuToggle();
    }

    /**
     * Initialize mobile menu toggle (for future implementation)
     */
    initMenuToggle() {
        // This would handle mobile menu open/close
        // Implementation depends on HTML structure
    }
}

// ============================================================================
// 7. MAIN INITIALIZATION
// ============================================================================

/**
 * Initialize all modules when DOM is ready
 */
function initializeApp() {
    // Create instances of all modules
    const cardInteraction = new CardInteraction();
    const scrollAnimations = new ScrollAnimations();
    const formHandler = new FormHandler();
    const pageUtilities = new PageUtilities();
    const responsiveMenu = new ResponsiveMenu();

    console.log('✨ Application initialized successfully!');
    console.log('Modules loaded:', {
        cardInteraction,
        scrollAnimations,
        formHandler,
        pageUtilities,
        responsiveMenu
    });
}

// Wait for DOM to be fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// ============================================================================
// 8. ERROR HANDLING & LOGGING
// ============================================================================

/**
 * Global error handler
 */
window.addEventListener('error', (event) => {
    console.error('Global error caught:', event.error);
});

/**
 * Handle unhandled promise rejections
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});

// ============================================================================
// 9. PERFORMANCE MONITORING (Optional)
// ============================================================================

/**
 * Log performance metrics
 */
function logPerformanceMetrics() {
    if (window.performance && window.performance.timing) {
        const timing = window.performance.timing;
        const metrics = {
            'DNS Lookup': timing.domainLookupEnd - timing.domainLookupStart,
            'TCP Connection': timing.connectEnd - timing.connectStart,
            'Request Time': timing.responseStart - timing.requestStart,
            'Response Time': timing.responseEnd - timing.responseStart,
            'DOM Interactive': timing.domInteractive - timing.navigationStart,
            'DOM Complete': timing.domComplete - timing.navigationStart,
            'Page Load': timing.loadEventEnd - timing.navigationStart
        };
        
        console.table(metrics);
    }
}

// Uncomment to log performance on page load
// window.addEventListener('load', logPerformanceMetrics);