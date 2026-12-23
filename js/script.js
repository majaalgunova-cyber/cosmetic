/* =========================================================
   The Queen Beauty — script.js
   Корзина на localStorage, бургер-меню, табы, галерея,
   FAQ-аккордеон, фильтры каталога, видео promo.mp4,
   сводка заказа в cart.html, пагинация каталога,
   формы Login / Sign up
   ========================================================= */

(function () {
    'use strict';

    const CART_KEY = 'tqb_cart';
    const DISCOUNT_CODES = { 'QUEEN20': 0.20 };
    const SHIPPING_COST = 24;
    const TAX_RATE = 0.08;

    /* ================= HELPERS ================= */

    function getCart() {
        try {
            const raw = localStorage.getItem(CART_KEY);
            const data = raw ? JSON.parse(raw) : [];
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    }

    function saveCart(cart) {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (e) { /* приватный режим — игнорируем */ }
    }

    function formatPrice(n) {
        return '$' + Number(n).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function parsePrice(text) {
        const m = String(text).replace(/,/g, '').match(/[\d.]+/);
        return m ? parseFloat(m[0]) : 0;
    }

    function getCartCount(cart) {
        return cart.reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
    }

    /* ================= CART BADGE ================= */

    function updateCartCount() {
        const cart = getCart();
        const total = getCartCount(cart);

        document.querySelectorAll('#cartCount').forEach(el => {
            el.textContent = total;
            el.style.display = total > 0 ? 'inline-flex' : 'none';
        });
    }

    function addToCart(product) {
        const cart = getCart();
        const existing = cart.find(it => it.id === product.id);

        if (existing) {
            existing.qty += 1;
        } else {
            cart.push(Object.assign({}, product, { qty: 1 }));
        }

        saveCart(cart);
        updateCartCount();
        return cart;
    }

    /* ================= ADD TO CART (product.html) ================= */

    function initAddToCart() {
        const btn = document.getElementById('addToCart');
        if (!btn) return;

        btn.addEventListener('click', () => {
            const title = (document.querySelector('.product-hero__title')?.textContent || 'Product').trim();
            const priceText = document.querySelector('.product-hero__price')?.textContent || '$0';
            const image = document.querySelector('.product-hero__main img')?.getAttribute('src') || 'images/Image-1.png';
            const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

            addToCart({
                id: id,
                title: title,
                price: parsePrice(priceText),
                image: image
            });

            const original = btn.innerHTML;
            btn.innerHTML = 'Added ✓';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerHTML = original;
                btn.disabled = false;
            }, 1400);
        });
    }

    /* ================= BURGER MENU ================= */

    function initBurger() {
        const burger = document.getElementById('burger');
        const nav = document.getElementById('nav');
        if (!burger || !nav) return;

        function close() {
            burger.classList.remove('is-open');
            nav.classList.remove('is-open');
        }

        burger.addEventListener('click', (e) => {
            e.stopPropagation();
            burger.classList.toggle('is-open');
            nav.classList.toggle('is-open');
        });

        nav.addEventListener('click', (e) => {
            if (e.target.closest('a')) close();
        });

        document.addEventListener('click', (e) => {
            if (!nav.contains(e.target) && !burger.contains(e.target)) close();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') close();
        });
    }

    /* ================= TABS ================= */

    function initTabs() {
        document.querySelectorAll('.tabs').forEach(group => {
            const tabs = group.querySelectorAll('.tab');

            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => t.classList.remove('is-active'));
                    tab.classList.add('is-active');

                    const panel = document.querySelector('.product-content__panel');
                    if (panel) {
                        const label = tab.textContent.trim().toLowerCase();
                        panel.querySelectorAll('h2').forEach(h => {
                            if (h.textContent.trim().toLowerCase() === label) {
                                h.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                        });
                    }
                });
            });
        });
    }

    /* ================= GALLERY (product.html) ================= */

    function initGallery() {
        const main = document.querySelector('.product-hero__main img');
        const thumbs = Array.from(document.querySelectorAll('.product-hero__thumbs .thumb'));
        if (!main || !thumbs.length) return;

        let currentIndex = thumbs.findIndex(t => t.classList.contains('is-active'));
        if (currentIndex < 0) currentIndex = 0;

        function setActive(index) {
            currentIndex = (index + thumbs.length) % thumbs.length;

            thumbs.forEach((t, i) => t.classList.toggle('is-active', i === currentIndex));

            const img = thumbs[currentIndex].querySelector('img');
            if (img) main.src = img.getAttribute('src');
        }

        thumbs.forEach((thumb, i) => {
            thumb.addEventListener('click', () => setActive(i));
        });

        const arrows = document.querySelectorAll('.product-hero__thumbs .thumb-arrow');
        if (arrows.length >= 2) {
            arrows[0].addEventListener('click', () => setActive(currentIndex - 1));
            arrows[1].addEventListener('click', () => setActive(currentIndex + 1));
        }
    }

    /* ================= FAQ (только один открыт) ================= */

    function initFaq() {
        document.querySelectorAll('.faq__list').forEach(list => {
            const items = Array.from(list.querySelectorAll('details.faq__item'));

            items.forEach(item => {
                item.addEventListener('toggle', () => {
                    if (item.open) {
                        items.forEach(other => {
                            if (other !== item) other.open = false;
                        });
                    }
                });
            });
        });
    }

    /* ================= PRICE RANGE FILL ================= */

    function initPriceRange() {
        const range = document.querySelector('.price-range__input');
        if (!range) return;

        function paint() {
            const min = parseFloat(range.min) || 0;
            const max = parseFloat(range.max) || 100;
            const val = parseFloat(range.value) || 0;
            const pct = ((val - min) / (max - min)) * 100;

            range.style.background =
                'linear-gradient(to right, ' +
                'var(--color-accent) 0%, var(--color-accent) ' + pct + '%, ' +
                'var(--color-border) ' + pct + '%, var(--color-border) 100%)';
        }

        range.addEventListener('input', paint);
        paint();
    }

    /* ================= CLEAR ALL FILTERS ================= */

    function initClearFilters() {
        const btn = document.querySelector('.filters__clear');
        if (!btn) return;

        btn.addEventListener('click', () => {
            document.querySelectorAll('.filters__checklist input[type="checkbox"]').forEach(cb => {
                cb.checked = false;
            });

            document.querySelectorAll('.filter-chip').forEach(chip => chip.remove());

            const range = document.querySelector('.price-range__input');
            if (range) {
                range.value = range.max;
                range.dispatchEvent(new Event('input'));
            }
        });

        document.querySelectorAll('.filter-chip button').forEach(x => {
            x.addEventListener('click', () => {
                const chip = x.closest('.filter-chip');
                if (chip) chip.remove();
            });
        });
    }

    /* ================= CART PAGE ================= */

    let discountRate = 0;

    function initCartPage() {
        const reviewList = document.getElementById('orderReviewItems');
        if (!reviewList) return;

        renderOrderReview();
        initDiscount();
        updateSummary();
    }

    function renderOrderReview() {
        const reviewList = document.getElementById('orderReviewItems');
        const reviewCount = document.getElementById('orderReviewCount');
        if (!reviewList) return;

        const cart = getCart();

        if (!cart.length) {
            reviewList.innerHTML = '<p class="order-review__empty">Your cart is empty.</p>';
            if (reviewCount) reviewCount.textContent = '0 items in cart';
            return;
        }

        reviewList.innerHTML = cart.map(it => {
            const img = it.image || 'images/Image-1.png';
            const sum = formatPrice(it.price * it.qty);

            return (
                '<div class="order-review__item">' +
                '<img src="' + img + '" alt="' + it.title + '">' +
                '<div class="order-review__info">' +
                '<div class="order-review__title">' + it.title + '</div>' +
                '<div class="order-review__qty">Qty: ' + it.qty + '</div>' +
                '</div>' +
                '<div class="order-review__price">' + sum + '</div>' +
                '</div>'
            );
        }).join('');

        if (reviewCount) {
            const total = getCartCount(cart);
            reviewCount.textContent = total + ' ' + (total === 1 ? 'item' : 'items') + ' in cart';
        }
    }

    function initDiscount() {
        const form = document.querySelector('.discount-form');
        if (!form) return;

        const input = form.querySelector('input');
        const btn = form.querySelector('button');

        btn.addEventListener('click', () => {
            const code = (input.value || '').trim().toUpperCase();
            const original = btn.textContent;

            if (DISCOUNT_CODES[code]) {
                discountRate = DISCOUNT_CODES[code];
                btn.textContent = 'Applied ✓';
            } else {
                discountRate = 0;
                btn.textContent = 'Invalid';
            }

            updateSummary();

            setTimeout(() => {
                btn.textContent = original;
            }, 1400);
        });
    }

    function updateSummary() {
        const summary = document.querySelector('.summary-card');
        if (!summary) return;

        const cart = getCart();
        const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
        const discount = subtotal * discountRate;
        const shipping = subtotal > 0 ? SHIPPING_COST : 0;
        const tax = (subtotal - discount) * TAX_RATE;
        const total = subtotal - discount + shipping + tax;

        const listItems = summary.querySelectorAll('.summary-list li strong');
        if (listItems.length >= 4) {
            listItems[0].textContent = formatPrice(subtotal);
            listItems[1].textContent = '-' + formatPrice(discount);
            listItems[2].textContent = formatPrice(shipping);
            listItems[3].textContent = formatPrice(tax);
        }

        const totalEl = summary.querySelector('.summary-total strong');
        if (totalEl) totalEl.textContent = formatPrice(total);

        const payBtn = summary.querySelector('.summary-pay-btn');
        if (payBtn) {
            payBtn.innerHTML = 'Pay ' + formatPrice(total) + ' <span class="btn__arrow">→</span>';
        }
    }

    /* ================= VIDEO (promo.mp4) ================= */

    function initVideo() {
        document.querySelectorAll('.video-block[data-video]').forEach(block => {
            const video = block.querySelector('.video-block__player');
            if (!video) return;

            const startPlay = () => {
                if (block.classList.contains('is-playing')) return;
                block.classList.add('is-playing');
                video.controls = true;

                const p = video.play();
                if (p && typeof p.catch === 'function') {
                    p.catch(err => {
                        video.muted = true;
                        video.play().catch(() => {
                            console.warn('Video playback blocked:', err);
                        });
                    });
                }
            };

            block.addEventListener('click', startPlay);
        });
    }

    /* ================= CATALOG: удвоение карточек ================= */

    function initCatalogDoubling() {
        const grid = document.querySelector('.catalog__products .products-grid');
        if (!grid) return;

        if (grid.dataset.doubled === 'true') return;

        const cards = Array.from(grid.querySelectorAll('.product-card'));
        cards.forEach(card => {
            const clone = card.cloneNode(true);
            grid.appendChild(clone);
        });

        grid.dataset.doubled = 'true';
    }

    /* ================= CATALOG: пагинация ================= */

    function initPagination() {
        const grid = document.querySelector('.catalog__products .products-grid');
        const pagination = document.querySelector('.pagination');
        if (!grid || !pagination) return;

        const cards = Array.from(grid.querySelectorAll('.product-card'));
        const perPage = 12;
        const totalPages = Math.ceil(cards.length / perPage);
        let currentPage = 1;

        // Удаляем старые кнопки-номера и точки (оставляем стрелки)
        pagination.querySelectorAll('.pagination__btn--num').forEach(b => b.remove());
        pagination.querySelectorAll('.pagination__dots').forEach(d => d.remove());

        const firstBtn = pagination.querySelector('[aria-label="First page"]');
        const prevBtn = pagination.querySelector('[aria-label="Previous page"]');
        const nextBtn = pagination.querySelector('[aria-label="Next page"]');
        const lastBtn = pagination.querySelector('[aria-label="Last page"]');

        // Создаём кнопки с номерами заново
        const numBtns = [];
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pagination__btn pagination__btn--num' + (i === 1 ? ' is-active' : '');
            btn.textContent = i;
            btn.addEventListener('click', () => goToPage(i));
            pagination.insertBefore(btn, nextBtn);
            numBtns.push(btn);
        }

        function goToPage(page) {
            if (page < 1 || page > totalPages) return;
            currentPage = page;

            cards.forEach((card, index) => {
                const cardPage = Math.floor(index / perPage) + 1;
                card.style.display = (cardPage === currentPage) ? '' : 'none';
            });

            numBtns.forEach((btn, idx) => {
                btn.classList.toggle('is-active', idx + 1 === currentPage);
            });
        }

        if (firstBtn) firstBtn.addEventListener('click', () => goToPage(1));
        if (prevBtn) prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => goToPage(currentPage + 1));
        if (lastBtn) lastBtn.addEventListener('click', () => goToPage(totalPages));

        goToPage(1);
    }

    /* ================= AUTH PAGES (Login / Sign up) ================= */

    function initAuth() {
        // Показать/скрыть пароль
        document.querySelectorAll('[data-toggle-password]').forEach(btn => {
            btn.addEventListener('click', () => {
                const wrap = btn.closest('.form-input-wrap');
                const input = wrap ? wrap.querySelector('input') : null;
                if (!input) return;

                const isPass = input.type === 'password';
                input.type = isPass ? 'text' : 'password';
                btn.classList.toggle('is-visible', isPass);
                btn.setAttribute('aria-label', isPass ? 'Скрыть пароль' : 'Показать пароль');
            });
        });

        // Логин
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const btn = loginForm.querySelector('.auth-submit');
                if (!btn) return;

                const original = btn.innerHTML;
                btn.innerHTML = 'Logged in ✓';
                btn.disabled = true;

                setTimeout(() => {
                    btn.innerHTML = original;
                    btn.disabled = false;
                    window.location.href = 'index.html';
                }, 1200);
            });
        }

        // Регистрация
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const pass = document.getElementById('signupPassword');
                const confirm = document.getElementById('signupConfirm');
                const btn = signupForm.querySelector('.auth-submit');
                if (!btn) return;

                const original = btn.innerHTML;

                if (pass && confirm && pass.value !== confirm.value) {
                    btn.innerHTML = 'Passwords do not match';
                    btn.disabled = true;
                    setTimeout(() => {
                        btn.innerHTML = original;
                        btn.disabled = false;
                    }, 1600);
                    return;
                }

                btn.innerHTML = 'Signed up ✓';
                btn.disabled = true;
                setTimeout(() => {
                    btn.innerHTML = original;
                    btn.disabled = false;
                    window.location.href = 'login.html';
                }, 1200);
            });
        }
    }

    /* ================= INIT ================= */

    /* ================= CARD FORMATTING (cart.html) ================= */

    document.addEventListener('DOMContentLoaded', () => {
        updateCartCount();
        initBurger();
        initAddToCart();
        initTabs();
        initGallery();
        initFaq();
        initPriceRange();
        initClearFilters();
        initCartPage();
        initVideo();
        initCatalogDoubling();
        initPagination();
        initAuth();
        initCardFormatting(); // ← добавить
    });
    function initCardFormatting() {
        const cardNumber = document.getElementById('cardNumber');
        const expDate = document.getElementById('expDate');
        const cvv = document.getElementById('cvv');

        // Номер карты: только цифры, группировка по 4 через пробел
        if (cardNumber) {
            cardNumber.addEventListener('input', () => {
                const digits = cardNumber.value.replace(/\D/g, '').slice(0, 19);
                const groups = digits.match(/.{1,4}/g) || [];
                cardNumber.value = groups.join(' ');
            });

            cardNumber.addEventListener('keydown', (e) => {
                // Разрешаем: цифры, backspace, delete, стрелки, tab, home, end
                const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
                if (allowed.includes(e.key)) return;
                if (!/^\d$/.test(e.key)) e.preventDefault();
            });
        }

        // Срок действия: MM/YY, автоматический слэш после 2 цифр
        if (expDate) {
            expDate.addEventListener('input', (e) => {
                // Если пользователь стирает — не мешаем
                if (e.inputType === 'deleteContentBackward') {
                    expDate.value = expDate.value.replace(/[^\d/]/g, '');
                    return;
                }

                let digits = expDate.value.replace(/\D/g, '').slice(0, 4);

                // первая цифра месяца не может быть больше 1
                if (digits.length >= 1 && parseInt(digits[0], 10) > 1) {
                    digits = '0' + digits;
                }

                // если ввели 2 цифры и первая 1, вторая не может быть больше 2
                if (digits.length >= 2 && parseInt(digits[0], 10) === 1 && parseInt(digits[1], 10) > 2) {
                    digits = '12' + digits.slice(2);
                }

                if (digits.length <= 2) {
                    expDate.value = digits;
                } else {
                    expDate.value = digits.slice(0, 2) + '/' + digits.slice(2);
                }
            });

            // при уходе с поля — если ввели 1 цифру, добавим ведущий ноль
            expDate.addEventListener('blur', () => {
                let digits = expDate.value.replace(/\D/g, '');
                if (digits.length === 1) {
                    expDate.value = '0' + digits + '/';
                } else if (digits.length === 2) {
                    expDate.value = digits + '/';
                } else if (digits.length === 3) {
                    expDate.value = digits.slice(0, 2) + '/' + digits.slice(2);
                } else if (digits.length >= 4) {
                    expDate.value = digits.slice(0, 2) + '/' + digits.slice(2, 4);
                }
            });

            expDate.addEventListener('keydown', (e) => {
                const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
                if (allowed.includes(e.key)) return;
                if (!/^\d$/.test(e.key)) e.preventDefault();
            });
        }

        // CVV: только цифры, до 4 символов
        if (cvv) {
            cvv.addEventListener('input', () => {
                cvv.value = cvv.value.replace(/\D/g, '').slice(0, 4);
            });

            cvv.addEventListener('keydown', (e) => {
                const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
                if (allowed.includes(e.key)) return;
                if (!/^\d$/.test(e.key)) e.preventDefault();
            });
        }
    }
    document.addEventListener('DOMContentLoaded', () => {
        updateCartCount();
        initBurger();
        initAddToCart();
        initTabs();
        initGallery();
        initFaq();
        initPriceRange();
        initClearFilters();
        initCartPage();
        initVideo();

        // порядок важен: сначала удваиваем карточки, потом строим пагинацию
        initCatalogDoubling();
        initPagination();

        initAuth();
    });

    // синхронизация между вкладками
    window.addEventListener('storage', (e) => {
        if (e.key === CART_KEY) {
            updateCartCount();
            renderOrderReview();
            updateSummary();
        }
    });

})();