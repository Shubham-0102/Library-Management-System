// ===== HOME PAGE FUNCTIONALITY =====
// Handles the home page interactions and statistics

class HomePage {
    constructor() {
        this.init();
    }

    init() {
        this.loadStatistics();
        this.setupEventListeners();
        this.startStatsAnimation();
    }

    setupEventListeners() {
        // Refresh stats when page becomes visible
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.loadStatistics();
            }
        });

        // Add click animations to action cards
        document.querySelectorAll('.action-card').forEach(card => {
            card.addEventListener('click', (e) => {
                // Add ripple effect
                this.createRippleEffect(e, card);
            });
        });

        // Add hover effects to stat cards
        document.querySelectorAll('.stat-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.animateStatCard(card, true);
            });
            
            card.addEventListener('mouseleave', () => {
                this.animateStatCard(card, false);
            });
        });
    }

    loadStatistics() {
        const stats = storageManager.getLibraryStats();
        
        // Update stat elements
        this.updateStatElement('total-books', stats.totalBooks);
        this.updateStatElement('issued-books', stats.issuedBooks);
        this.updateStatElement('total-members', stats.totalMembers);
        this.updateStatElement('available-books', stats.availableBooks);
    }

    updateStatElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            // Animate the number change
            this.animateNumber(element, parseInt(element.textContent) || 0, value);
        }
    }

    animateNumber(element, startValue, endValue) {
        const duration = 1000; // 1 second
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(startValue + (endValue - startValue) * easeOutCubic);
            
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    startStatsAnimation() {
        // Animate stats on page load
        setTimeout(() => {
            const statCards = document.querySelectorAll('.stat-card');
            statCards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.transform = 'translateY(0)';
                    card.style.opacity = '1';
                }, index * 200);
            });
        }, 500);
    }

    animateStatCard(card, isHovering) {
        const icon = card.querySelector('.stat-icon');
        const content = card.querySelector('.stat-content');
        
        if (isHovering) {
            icon.style.transform = 'scale(1.1) rotate(5deg)';
            content.style.transform = 'translateX(5px)';
        } else {
            icon.style.transform = 'scale(1) rotate(0deg)';
            content.style.transform = 'translateX(0)';
        }
    }

    createRippleEffect(event, element) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;
        
        // Add ripple animation if not exists
        if (!document.querySelector('#ripple-styles')) {
            const styles = document.createElement('style');
            styles.id = 'ripple-styles';
            styles.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(styles);
        }
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    // Quick actions functionality
    setupQuickActions() {
        const quickActionButtons = document.querySelectorAll('.action-card');
        
        quickActionButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Add loading state
                const originalContent = button.innerHTML;
                button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
                button.style.pointerEvents = 'none';
                
                // Simulate navigation delay
                setTimeout(() => {
                    const href = button.getAttribute('href');
                    if (href) {
                        window.location.href = href;
                    }
                }, 500);
            });
        });
    }

    // Floating cards animation enhancement
    enhanceFloatingCards() {
        const floatingCards = document.querySelectorAll('.floating-card');
        
        floatingCards.forEach((card, index) => {
            // Add random movement
            const randomDelay = Math.random() * 2;
            const randomDuration = 4 + Math.random() * 4;
            
            card.style.animationDelay = `${randomDelay}s`;
            card.style.animationDuration = `${randomDuration}s`;
            
            // Add hover effects
            card.addEventListener('mouseenter', () => {
                card.style.animationPlayState = 'paused';
                card.style.transform = 'translateY(-10px) scale(1.1)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.animationPlayState = 'running';
                card.style.transform = '';
            });
        });
    }

    // Hero section enhancements
    enhanceHeroSection() {
        const heroSection = document.querySelector('.hero-section');
        const heroTitle = document.querySelector('.hero-title');
        
        if (heroTitle) {
            // Add typewriter effect to title
            this.typewriterEffect(heroTitle, heroTitle.textContent, 100);
        }
        
        // Parallax effect for hero background
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;
            
            if (heroSection) {
                heroSection.style.transform = `translateY(${parallax}px)`;
            }
        });
    }

    typewriterEffect(element, text, speed) {
        element.textContent = '';
        let i = 0;
        
        const typeWriter = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, speed);
            }
        };
        
        setTimeout(typeWriter, 1000); // Start after 1 second
    }

    // Add welcome message based on time of day
    addTimeBasedGreeting() {
        const hour = new Date().getHours();
        let greeting = 'Welcome';
        
        if (hour < 12) {
            greeting = 'Good Morning';
        } else if (hour < 17) {
            greeting = 'Good Afternoon';
        } else {
            greeting = 'Good Evening';
        }
        
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle) {
            const currentText = heroTitle.textContent;
            heroTitle.textContent = `${greeting} to LibraryPro`;
        }
    }

    // Add recent activity feed
    addRecentActivity() {
        const transactions = storageManager.getTransactions();
        const recentTransactions = transactions
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
        
        if (recentTransactions.length > 0) {
            const activitySection = document.createElement('section');
            activitySection.className = 'recent-activity';
            activitySection.innerHTML = `
                <div class="container">
                    <h2 class="section-title">Recent Activity</h2>
                    <div class="activity-list">
                        ${recentTransactions.map(transaction => {
                            const book = storageManager.getBookById(transaction.bookId);
                            const member = storageManager.getMemberById(transaction.memberId);
                            return `
                                <div class="activity-item">
                                    <div class="activity-icon">
                                        <i class="fas fa-${transaction.status === 'issued' ? 'hand-holding' : 'undo'}"></i>
                                    </div>
                                    <div class="activity-content">
                                        <p><strong>${member?.name || 'Unknown Member'}</strong> ${transaction.status === 'issued' ? 'borrowed' : 'returned'} <strong>${book?.title || 'Unknown Book'}</strong></p>
                                        <span class="activity-time">${libraryApp.formatDateTime(transaction.createdAt)}</span>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
            
            // Insert before footer
            const footer = document.querySelector('.footer');
            if (footer) {
                footer.parentNode.insertBefore(activitySection, footer);
            }
        }
    }

    // Add keyboard shortcuts
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt + B: Go to Books page
            if (e.altKey && e.key === 'b') {
                e.preventDefault();
                window.location.href = 'books.html';
            }
            
            // Alt + M: Go to Members page
            if (e.altKey && e.key === 'm') {
                e.preventDefault();
                window.location.href = 'members.html';
            }
            
            // Alt + I: Go to Issue page
            if (e.altKey && e.key === 'i') {
                e.preventDefault();
                window.location.href = 'issue.html';
            }
            
            // Alt + R: Go to Reports page
            if (e.altKey && e.key === 'r') {
                e.preventDefault();
                window.location.href = 'reports.html';
            }
        });
    }

    // Add notification for overdue books
    checkOverdueBooks() {
        const overdueTransactions = storageManager.getOverdueTransactions();
        
        if (overdueTransactions.length > 0) {
            libraryApp.showNotification(
                `You have ${overdueTransactions.length} overdue book${overdueTransactions.length > 1 ? 's' : ''} that need attention.`,
                'warning',
                5000
            );
        }
    }

    // Initialize all enhancements
    initializeEnhancements() {
        this.setupQuickActions();
        this.enhanceFloatingCards();
        this.enhanceHeroSection();
        this.addTimeBasedGreeting();
        this.addRecentActivity();
        this.setupKeyboardShortcuts();
        this.checkOverdueBooks();
    }
}

// ===== INITIALIZE HOME PAGE =====
document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('home-page') || window.location.pathname.includes('index.html')) {
        window.homePage = new HomePage();
        window.homePage.initializeEnhancements();
    }
});
