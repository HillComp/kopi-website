/* =========================================================
   1. DATA MENU
   ========================================================= */
const menuItems = [
    {
        name: "Espresso",
        description: "Bold and intense, pure coffee essence.",
        price: "25.000",
        category: "hot",
        img: "image/espresso.webp"
    },
    {
        name: "Pour Over",
        description: "Smooth and aromatic, brewed to perfection.",
        price: "35.000",
        category: "hot",
        img: "image/pour-over.webp"
    },
    {
        name: "Cold Brew",
        description: "Slow-steeped for 12 hours, refreshingly smooth.",
        price: "40.000",
        category: "cold",
        img: "image/cold-brew.webp"
    },
    {
        name: "Americano",
        description: "Bold espresso, diluted with hot water, smooth.",
        price: "30.000",
        category: "hot",
        img: "image/americano.webp"
    },
    {
        name: "Cappuccino",
        description: "Equal parts espresso, steamed milk, thick milk foam.",
        price: "35.000",
        category: "hot",
        img: "image/cappuccino.webp"
    },
    {
        name: "Affogato",
        description: "Single scoop of cold vanilla ice cream, hot espresso.",
        price: "30.000",
        category: "cold",
        img: "image/affogato.webp"
    }
];

/* =========================================================
   2. MENU RENDER + FILTER + SEARCH
   ========================================================= */
const menuGrid = document.querySelector('.menu-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchBar = document.querySelector('.search-bar');

let activeFilter = 'all';

/* =========================================================
   SETUP SCROLL REVEAL OBSERVER (Harus dideklarasi sebelum render)
   ========================================================= */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            revealObserver.unobserve(entry.target); 
        }
    });
}, { 
    threshold: 0.15, 
    rootMargin: "0px 0px -50px 0px" 
});

// Daftarin elemen HTML statis
setTimeout(() => {
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}, 0);

function renderMenu() {
    const keyword = searchBar.value.toLowerCase().trim();

    // Filter by kategori dulu
    let filtered = activeFilter === 'all'
        ? menuItems
        : menuItems.filter(item => item.category === activeFilter);

    // Lanjut filter by keyword
    filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(keyword)
    );

    menuGrid.innerHTML = '';

    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-card reveal';
        card.innerHTML = `
            <img src="${item.img}" alt="${item.name}">
            <div class="card-body">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <span>Rp ${item.price}</span>
            </div>
        `;
        menuGrid.appendChild(card);
        revealObserver.observe(card); // Daftarin ke observer animasi
    });
}

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        activeFilter = button.dataset.category;
        renderMenu();
    });
});

searchBar.addEventListener('input', renderMenu);

renderMenu();

/* =========================================================
   3. SLIDER
   ========================================================= */
/* =========================================================
   SLIDER — INFINITE LOOP
   ========================================================= */
const sliderTrack = document.querySelector('.slider-track');
const dots = document.querySelectorAll('.dot');
const hero = document.querySelector('.hero');

let slideCount = 0;      // jumlah slide ASLI (3)
let currentIndex = 1;    // posisi di track ber-clone (0 = clone-last, 1..3 = asli, 4 = clone-first)
let autoPlay;

// ---- Setup clone ----
(function setupClones() {
    const originalSlides = sliderTrack.querySelectorAll('.slide');
    if (originalSlides.length === 0) return;

    slideCount = originalSlides.length;

    const firstClone = originalSlides[0].cloneNode(true);
    const lastClone = originalSlides[originalSlides.length - 1].cloneNode(true);

    sliderTrack.appendChild(firstClone);
    sliderTrack.insertBefore(lastClone, originalSlides[0]);

    // Posisi awal = slide pertama asli
    sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
})();

const allSlides = sliderTrack.querySelectorAll('.slide');

// ---- Helper ----
function getSlideWidth() {
    return allSlides[0]?.offsetWidth || 0;
}

function updateDots() {
    // Konversi currentIndex (yang ada clone-nya) ke index dot (0..2)
    const logicalIndex = ((currentIndex - 1) % slideCount + slideCount) % slideCount;
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === logicalIndex);
    });
}

function goToIndex(n, animate = true) {
    currentIndex = n;

    if (!animate) {
        sliderTrack.classList.add('no-transition');
    }

    sliderTrack.style.transform = `translateX(-${currentIndex * getSlideWidth()}px)`;

    if (!animate) {
        // Force reflow biar perubahan transform-nya ke-apply sebelum transition dihidupin lagi
        void sliderTrack.offsetHeight;
        sliderTrack.classList.remove('no-transition');
    }

    updateDots();
}

function nextSlide() {
    goToIndex(currentIndex + 1);
}

function prevSlide() {
    goToIndex(currentIndex - 1);
}

function resetAutoplay() {
    clearInterval(autoPlay);
    autoPlay = setInterval(nextSlide, 4000);
}

// ---- Autoplay ----
if (allSlides.length > 0) {
    autoPlay = setInterval(nextSlide, 4000);
}

// ---- Infinite loop: snap pas udah nyampe clone ----
sliderTrack.addEventListener('transitionend', () => {
    // Habis prev dari slide 1 → di clone-last → snap ke slide terakhir asli
    if (currentIndex === 0) {
        goToIndex(slideCount, false);
    }
    // Habis next dari slide terakhir → di clone-first → snap ke slide pertama asli
    else if (currentIndex === slideCount + 1) {
        goToIndex(1, false);
    }
});

// ---- Dot clicks (compatible sama onclick="goToSlide(n)" di HTML) ----
window.goToSlide = function (n) {
    goToIndex(n + 1);
    resetAutoplay();
};

/* =========================================================
   GESTURE — TOUCH + MOUSE (LIVE DRAG + INFINITE)
   ========================================================= */
if (hero && allSlides.length > 0) {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;

    function onDragStart(x) {
        isDragging = true;
        startX = x;
        currentX = x;
        sliderTrack.classList.add('dragging');
        clearInterval(autoPlay);
    }

    function onDragMove(x) {
        if (!isDragging) return;
        currentX = x;
        const diff = currentX - startX;
        const baseOffset = -currentIndex * getSlideWidth();
        sliderTrack.style.transform = `translateX(${baseOffset + diff}px)`;
    }

    function onDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        sliderTrack.classList.remove('dragging');

        const diff = currentX - startX;

        if (diff < -80) {
            nextSlide();
        } else if (diff > 80) {
            prevSlide();
        } else {
            // Balik ke posisi semula
            sliderTrack.style.transform = `translateX(-${currentIndex * getSlideWidth()}px)`;
        }

        resetAutoplay();
    }

    // ---- Mouse ----
    hero.addEventListener('mousedown', e => onDragStart(e.clientX));
    window.addEventListener('mousemove', e => onDragMove(e.clientX));
    window.addEventListener('mouseup', onDragEnd);

    // ---- Touch ----
    hero.addEventListener('touchstart', e => onDragStart(e.touches[0].clientX));
    hero.addEventListener('touchmove', e => onDragMove(e.touches[0].clientX));
    hero.addEventListener('touchend', onDragEnd);
}

// ---- Handle resize (recalculate posisi karena pakai px) ----
window.addEventListener('resize', () => {
    if (!allSlides.length) return;
    sliderTrack.classList.add('no-transition');
    sliderTrack.style.transform = `translateX(-${currentIndex * getSlideWidth()}px)`;
    void sliderTrack.offsetHeight;
    sliderTrack.classList.remove('no-transition');
});

/* =========================================================
   4. STICKY NAVBAR & SCROLL REVEAL
   ========================================================= */

// Sticky Navbar Effect
const navbar = document.querySelector('nav');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Scroll Reveal Animation (Sudah dipindah ke atas)

/* =========================================================
   SCROLLSPY (Active Nav Link)
   ========================================================= */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('nav a[href^="#"]');

const scrollSpyOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px', // Deteksi pas section ada di tengah layar
    threshold: 0
};

const scrollSpyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${id}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}, scrollSpyOptions);

sections.forEach(section => scrollSpyObserver.observe(section));