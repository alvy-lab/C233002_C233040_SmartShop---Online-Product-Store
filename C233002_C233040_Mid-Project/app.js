const SHIPPING_COST_PER_ITEM = 50;
const DELIVERY_CHARGE_THRESHOLD = 500;
const DELIVERY_CHARGE = 100;

document.addEventListener('DOMContentLoaded', async function () {
    // Update prices first
    await updatePrices();
    
    // Only run on pages where add-btn or cart exists
    if (document.querySelector('.add-btn')) {
        initIndexPage();
        updateDisplayPrices();
    }
    if (document.getElementById('cart-qty')) initCartPage();
});

// Function to update displayed prices on the index page
function updateDisplayPrices() {
    document.querySelectorAll('.card').forEach(card => {
        const productId = card.querySelector('.add-btn').getAttribute('data-id');
        const priceElement = card.querySelector('.price');
        if (priceElement) {
            const currentPrice = getCurrentPrice(productId);
            priceElement.textContent = `$${currentPrice.toFixed(2)}`;
        }
    });
}

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || {};
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Helper to get price from the card element directly
function getPriceFromCard(card) {
    const priceText = card.querySelector('.price').textContent.trim();
    return parseFloat(priceText.replace('$', '').trim());
}

function initIndexPage() {
    // Clear previous listeners to prevent multiple attachment
    document.querySelectorAll('.add-btn').forEach(btn => {
        btn.replaceWith(btn.cloneNode(true));
    });
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.replaceWith(btn.cloneNode(true));
    });

    document.querySelectorAll('.add-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const cart = getCart();
            const currentPrice = getCurrentPrice(id);

            if (!cart[id]) {
                cart[id] = {
                    quantity: 1,
                    price: currentPrice
                };
            } else {
                cart[id].quantity += 1;
                // Update price in case it has changed
                cart[id].price = currentPrice;
            }

            saveCart(cart);
        });
    });

    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const cart = getCart();

            if (cart[id]) {
                cart[id].quantity -= 1;
                if (cart[id].quantity <= 0) {
                    delete cart[id];
                }
                saveCart(cart);
            }
        });
    });

    document.querySelectorAll('.rating input').forEach(star => {
        star.addEventListener('click', function () {
            const rating = this.getAttribute('aria-label');
            const productName = this.closest('.card-body').querySelector('.card-title').innerText;
            alert(`You gave ${productName} ${rating} Rating`);
        });
    });
}

function initCartPage() {
    calculateCart();

    document.getElementById('buy-button').addEventListener('click', function (e) {
        e.preventDefault();
        localStorage.removeItem('cart');
        alert("Thanks for Shopping from Jersey Time");
        location.reload();
    });
}

function calculateCart() {
    const cart = getCart();
    let quantity = 0;
    let productPrice = 0;
    let totalDiscount = 0;

    for (const id in cart) {
        const item = cart[id];
        const qty = item.quantity;
        const price = item.price;

        quantity += qty;
        productPrice += price * qty;

        if (products[id] && products[id].discount) {
            totalDiscount += (price * products[id].discount / 100) * qty;
        }
    }

    const shippingCost = quantity * SHIPPING_COST_PER_ITEM;
    const totalPrice = productPrice + shippingCost;
    const deliveryCharge = totalPrice > DELIVERY_CHARGE_THRESHOLD ? DELIVERY_CHARGE : 0;
    const totalPay = totalPrice - totalDiscount + deliveryCharge;

    document.getElementById('cart-qty').innerText = quantity;
    document.getElementById('product-price').innerText = productPrice.toFixed(2);
    document.getElementById('shipping').innerText = shippingCost.toFixed(2);
    document.getElementById('discount').innerText = totalDiscount.toFixed(2);
    document.getElementById('total-price').innerText = totalPrice.toFixed(2);
    document.getElementById('delivery-charge').innerText = deliveryCharge.toFixed(2);
    document.getElementById('total-pay').innerText = totalPay.toFixed(2);
}

// Update prices periodically on the index page
if (document.querySelector('.add-btn')) {
    setInterval(() => {
        updatePrices().then(() => {
            updateDisplayPrices();
        });
    }, 300000); // Every 5 minutes
}
