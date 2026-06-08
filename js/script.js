// Preloader
window.addEventListener('load', () => {
    const loader = document.querySelector('.loader-wrapper');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 500);
        }, 1000);
    }
});

// Navbar Scroll Effect
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const navLinksItems = document.querySelectorAll('.nav-links a');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        if (navLinks.classList.contains('active')) {
            hamburger.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        } else {
            hamburger.innerHTML = '<i class="fa-solid fa-bars"></i>';
        }
    });
}

navLinksItems.forEach(item => {
    item.addEventListener('click', () => {
        navLinks.classList.remove('active');
        hamburger.innerHTML = '<i class="fa-solid fa-bars"></i>';
    });
});

// Scroll Reveal Animation
const revealElements = document.querySelectorAll('.reveal');

function checkReveal() {
    const windowHeight = window.innerHeight;
    const revealPoint = 150;

    revealElements.forEach(el => {
        const revealTop = el.getBoundingClientRect().top;
        if (revealTop < windowHeight - revealPoint) {
            el.classList.add('active');
        }
    });
}

window.addEventListener('scroll', checkReveal);
checkReveal(); // Check on load

// Counter Animation
const counters = document.querySelectorAll('.counter');
let counted = false;

function startCounters() {
    const statsSection = document.querySelector('.stats-section');
    if (!statsSection) return;

    const sectionTop = statsSection.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (sectionTop < windowHeight && !counted) {
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const duration = 2000; // ms
            const increment = target / (duration / 16); // 60fps
            
            let current = 0;
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    counter.innerText = Math.ceil(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.innerText = target % 1 !== 0 ? target.toFixed(1) : target;
                }
            };
            updateCounter();
        });
        counted = true;
    }
}

window.addEventListener('scroll', startCounters);

// Carousel Logic
const track = document.querySelector('.carousel-track');
const slides = document.querySelectorAll('.carousel-slide');
const nextBtn = document.querySelector('.next-btn');
const prevBtn = document.querySelector('.prev-btn');

if (track && slides.length > 0) {
    let currentIndex = 0;
    
    function getSlideWidth() {
        return slides[0].getBoundingClientRect().width + 20; // 20px gap
    }

    function updateCarousel() {
        const slideWidth = getSlideWidth();
        track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
    }

    nextBtn.addEventListener('click', () => {
        // Find visible slides depending on screen width
        let slidesVisible = 3;
        if(window.innerWidth <= 992) slidesVisible = 2;
        if(window.innerWidth <= 768) slidesVisible = 1;
        
        if (currentIndex < slides.length - slidesVisible) {
            currentIndex++;
        } else {
            currentIndex = 0; // Loop back
        }
        updateCarousel();
    });

    prevBtn.addEventListener('click', () => {
        let slidesVisible = 3;
        if(window.innerWidth <= 992) slidesVisible = 2;
        if(window.innerWidth <= 768) slidesVisible = 1;
        
        if (currentIndex > 0) {
            currentIndex--;
        } else {
            currentIndex = slides.length - slidesVisible; // Loop to end
        }
        updateCarousel();
    });

    // Auto slide
    let autoSlideInterval = setInterval(() => {
        nextBtn.click();
    }, 4000);

    // Pause on hover
    const carouselContainer = document.querySelector('.carousel-container');
    carouselContainer.addEventListener('mouseenter', () => {
        clearInterval(autoSlideInterval);
    });
    
    carouselContainer.addEventListener('mouseleave', () => {
        autoSlideInterval = setInterval(() => {
            nextBtn.click();
        }, 4000);
    });

    window.addEventListener('resize', updateCarousel);
}
// Cart Functionality
const cart = [];
const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
const floatingCart = document.getElementById('floatingCart');
const cartBadge = document.getElementById('cartBadge');
const cartModalOverlay = document.getElementById('cartModalOverlay');
const closeCartBtn = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotalElement = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

addToCartBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const name = e.target.closest('button').dataset.name;
        const price = parseInt(e.target.closest('button').dataset.price);
        
        // Add to cart array
        const existingItem = cart.find(item => item.name === name);
        if(existingItem) {
            existingItem.qty++;
        } else {
            cart.push({name, price, qty: 1});
        }
        
        updateCartUI();
    });
});

function updateCartUI() {
    // Update badge
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if(cartBadge) cartBadge.textContent = totalItems;
    
    // Show/hide floating cart
    if(floatingCart) {
        if(totalItems > 0) {
            floatingCart.classList.add('visible');
        } else {
            floatingCart.classList.remove('visible');
            if(cartModalOverlay) cartModalOverlay.classList.remove('active');
        }
    }
    
    // Update menu cards UI (- 1 + selector)
    const allMenuCards = document.querySelectorAll('.menu-bottom');
    allMenuCards.forEach(bottom => {
        const addBtn = bottom.querySelector('.add-to-cart-btn');
        if(!addBtn) return;
        
        const name = addBtn.dataset.name;
        const itemInCart = cart.find(item => item.name === name);
        
        if (itemInCart) {
            let qtySelector = bottom.querySelector('.qty-selector');
            if (!qtySelector) {
                addBtn.style.display = 'none';
                qtySelector = document.createElement('div');
                qtySelector.className = 'qty-selector';
                qtySelector.innerHTML = `
                    <button class="qty-btn minus-card" data-name="${name}"><i class="fa-solid fa-minus"></i></button>
                    <span class="qty-count">${itemInCart.qty}</span>
                    <button class="qty-btn plus-card" data-name="${name}"><i class="fa-solid fa-plus"></i></button>
                `;
                bottom.appendChild(qtySelector);
                
                qtySelector.querySelector('.minus-card').addEventListener('click', () => {
                    const idx = cart.findIndex(i => i.name === name);
                    if (cart[idx].qty > 1) {
                        cart[idx].qty--;
                    } else {
                        cart.splice(idx, 1);
                    }
                    updateCartUI();
                });
                qtySelector.querySelector('.plus-card').addEventListener('click', () => {
                    const idx = cart.findIndex(i => i.name === name);
                    cart[idx].qty++;
                    updateCartUI();
                });
            } else {
                qtySelector.querySelector('.qty-count').textContent = itemInCart.qty;
            }
        } else {
            const qtySelector = bottom.querySelector('.qty-selector');
            if (qtySelector) {
                qtySelector.remove();
            }
            addBtn.style.display = 'inline-block';
            addBtn.innerHTML = 'Add <i class="fa-solid fa-plus"></i>';
            addBtn.classList.remove('added');
        }
    });
    
    // Render modal items
    if(cartItemsContainer) {
        cartItemsContainer.innerHTML = '';
        let totalAmount = 0;
        
        if(cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; color:gray;">Your cart is empty.</p>';
        } else {
            cart.forEach((item, index) => {
                totalAmount += item.price * item.qty;
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>&#8377;${item.price}</p>
                    </div>
                    <div class="cart-item-actions">
                        <button class="qty-btn minus" data-index="${index}"><i class="fa-solid fa-minus"></i></button>
                        <span>${item.qty}</span>
                        <button class="qty-btn plus" data-index="${index}"><i class="fa-solid fa-plus"></i></button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }
        
        if(cartTotalElement) cartTotalElement.innerHTML = `&#8377;${totalAmount}`;
        
        // Attach events to plus/minus
        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.closest('.qty-btn').dataset.index;
                if(cart[index].qty > 1) {
                    cart[index].qty--;
                } else {
                    cart.splice(index, 1);
                }
                updateCartUI();
            });
        });
        
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.closest('.qty-btn').dataset.index;
                cart[index].qty++;
                updateCartUI();
            });
        });
    }
}

// Modal Toggle
if(floatingCart) {
    floatingCart.addEventListener('click', () => {
        cartModalOverlay.classList.add('active');
    });
}

if(closeCartBtn) {
    closeCartBtn.addEventListener('click', () => {
        cartModalOverlay.classList.remove('active');
    });
}

if(cartModalOverlay) {
    cartModalOverlay.addEventListener('click', (e) => {
        if(e.target === cartModalOverlay) {
            cartModalOverlay.classList.remove('active');
        }
    });
}

// Checkout
if(checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if(cart.length === 0) return;
        
        let message = "Hi, I would like to order:\n\n";
        let total = 0;
        cart.forEach(item => {
            message += `- ${item.qty}x ${item.name} (Rs. ${item.price * item.qty})\n`;
            total += item.price * item.qty;
        });
        message += `\nTotal Amount: Rs. ${total}\n\nPlease confirm my order.`;
        
        const whatsappUrl = `https://wa.me/919818691398?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    });
}
