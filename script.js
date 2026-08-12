// ==================================================
// 1. ESTADO GLOBAL Y CONFIGURACIÓN INICIAL
// ==================================================
let cart = JSON.parse(localStorage.getItem('artemis_cart')) || [];

// Formateador estándar de moneda MXN
const formatCurrency = (amount) => `$${amount.toLocaleString('es-MX')} MXN`;

// Estado inicial del personalizador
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
    // Inicialización general
    updateCartUI();
    generateAlphabet();
    updateTotalCalculator();

    // Listener para abrir/cerrar carrito desde la Navbar
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleCart();
        });
    }

    // --------------------------------------------------
    // SIMULADOR DE ALERTA SOS
    // --------------------------------------------------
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
                // Solo programa reseteo si aún faltan clics
                timer = setTimeout(resetSimulator, 2500);
            }
        });
    }

    function triggerSOSAlert() {
        clearTimeout(timer); // Asegura cancelar cualquier temporizador previo

        statusIndicator.innerHTML = `
            <i class="fa-solid fa-triangle-exclamation" style="font-size: 2.5rem; color: #ff4d4d; margin-bottom: 10px;"></i>
            <h3 style="color: #ff4d4d; margin: 0 0 5px 0;">¡ALERTA SOS ACTIVADA!</h3>
            <p style="margin-top: 10px;">Enviando ubicación GPS en tiempo real a 3 contactos de confianza...</p>
        `;
        sosTrigger.style.borderColor = '#ff4d4d';
        sosTrigger.style.boxShadow = '0 0 30px rgba(255, 77, 77, 0.6)';

        // Mantiene la alerta 5 segundos antes de reiniciar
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

    // --------------------------------------------------
    // GESTIÓN DE CONTACTOS SOS (cuenta.html)
    // --------------------------------------------------
    const contactForm = document.getElementById('addContactForm');
    const contactsList = document.getElementById('contactsList');

    if (contactForm && contactsList) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('contactName').value;
            const phone = document.getElementById('contactPhone').value;
            const relation = document.getElementById('contactRelation').value;

            const newContact = document.createElement('div');
            newContact.className = 'contact-item';
            newContact.innerHTML = `
                <div class="contact-info">
                    <strong>${name}</strong>
                    <span><i class="fa-solid fa-phone"></i> +52 ${phone} • <em>${relation}</em></span>
                </div>
                <button class="delete-btn" title="Eliminar contacto" onclick="deleteContact(this)">
                    <i class="fa-solid fa-trash"></i>
                </button>
            `;

            contactsList.appendChild(newContact);
            contactForm.reset();
        });
    }

    // --------------------------------------------------
    // PÁGINA CHECKOUT (checkout.html)
    // --------------------------------------------------
    const checkoutItemsList = document.getElementById('checkoutItemsList');
    if (checkoutItemsList) {
        renderCheckoutSummary();

        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();

                if (cart.length === 0) {
                    alert('Tu carrito está vacío.');
                    return;
                }

                const orderNum = '#ART-' + Math.floor(10000 + Math.random() * 90000);
                const orderNumElement = document.getElementById('orderNumber');
                if (orderNumElement) orderNumElement.textContent = orderNum;

                const confirmModal = document.getElementById('confirmModal');
                if (confirmModal) confirmModal.classList.add('active');

                // Vaciar Carrito
                localStorage.removeItem('artemis_cart');
                cart = [];
                updateCartUI();
            });
        }
    }
});

// ==========================================
// 2. LÓGICA DEL PERSONALIZADOR (disenos.html)
// ==========================================

function generateAlphabet() {
    const alphabetGrid = document.getElementById('alphabetGrid');
    if (!alphabetGrid) return;

    alphabetGrid.innerHTML = '';
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

    letters.forEach(letter => {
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

    document.querySelectorAll('.pendant-btn').forEach(el => el.classList.remove('active'));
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

    document.querySelectorAll('.color-circle').forEach(el => el.classList.remove('active'));
    if (element) element.classList.add('active');

    const overlay = document.getElementById('engravingPreview');
    if (overlay) overlay.className = `engraving-layer ${className}`;

    const specColor = document.getElementById('specColor');
    if (specColor) specColor.innerHTML = `<i class="fa-solid fa-paint-brush"></i> Grabado: ${colorName}`;
}

function selectLetter(letter, element) {
    currentSelection.letter = letter;

    document.querySelectorAll('.letter-btn').forEach(el => el.classList.remove('active'));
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
    currentSelection.addonPrice = parseInt(selectedOption.getAttribute('data-price')) || 0;

    const newImg = selectedOption.getAttribute('data-img');
    const addonImg = document.getElementById('addonImage');
    if (addonImg && newImg) addonImg.src = newImg;

    const addonSummary = document.getElementById('addonSummary');
    if (addonSummary) {
        if (select.value === 'none') {
            addonSummary.textContent = "Modo de uso: Ninguno";
        } else {
            addonSummary.textContent = `Modo de uso: ${currentSelection.addonName} (+ ${formatCurrency(currentSelection.addonPrice)})`;
        }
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
// 3. LÓGICA DEL CARRITO Y CHECKOUT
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
    if (id !== undefined && id !== 'undefined' && cart.some(item => String(item.id) === String(id))) {
        cart = cart.filter(item => String(item.id) !== String(id));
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
    cartCountElements.forEach(el => {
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
        if (cartTotalElement) cartTotalElement.textContent = "$0 MXN";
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
    const checkoutTotalElement = document.getElementById('checkoutTotal');
    
    if (!checkoutItemsList) return;

    if (cart.length === 0) {
        checkoutItemsList.innerHTML = '<p class="empty-msg">No hay productos en el pedido.</p>';
        if (summarySubtotal) summarySubtotal.textContent = '$0 MXN';
        if (summaryTotal) summaryTotal.textContent = '$0 MXN';
        if (checkoutTotalElement) checkoutTotalElement.textContent = '$0 MXN';
        return;
    }

    checkoutItemsList.innerHTML = '';
    let grandTotal = 0;

    cart.forEach(item => {
        const itemPrice = item.price || 0;
        const itemQty = item.quantity || 1;
        grandTotal += itemPrice * itemQty;

        const formattedPrice = formatCurrency(itemPrice);

        const itemRow = document.createElement('div');
        itemRow.className = 'checkout-item';
        itemRow.style.cssText = "display:flex; justify-content:space-between; margin-bottom:10px; font-size:0.9rem;";
        itemRow.innerHTML = `
            <div class="checkout-item-info">
                <strong>${item.title || 'Dije ARTEMIS'}</strong><br>
                <small style="color:#a0a0ab;">Inicial: ${item.letter || '-'} (${item.letterColor || 'Dorado'}) | Acc: ${item.addonName || 'Ninguno'}</small>
            </div>
            <span>${formattedPrice}</span>
        `;
        checkoutItemsList.appendChild(itemRow);
    });

    const finalPrice = formatCurrency(grandTotal);
    if (summarySubtotal) summarySubtotal.textContent = finalPrice;
    if (summaryTotal) summaryTotal.textContent = finalPrice;
    if (checkoutTotalElement) checkoutTotalElement.textContent = finalPrice;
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

// ==========================================
// 4. FUNCIONES AUXILIARES (CUENTA / PANELES)
// ==========================================

function deleteContact(button) {
    const item = button.closest('.contact-item');
    if (item) item.remove();
}

function switchTab(event, tabId) {
    const buttons = document.querySelectorAll('.tab-btn');
    const panes = document.querySelectorAll('.tab-pane');
    
    buttons.forEach(btn => btn.classList.remove('active'));
    panes.forEach(pane => pane.classList.remove('active'));
    
    event.currentTarget.classList.add('active');
    const targetPane = document.getElementById(tabId);
    if (targetPane) targetPane.classList.add('active');
}

function pingDevice() {
    alert('Enviando señal de prueba a tu dije ARTEMIS... Sonará un breve pitido de confirmación.');
}

function switchAuthTab(event, formId) {
    const tabs = document.querySelectorAll('.auth-tab-btn');
    const forms = document.querySelectorAll('.auth-form');

    tabs.forEach(tab => tab.classList.remove('active'));
    forms.forEach(form => form.classList.remove('active'));

    event.currentTarget.classList.add('active');
    const targetForm = document.getElementById(formId);
    if (targetForm) targetForm.classList.add('active');
}

function togglePasswordVisibility(inputId, icon) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === "password") {
        input.type = "text";
        icon.classList.replace("fa-eye-slash", "fa-eye");
    } else {
        input.type = "password";
        icon.classList.replace("fa-eye", "fa-eye-slash");
    }
}

function handleSuccessfulLogin() {
    alert('¡Bienvenido de nuevo!');
    // Ocultar la sección de autenticación
    document.querySelector('.auth-container').style.display = 'none';
    // Mostrar el panel de control de Mi Cuenta
    document.querySelector('.account-section').style.display = 'block';
}

function handleSuccessfulRegister() {
    alert('Cuenta creada correctamente.');
    // Ocultar la sección de autenticación
    document.querySelector('.auth-container').style.display = 'none';
    // Mostrar el panel de control de Mi Cuenta
    document.querySelector('.account-section').style.display = 'block';
}

function handleLogout() {
    // 1. Ocultar el panel de control de Mi Cuenta
    document.querySelector('.account-section').style.display = 'none';
    
    // 2. Volver a mostrar el contenedor de autenticación (Login/Registro)
    document.querySelector('.auth-container').style.display = 'block';
    
    // Opcional: Limpiar los campos de los formularios o restablecer al tab de login
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
    
    // Opcional: Notificar al usuario
    // alert('Has cerrado sesión correctamente.');
}