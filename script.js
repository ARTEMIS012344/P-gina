// ==================================================
// 1. ESTADO GLOBAL Y CONFIGURACIÓN INICIAL
// ==================================================
let cart = JSON.parse(localStorage.getItem('artemis_cart')) || [];

const formatCurrency = (amount) => `$${amount.toLocaleString('es-MX')} MXN`;

let currentSelection = {
    shape: 'Redondo',
    basePrice: 2615,
    img: 'redondo.png',
    letterColor: 'Dorado',
    letter: 'D',
    addon: 'none',
    addonName: 'Ninguno',
    addonPrice: 0
};

document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
    generateAlphabet();
    updateTotalCalculator();

    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleCart();
        });
    }

    // Simulador de alerta SOS
    let clicks = 3;
    let timer = null;

    const sosTrigger = document.getElementById('sosTrigger');
    const clicksLeftDisplay = document.getElementById('clicksLeft');
    const statusIndicator = document.getElementById('statusIndicator');

    if (sosTrigger && clicksLeftDisplay && statusIndicator) {
        sosTrigger.addEventListener('click', () => {
            if (clicks <= 0) return;

            clicks--;
            clicksLeftDisplay.textContent = clicks > 0 ? clicks : '✓';
            clearTimeout(timer);

            if (clicks === 0) {
                triggerSOSAlert();
            } else {
                timer = setTimeout(resetSimulator, 2500);
            }
        });
    }

    function triggerSOSAlert() {
        clearTimeout(timer);
        statusIndicator.innerHTML = `
            <i class="fa-solid fa-triangle-exclamation" style="font-size: 2.5rem; color: #ff4d4d; margin-bottom: 10px;"></i>
            <h3 style="color: #ff4d4d; margin: 0 0 5px 0;">¡ALERTA SOS ACTIVADA!</h3>
            <p style="margin-top: 10px;">Enviando ubicación GPS en tiempo real a 3 contactos de confianza...</p>
        `;
        sosTrigger.style.borderColor = '#ff4d4d';
        sosTrigger.style.boxShadow = '0 0 30px rgba(255, 77, 77, 0.6)';
        timer = setTimeout(resetSimulator, 5000);
    }

    function resetSimulator() {
        clearTimeout(timer);
        clicks = 3;
        if (clicksLeftDisplay) clicksLeftDisplay.textContent = clicks;
        if (sosTrigger) {
            sosTrigger.style.borderColor = 'var(--gold, #d4b77a)';
            sosTrigger.style.boxShadow = '0 0 20px rgba(212, 183, 122, 0.2)';
        }
        if (statusIndicator) {
            statusIndicator.innerHTML = `
                <i class="fa-solid fa-hand-pointer" style="font-size: 2rem; color: var(--gold, #d4b77a); margin-bottom: 10px;"></i>
                <p id="sosStatusText">Haz 3 clics seguidos en el dije para iniciar la prueba de emergencia.</p>
            `;
        }
    }

    // Gestión de contactos SOS
    const contactForm = document.getElementById('addContactForm');
    const contactsList = document.getElementById('contactsList');

    if (contactForm && contactsList) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('contactName').value.trim();
            const phone = document.getElementById('contactPhone').value.trim();
            const relation = document.getElementById('contactRelation').value;

            const newContact = document.createElement('div');
            newContact.className = 'contact-item';
            newContact.innerHTML = `
                <div class="contact-info">
                    <strong>${name}</strong>
                    <span><i class="fa-solid fa-phone"></i> +52 ${phone} • <em>${relation}</em></span>
                </div>
                <button type="button" class="delete-btn" title="Eliminar contacto" onclick="deleteContact(this)">
                    <i class="fa-solid fa-trash"></i>
                </button>
            `;

            contactsList.appendChild(newContact);
            contactForm.reset();
        });
    }

    // Checkout
    const checkoutItemsList = document.getElementById('checkoutItemsList');
    if (checkoutItemsList) {
        renderCheckoutSummary();

        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();

                if (cart.length === 0) return;

                const orderNum = '#ART-' + Math.floor(10000 + Math.random() * 90000);
                const orderNumElement = document.getElementById('orderNumber');
                if (orderNumElement) orderNumElement.textContent = orderNum;

                const confirmModal = document.getElementById('confirmModal');
                if (confirmModal) confirmModal.classList.add('active');

                localStorage.removeItem('artemis_cart');
                cart = [];
                updateCartUI();
            });
        }
    }
});

// ==========================================
// 2. PERSONALIZADOR DE DIJES
// ==========================================
function generateAlphabet() {
    const alphabetGrid = document.getElementById('alphabetGrid');
    if (!alphabetGrid) return;

    alphabetGrid.innerHTML = '';
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    letters.forEach((letter) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `letter-btn ${letter === currentSelection.letter ? 'active' : ''}`;
        btn.textContent = letter;
        btn.onclick = () => selectLetter(letter, btn);
        alphabetGrid.appendChild(btn);
    });
}

function selectPendant(shape, img, price, element) {
    currentSelection.shape = shape;
    currentSelection.img = img;
    currentSelection.basePrice = price;

    document.querySelectorAll('.pendant-btn').forEach((el) => el.classList.remove('active'));
    if (element) element.classList.add('active');

    const mainImg = document.getElementById('mainPendantImg');
    if (mainImg) mainImg.src = img;

    const specShape = document.getElementById('specShape');
    if (specShape) specShape.innerHTML = `<i class="fa-solid fa-shapes"></i> ${shape}`;

    const customTitle = document.getElementById('customTitle');
    if (customTitle) customTitle.textContent = `Dije ${shape} ARTEMIS`;

    updateTotalCalculator();
}

function selectLetterColor(colorName, className, element) {
    currentSelection.letterColor = colorName;

    document.querySelectorAll('.color-circle').forEach((el) => el.classList.remove('active'));
    if (element) element.classList.add('active');

    const overlay = document.getElementById('engravingPreview');
    if (overlay) overlay.className = `engraving-layer ${className}`;

    const specColor = document.getElementById('specColor');
    if (specColor) specColor.innerHTML = `<i class="fa-solid fa-paint-brush"></i> Grabado: ${colorName}`;
}

function selectLetter(letter, element) {
    currentSelection.letter = letter;

    document.querySelectorAll('.letter-btn').forEach((el) => el.classList.remove('active'));
    if (element) element.classList.add('active');

    const overlay = document.getElementById('engravingPreview');
    if (overlay) overlay.textContent = letter;

    const specLetter = document.getElementById('specLetter');
    if (specLetter) specLetter.innerHTML = `<i class="fa-solid fa-font"></i> Letra: ${letter}`;
}

function updateAddonOption() {
    const select = document.getElementById('addonSelect');
    if (!select) return;

    const selectedOption = select.options[select.selectedIndex];
    currentSelection.addon = select.value;
    currentSelection.addonName = selectedOption.text.split('(+')[0].trim();
    currentSelection.addonPrice = parseInt(selectedOption.getAttribute('data-price'), 10) || 0;

    const newImg = selectedOption.getAttribute('data-img');
    const addonImg = document.getElementById('addonImage');
    if (addonImg && newImg) addonImg.src = newImg;

    const addonSummary = document.getElementById('addonSummary');
    if (addonSummary) {
        addonSummary.textContent =
            select.value === 'none'
                ? 'Modo de uso: Ninguno'
                : `Modo de uso: ${currentSelection.addonName} (+ ${formatCurrency(currentSelection.addonPrice)})`;
    }

    updateTotalCalculator();
}

function updateTotalCalculator() {
    const total = currentSelection.basePrice + currentSelection.addonPrice;
    const customPrice = document.getElementById('customPrice');
    if (customPrice) {
        customPrice.textContent = formatCurrency(total);
    }
}

// ==========================================
// 3. CARRITO Y CHECKOUT
// ==========================================
function addCustomToCart() {
    const totalUnit = currentSelection.basePrice + currentSelection.addonPrice;

    const item = {
        id: Date.now(),
        title: `Dije ${currentSelection.shape} ARTEMIS`,
        img: currentSelection.img,
        shape: currentSelection.shape,
        letter: currentSelection.letter,
        letterColor: currentSelection.letterColor,
        addonName: currentSelection.addonName || 'Ninguno',
        addonPrice: currentSelection.addonPrice,
        price: totalUnit,
        quantity: 1
    };

    cart.push(item);
    saveCartAndRender();
    openCart();
}

function removeFromCart(id, index) {
    if (id !== undefined && id !== 'undefined' && cart.some((item) => String(item.id) === String(id))) {
        cart = cart.filter((item) => String(item.id) !== String(id));
    } else if (index !== undefined && index >= 0 && index < cart.length) {
        cart.splice(index, 1);
    } else {
        cart = [];
    }
    saveCartAndRender();
}

function saveCartAndRender() {
    localStorage.setItem('artemis_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    renderCart();
    renderCheckoutSummary();
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartCountElements = document.querySelectorAll('.cart-count, #cartBadge, #cartCountHeader');
    const cartTotalElement = document.getElementById('cartTotalAmount');

    const totalCount = cart.reduce((acc, item) => acc + (item.quantity || 1), 0);
    cartCountElements.forEach((el) => {
        if (el) el.textContent = totalCount;
    });

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-msg">
                <i class="fa-solid fa-bag-shopping"></i>
                <p>Tu carrito está vacío</p>
            </div>
        `;
        if (cartTotalElement) cartTotalElement.textContent = '$0 MXN';
        return;
    }

    cartItemsContainer.innerHTML = '';
    let grandTotal = 0;

    cart.forEach((item, index) => {
        const itemPrice = item.price || 0;
        const itemQty = item.quantity || 1;
        grandTotal += itemPrice * itemQty;

        const itemTitle = item.title && !item.title.includes('undefined') ? item.title : 'Dije Personalizado ARTEMIS';
        const itemLetter = item.letter && item.letter !== 'undefined' ? item.letter : '-';
        const itemColor = item.letterColor && item.letterColor !== 'undefined' ? item.letterColor : 'Dorado';
        const itemAddon = item.addonName && item.addonName !== 'undefined' ? item.addonName : 'Ninguno';
        const itemImg = item.img && item.img !== 'undefined' ? item.img : 'redondo.png';

        const cartCard = document.createElement('div');
        cartCard.className = 'cart-item-card';
        cartCard.innerHTML = `
            <div class="cart-item-img">
                <img src="${itemImg}" alt="${itemTitle}">
            </div>
            <div class="cart-item-details">
                <h4>${itemTitle}</h4>
                <p>Inicial: <strong>${itemLetter}</strong> | Grabado: <strong>${itemColor}</strong></p>
                <p>Accesorio: <strong>${itemAddon}</strong></p>
                <div class="cart-item-price">${formatCurrency(itemPrice)}</div>
            </div>
            <button type="button" class="remove-item-btn" title="Eliminar" onclick="removeFromCart('${item.id}', ${index})">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        cartItemsContainer.appendChild(cartCard);
    });

    if (cartTotalElement) {
        cartTotalElement.textContent = formatCurrency(grandTotal);
    }
}

function renderCheckoutSummary() {
    const checkoutItemsList = document.getElementById('checkoutItemsList');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryTotal = document.getElementById('summaryTotal');

    if (!checkoutItemsList) return;

    if (cart.length === 0) {
        checkoutItemsList.innerHTML = '<p class="checkout-item-meta">No hay productos en el pedido.</p>';
        if (summarySubtotal) summarySubtotal.textContent = '$0 MXN';
        if (summaryTotal) summaryTotal.textContent = '$0 MXN';
        return;
    }

    checkoutItemsList.innerHTML = '';
    let grandTotal = 0;

    cart.forEach((item) => {
        const itemPrice = item.price || 0;
        const itemQty = item.quantity || 1;
        grandTotal += itemPrice * itemQty;

        const itemRow = document.createElement('div');
        itemRow.className = 'checkout-item-row';
        itemRow.innerHTML = `
            <div>
                <strong>${item.title || 'Dije ARTEMIS'}</strong><br>
                <small class="checkout-item-meta">Inicial: ${item.letter || '-'} (${item.letterColor || 'Dorado'}) | Acc: ${item.addonName || 'Ninguno'}</small>
            </div>
            <span>${formatCurrency(itemPrice)}</span>
        `;
        checkoutItemsList.appendChild(itemRow);
    });

    const finalPrice = formatCurrency(grandTotal);
    if (summarySubtotal) summarySubtotal.textContent = finalPrice;
    if (summaryTotal) summaryTotal.textContent = finalPrice;
}

function getCartDrawer() {
    return document.getElementById('cartSidebar') || document.getElementById('cartDrawer');
}

function toggleCart() {
    const sidebar = getCartDrawer();
    const cartOverlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.toggle('open');
    if (cartOverlay) cartOverlay.classList.toggle('open');
}

function openCart() {
    const sidebar = getCartDrawer();
    const cartOverlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('open');
}

function closeCart() {
    const sidebar = getCartDrawer();
    const cartOverlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
}

function togglePaymentUI(type) {
    const cardBlock = document.getElementById('cardDetailsBlock');
    const optCard = document.getElementById('optCard');
    const optPaypal = document.getElementById('optPaypal');
    if (!cardBlock || !optCard || !optPaypal) return;

    if (type === 'paypal') {
        cardBlock.style.display = 'none';
        optPaypal.classList.add('active');
        optCard.classList.remove('active');
    } else {
        cardBlock.style.display = 'grid';
        optCard.classList.add('active');
        optPaypal.classList.remove('active');
    }
}

// ==========================================
// 4. FUNCIONES DE CUENTA Y PANELES
// CUENTA: VALIDACIÓN DE CORREO, CONTRASEÑA, GOOGLE,
// PEDIDOS Y AJUSTES DE PERFIL
// ==================================================
const accountState = {
    googleEmail: localStorage.getItem('artemis_google_email') || '',
    googleMode: 'auth'
};

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function checkPasswordConditions(password) {
    return {
        length: password.length >= 8,
        upper: /[A-Z]/.test(password),
        lower: /[a-z]/.test(password),
        number: /[0-9]/.test(password)
    };
}

function isStrongPassword(password) {
    const c = checkPasswordConditions(password);
    return c.length && c.upper && c.lower && c.number;
}

function updatePasswordChecklist(password, listId) {
    const list = document.getElementById(listId);
    if (!list) return;

    const rules = checkPasswordConditions(password);
    list.querySelectorAll('li[data-rule]').forEach((item) => {
        const key = item.getAttribute('data-rule');
        const passed = Boolean(rules[key]);
        item.classList.toggle('valid', passed);
        const icon = item.querySelector('i');
        if (icon) {
            icon.className = passed ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
        }
    });
}

function setFieldError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message || '';
}

function showBannerFeedback(id, message, type = 'error') {
    const box = document.getElementById(id);
    if (!box) return;
    box.textContent = message;
    box.className = `form-feedback show ${type}`;
}

function clearBannerFeedback(id) {
    const box = document.getElementById(id);
    if (!box) return;
    box.textContent = '';
    box.className = 'form-feedback';
}

function enterAccountDashboard(displayName, displayEmail) {
    const authBox = document.querySelector('.auth-container');
    const accountSec = document.querySelector('.account-section');
    if (authBox) authBox.style.display = 'none';
    if (accountSec) accountSec.style.display = 'block';

    if (displayName) {
        const sidebarName = document.getElementById('sidebarUserName');
        const profileNameInput = document.getElementById('profileName');
        if (sidebarName) sidebarName.textContent = displayName;
        if (profileNameInput) profileNameInput.value = displayName;
    }

    if (displayEmail) {
        const sidebarEmail = document.getElementById('sidebarUserEmail');
        const profileEmailInput = document.getElementById('profileEmail');
        if (sidebarEmail) sidebarEmail.textContent = displayEmail;
        if (profileEmailInput) profileEmailInput.value = displayEmail;
    }

    syncGoogleUI();
}

function syncGoogleUI() {
    const badge = document.getElementById('sidebarGoogleBadge');
    const statusText = document.getElementById('googleLinkStatusText');
    const actionBtn = document.getElementById('googleLinkBtn');

    if (accountState.googleEmail) {
        if (badge) {
            badge.style.display = 'inline-flex';
            badge.innerHTML = `<i class="fa-brands fa-google"></i> ${accountState.googleEmail}`;
        }
        if (statusText) {
            statusText.textContent = `Vinculada a ${accountState.googleEmail}`;
        }
        if (actionBtn) {
            actionBtn.textContent = 'Desvincular Google';
        }
    } else {
        if (badge) badge.style.display = 'none';
        if (statusText) statusText.textContent = 'No vinculada actualmente';
        if (actionBtn) actionBtn.textContent = 'Vincular Google';
    }
}

function openGoogleLinkModal(mode = 'settings') {
    accountState.googleMode = mode;
    const modal = document.getElementById('googleLinkModal');
    const input = document.getElementById('googleAccountInput');
    setFieldError('googleAccountError', '');
    if (input) {
        input.value = accountState.googleEmail || '';
        input.focus();
    }
    if (modal) modal.classList.add('active');
}

function closeGoogleLinkModal() {
    const modal = document.getElementById('googleLinkModal');
    if (modal) modal.classList.remove('active');
}

function confirmGoogleAccount() {
    const input = document.getElementById('googleAccountInput');
    if (!input) return;

    const email = input.value.trim();
    if (!isValidEmail(email)) {
        setFieldError('googleAccountError', 'Ingresa un correo de Google válido.');
        return;
    }

    accountState.googleEmail = email;
    localStorage.setItem('artemis_google_email', email);
    syncGoogleUI();
    closeGoogleLinkModal();

    if (accountState.googleMode === 'auth') {
        const derivedName = email.split('@')[0].replace(/[._]/g, ' ');
        enterAccountDashboard(derivedName, email);
    } else {
        showBannerFeedback('settingsFeedback', `Cuenta de Google (${email}) vinculada correctamente.`, 'success');
    }
}

function handleGoogleLinkAction() {
    if (accountState.googleEmail) {
        accountState.googleEmail = '';
        localStorage.removeItem('artemis_google_email');
        syncGoogleUI();
        showBannerFeedback('settingsFeedback', 'Se desvinculó la cuenta de Google.', 'success');
    } else {
        openGoogleLinkModal('settings');
    }
}

function filterOrders() {
    const filterSelect = document.getElementById('orderStatusFilter');
    const cards = document.querySelectorAll('#ordersList .order-card');
    if (!filterSelect || !cards.length) return;

    const selected = filterSelect.value;
    cards.forEach((card) => {
        const status = card.getAttribute('data-status');
        card.style.display = (selected === 'all' || status === selected) ? 'block' : 'none';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    syncGoogleUI();

    const loginPass = document.getElementById('loginPassword');
    if (loginPass) {
        loginPass.addEventListener('input', () => updatePasswordChecklist(loginPass.value, 'loginPasswordRules'));
    }

    const regPass = document.getElementById('regPassword');
    if (regPass) {
        regPass.addEventListener('input', () => updatePasswordChecklist(regPass.value, 'regPasswordRules'));
    }

    const newPass = document.getElementById('newPassword');
    if (newPass) {
        newPass.addEventListener('input', () => updatePasswordChecklist(newPass.value, 'newPasswordRules'));
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            clearBannerFeedback('authFeedback');
            setFieldError('loginEmailError', '');

            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            let valid = true;

            if (!isValidEmail(email)) {
                setFieldError('loginEmailError', 'Ingresa un correo electrónico válido (ej. usuario@correo.com).');
                valid = false;
            }

            if (!isStrongPassword(password)) {
                updatePasswordChecklist(password, 'loginPasswordRules');
                showBannerFeedback('authFeedback', 'La contraseña debe cumplir con todas las condiciones indicadas.');
                valid = false;
            }

            if (valid) {
                const nameFromEmail = email.split('@')[0].replace(/[._]/g, ' ');
                enterAccountDashboard(nameFromEmail, email);
            }
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            clearBannerFeedback('authFeedback');
            setFieldError('regNameError', '');
            setFieldError('regEmailError', '');
            setFieldError('regConfirmError', '');

            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;
            const confirm = document.getElementById('regConfirmPassword').value;
            let valid = true;

            if (name.length < 3) {
                setFieldError('regNameError', 'Escribe tu nombre completo (mínimo 3 caracteres).');
                valid = false;
            }

            if (!isValidEmail(email)) {
                setFieldError('regEmailError', 'Ingresa un correo electrónico válido.');
                valid = false;
            }

            if (!isStrongPassword(password)) {
                updatePasswordChecklist(password, 'regPasswordRules');
                showBannerFeedback('authFeedback', 'La contraseña no cumple con los requisitos de seguridad.');
                valid = false;
            }

            if (password !== confirm) {
                setFieldError('regConfirmError', 'Las contraseñas no coinciden.');
                valid = false;
            }

            if (valid) {
                enterAccountDashboard(name, email);
            }
        });
    }

    const settingsForm = document.getElementById('profileSettingsForm');
    if (settingsForm) {
        settingsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            clearBannerFeedback('settingsFeedback');
            setFieldError('profileNameError', '');
            setFieldError('profileEmailError', '');
            setFieldError('profilePhoneError', '');
            setFieldError('newPasswordError', '');

            const name = document.getElementById('profileName').value.trim();
            const email = document.getElementById('profileEmail').value.trim();
            const phone = document.getElementById('profilePhone').value.trim();
            const newPwd = document.getElementById('newPassword').value;
            const confirmPwd = document.getElementById('confirmNewPassword').value;
            let valid = true;

            if (name.length < 3) {
                setFieldError('profileNameError', 'El nombre debe tener al menos 3 caracteres.');
                valid = false;
            }

            if (!isValidEmail(email)) {
                setFieldError('profileEmailError', 'Ingresa un correo electrónico válido.');
                valid = false;
            }

            if (phone && !/^[0-9]{10}$/.test(phone)) {
                setFieldError('profilePhoneError', 'El teléfono debe contener exactamente 10 dígitos.');
                valid = false;
            }

            if (newPwd) {
                if (!isStrongPassword(newPwd)) {
                    setFieldError('newPasswordError', 'La nueva contraseña debe tener 8+ caracteres, mayúscula, minúscula y número.');
                    valid = false;
                } else if (newPwd !== confirmPwd) {
                    setFieldError('newPasswordError', 'La confirmación de la contraseña no coincide.');
                    valid = false;
                }
            }

            if (valid) {
                document.getElementById('sidebarUserName').textContent = name;
                document.getElementById('sidebarUserEmail').textContent = email;
                document.getElementById('newPassword').value = '';
                document.getElementById('confirmNewPassword').value = '';
                updatePasswordChecklist('', 'newPasswordRules');
                showBannerFeedback('settingsFeedback', 'Cambios de perfil guardados correctamente.', 'success');
            }
        });
    }
});

function switchTab(event, tabId) {
    const buttons = document.querySelectorAll('.tab-btn');
    const panes = document.querySelectorAll('.tab-pane');

    buttons.forEach((btn) => btn.classList.remove('active'));
    panes.forEach((pane) => pane.classList.remove('active'));

    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }

    const targetPane = document.getElementById(tabId);
    if (targetPane) {
        targetPane.classList.add('active');
    }
}

function handleLogout() {
    const accountSec = document.querySelector('.account-section');
    const authBox = document.querySelector('.auth-container');

    if (accountSec) accountSec.style.display = 'none';
    if (authBox) authBox.style.display = 'block';

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    if (loginForm) loginForm.reset();
    if (registerForm) registerForm.reset();
}

// Menú hamburguesa para celular
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        const icon = menuToggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-xmark');
        }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            const icon = menuToggle.querySelector('i');
            if (icon) {
                icon.classList.add('fa-bars');
                icon.classList.remove('fa-xmark');
            }
        });
    });
}

// ==================================================
// CARRITO DE COMPRAS (DISEÑOS / PERSONALIZACIÓN)
// ==================================================
let artemisCart = JSON.parse(localStorage.getItem('artemis_cart') || '[]');

function saveCart() {
    localStorage.setItem('artemis_cart', JSON.stringify(artemisCart));
    renderCart();
}

function openCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.add('active');
    if (overlay) overlay.classList.add('active');
}

function closeCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
}

function addToCart(product) {
    artemisCart.push(product);
    saveCart();
    openCart();
}

function removeFromCart(index) {
    artemisCart.splice(index, 1);
    saveCart();
}

function renderCart() {
    const itemsContainer = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const countEl = document.getElementById('cartCount');

    if (countEl) {
        countEl.textContent = artemisCart.length;
    }

    if (!itemsContainer) return;

    if (artemisCart.length === 0) {
        itemsContainer.innerHTML = '<p class="empty-cart-msg">Tu carrito está vacío.</p>';
        if (totalEl) totalEl.textContent = '$0 MXN';
        return;
    }

    let total = 0;
    itemsContainer.innerHTML = artemisCart.map((item, idx) => {
        const price = Number(item.price) || 0;
        total += price;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <strong>${item.name || 'Dije ARTEMIS'}</strong>
                    <small>${item.details || ''}</small>
                    <span class="cart-item-price">$${price.toLocaleString('es-MX')} MXN</span>
                </div>
                <button type="button" class="delete-btn" onclick="removeFromCart(${idx})" aria-label="Quitar producto">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');

    if (totalEl) {
        totalEl.textContent = `$${total.toLocaleString('es-MX')} MXN`;
    }
}

function goToCheckout() {
    if (artemisCart.length === 0) return;
    window.location.href = 'checkout.html';
}

document.addEventListener('DOMContentLoaded', () => {
    renderCart();

    const cartBtn = document.getElementById('cartBtn');
    if (cartBtn) {
        cartBtn.addEventListener('click', openCart);
    }
});