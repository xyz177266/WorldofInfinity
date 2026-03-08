// Magnetic hover effect
const magneticElements = document.querySelectorAll('.magnetic');
magneticElements.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
        const position = el.getBoundingClientRect();
        const x = e.clientX - position.left - position.width / 2;
        const y = e.clientY - position.top - position.height / 2;
        const strength = el.getAttribute('data-strength') || 20;

        gsap.to(el, { x: x / strength, y: y / strength, duration: 0.3, ease: 'power2.out' });
    });

    el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    });
});

// ===== Initialize Lenis & GSAP =====
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Preloader & Initial Animations
window.addEventListener('load', () => {
    const tl = gsap.timeline();

    // Fake loading bar
    tl.to(".p-bar", {
        width: "100%",
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: function () {
            const percent = Math.round(this.progress() * 100);
            document.querySelector(".p-percentage").textContent = `${percent}%`;
        }
    })
        .to("#preloader", {
            yPercent: -100,
            duration: 0.8,
            ease: "power4.inOut",
            onComplete: () => {
                document.body.classList.remove('loading');
                startHeroAnimations();
            }
        });

    // Dynamically update category cards to link to the new article viewer page
    const categoryCards = document.querySelectorAll('.category-card');
    const isCategoryPage = window.location.pathname.includes('category.html');

    categoryCards.forEach((card, index) => {
        const btn = card.querySelector('a.btn');
        if (btn) {
            const titleElem = card.querySelector('h3');
            const descElem = card.querySelector('p');
            const iconElem = card.querySelector('.card-icon i');
            const cat = card.getAttribute('data-category');

            if (titleElem && descElem && iconElem) {
                const title = titleElem.innerText;
                const desc = descElem.innerText;
                const iconClass = iconElem.className;

                if (isCategoryPage) {
                    // On the new category listings page, clicking Read More goes to the individual article
                    btn.href = `article.html?id=${index}&title=${encodeURIComponent(title)}&desc=${encodeURIComponent(desc)}&icon=${encodeURIComponent(iconClass)}&category=${encodeURIComponent(cat)}`;
                } else {
                    // On the homepage, clicking Read More goes to the category listings page
                    btn.href = `category.html?cat=${encodeURIComponent(cat)}`;
                }
            }
        }
    });
});

function startHeroAnimations() {
    const tl = gsap.timeline();

    tl.from(".navbar", { y: -100, opacity: 0, duration: 0.8, ease: "power3.out" })
        .from(".hero-title .word", { y: "100%", duration: 0.8, stagger: 0.1, ease: "back.out(1.7)" }, "-=0.4")
        .from(".hero-desc", { y: 30, opacity: 0, duration: 0.8 }, "-=0.4")
        .from(".hero-buttons .btn", { scale: 0.8, opacity: 0, duration: 0.5, stagger: 0.1, ease: "back.out(1.7)" }, "-=0.4")
        .from(".massive-bg-text", { scale: 0.8, opacity: 0, duration: 2, ease: "power2.out" }, "-=1.5")
        .from("#hero-visual-slider", {
            opacity: 0, x: 50, duration: 0.8,
            onComplete: () => { startHeroSlider(); }
        }, "-=0.5");
}

// ===== Hero Visual Slider (V5 integration) =====
function startHeroSlider() {
    const sliderItems = document.querySelectorAll('.slider-item');
    const indicators = document.querySelectorAll('.indicator');
    let currentIndex = 0;
    const totalItems = sliderItems.length;
    if (totalItems === 0) return;

    function goToSlide(index) {
        sliderItems[currentIndex].classList.remove('active');
        indicators[currentIndex].classList.remove('active');
        currentIndex = index;
        sliderItems[currentIndex].classList.add('active');
        indicators[currentIndex].classList.add('active');
    }

    function nextSlide() {
        let nextIndex = (currentIndex + 1) % totalItems;
        goToSlide(nextIndex);
    }

    let sliderInterval = setInterval(nextSlide, 4000);

    indicators.forEach(indicator => {
        indicator.addEventListener('click', () => {
            clearInterval(sliderInterval);
            const index = parseInt(indicator.getAttribute('data-index'));
            goToSlide(index);
            sliderInterval = setInterval(nextSlide, 4000);
        });
    });
}

// ===== Category Filtering =====
const filterBtns = document.querySelectorAll('.filter-btn');
const categoryCards = document.querySelectorAll('.category-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        categoryCards.forEach(card => {
            if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                gsap.to(card, { scale: 1, opacity: 1, duration: 0.4, display: 'block', ease: "power2.out" });
            } else {
                gsap.to(card, { scale: 0.8, opacity: 0, duration: 0.4, display: 'none', ease: "power2.out" });
            }
        });

        // Refresh ScrollTrigger after filtering completes to fix layout jumping
        setTimeout(() => ScrollTrigger.refresh(), 500);
    });
});

// ===== ScrollTrigger Animations =====
// Navbar
ScrollTrigger.create({
    start: 'top -80',
    end: 99999,
    toggleClass: { className: 'scrolled', targets: '.navbar' }
});

// General Reveals (Using fromTo with clearProps to avoid inline style trapping)
gsap.utils.toArray('.gs_reveal').forEach(elem => {
    gsap.fromTo(elem,
        { y: 50, opacity: 0 },
        {
            scrollTrigger: { trigger: elem, start: "top 85%" },
            y: 0, opacity: 1, duration: 1, ease: "power2.out", clearProps: "transform"
        }
    );
});

// Category Cards Reveal
gsap.fromTo(".gs_reveal_card",
    { y: 80, opacity: 0 },
    {
        scrollTrigger: { trigger: ".categories-grid", start: "top 80%" },
        y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "back.out(1.5)", clearProps: "transform"
    }
);

// Parallax Featured
gsap.to(".parallax-visual", {
    scrollTrigger: { trigger: ".featured-section", start: "top bottom", end: "bottom top", scrub: 1 },
    y: 100
});

// Truth Section Reveal (Simple reveal instead of pinning/sliding)
gsap.fromTo(".truth-content",
    { y: 50, opacity: 0 },
    {
        scrollTrigger: { trigger: ".truth-section", start: "top 80%" },
        y: 0, opacity: 1, duration: 1, ease: "power2.out", clearProps: "transform"
    }
);

// Mobile Menu toggling
document.querySelector('.mobile-menu-btn').addEventListener('click', () => {
    document.querySelector('.nav-links').classList.toggle('active');
});

// Initialize Particle Background
const canvas = document.getElementById('particles-bg');
const ctx = canvas.getContext('2d');
let particlesArray;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x; this.y = y; this.directionX = directionX; this.directionY = directionY;
        this.size = size; this.color = color;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
    update() {
        if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
        if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
    }
}

function initParticles() {
    particlesArray = [];
    let numberOfParticles = (canvas.height * canvas.width) / 9000;
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * 0.4) - 0.2;
        let directionY = (Math.random() * 0.4) - 0.2;
        // Deep Gold/Starlight color palette
        let color = Math.random() > 0.5 ? 'rgba(255, 215, 0, 0.4)' : 'rgba(240, 248, 255, 0.2)';
        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

function animateParticles() {
    requestAnimationFrame(animateParticles);
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    connectParticles();
}

function connectParticles() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
            if (distance < (canvas.width / 10) * (canvas.height / 10)) {
                opacityValue = 1 - (distance / 20000);
                // Connecting lines color
                ctx.strokeStyle = `rgba(255, 215, 0, ${opacityValue * 0.15})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }
    }
}

window.addEventListener('resize', () => { canvas.width = innerWidth; canvas.height = innerHeight; initParticles(); });
initParticles();
animateParticles();

// Truth Section Navigation
const truthCardsContainer = document.getElementById('truthCardsContainer');
const truthPrevBtn = document.querySelector('.truth-nav-btn.prev-btn');
const truthNextBtn = document.querySelector('.truth-nav-btn.next-btn');

if (truthCardsContainer && truthPrevBtn && truthNextBtn) {
    truthNextBtn.addEventListener('click', () => {
        const firstCard = truthCardsContainer.querySelector('.glass');
        if (firstCard) {
            // Get card width + gap (2rem = 32px)
            const scrollAmount = firstCard.offsetWidth + 32;
            truthCardsContainer.scrollTo({
                left: truthCardsContainer.scrollLeft + scrollAmount,
                behavior: 'smooth'
            });
        }
    });

    truthPrevBtn.addEventListener('click', () => {
        const firstCard = truthCardsContainer.querySelector('.glass');
        if (firstCard) {
            const scrollAmount = firstCard.offsetWidth + 32;
            truthCardsContainer.scrollTo({
                left: truthCardsContainer.scrollLeft - scrollAmount,
                behavior: 'smooth'
            });
        }
    });
}

// ===== Language Translation =====
function changeLanguage(langCode) {
    const googleSelect = document.querySelector('.goog-te-combo');
    if (googleSelect) {
        googleSelect.value = langCode;
        googleSelect.dispatchEvent(new Event('change'));

        // Handle RTL and Font for Urdu
        if (langCode === 'ur') {
            document.documentElement.classList.add('ur-locale');
        } else {
            document.documentElement.classList.remove('ur-locale');
        }
    } else {
        // Fallback in case Google Translate is still loading
        setTimeout(() => changeLanguage(langCode), 500);
    }
}

// ===== Search Functionality & Suggestions =====
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchSuggestions = document.getElementById('searchSuggestions');

const searchKeywords = [
    "Science & Cosmos", "Our Planet", "Human History",
    "Future Tech", "Biology & Life", "Mathematics",
    "Philosophy", "Space Probes", "Artificial Intelligence",
    "Quantum Physics", "Universe", "Earth", "Stars", "Black Holes"
];

function performSearch(queryText = null) {
    if (!searchInput) return;
    const query = (queryText !== null ? queryText : searchInput.value).toLowerCase().trim();
    if (queryText !== null) searchInput.value = queryText;

    // Hide suggestions
    if (searchSuggestions) searchSuggestions.classList.remove('active');

    const isCategoryPage = window.location.pathname.includes('category.html');

    // If not empty, scroll to categories
    if (query !== '' && !isCategoryPage) {
        const categoriesSection = document.getElementById('categories');
        if (categoriesSection) {
            categoriesSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    const cards = document.querySelectorAll('.category-card');
    cards.forEach(card => {
        const title = card.querySelector('h3')?.innerText.toLowerCase() || '';
        const desc = card.querySelector('p')?.innerText.toLowerCase() || '';

        if (title.includes(query) || desc.includes(query)) {
            gsap.to(card, { scale: 1, opacity: 1, duration: 0.4, display: 'block', ease: "power2.out" });
        } else {
            gsap.to(card, { scale: 0.8, opacity: 0, duration: 0.4, display: 'none', ease: "power2.out" });
        }
    });
    setTimeout(() => ScrollTrigger.refresh(), 500);
}

function showSuggestions() {
    if (!searchInput || !searchSuggestions) return;
    const query = searchInput.value.toLowerCase().trim();
    searchSuggestions.innerHTML = '';

    if (query.length === 0) {
        searchSuggestions.classList.remove('active');
        return;
    }

    const filtered = searchKeywords.filter(k => k.toLowerCase().includes(query));
    if (filtered.length > 0) {
        filtered.forEach(keyword => {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.innerHTML = `<i class="fas fa-search"></i> ${keyword}`;
            div.addEventListener('click', () => {
                performSearch(keyword);
            });
            searchSuggestions.appendChild(div);
        });
        searchSuggestions.classList.add('active');
    } else {
        searchSuggestions.classList.remove('active');
    }
}

if (searchBtn) {
    searchBtn.addEventListener('click', () => performSearch());
}
if (searchInput) {
    searchInput.addEventListener('input', showSuggestions);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

// Close suggestions when clicking outside
document.addEventListener('click', (e) => {
    if (searchSuggestions && !e.target.closest('.nav-search-container')) {
        searchSuggestions.classList.remove('active');
    }
});
