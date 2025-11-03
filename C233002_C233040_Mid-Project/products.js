const products = {
    "product-1": { name: "Pelestine Home Jersey", basePrice: 100, discount: 40 },
    "product-2": { name: "Argentina Home Jersey", basePrice: 120, discount: 30 },
    "product-3": { name: "Inter Milan Home Jersey", basePrice: 90, discount: 20 },
    "product-4": { name: "FC Barcelona Home Jersey", basePrice: 110, discount: 20 },
    "product-5": { name: "Portugal Home Jersey", basePrice: 95, discount: 0 },
    "product-6": { name: "France Home Jersey", basePrice: 100, discount: 0 },
    "product-7": { name: "Real Madrid Home Jersey", basePrice: 105, discount: 0 },
    "product-8": { name: "Paris SG Home Jersey", basePrice: 95, discount: 0 },
    "product-9": { name: "Croasia Away Jersey", basePrice: 85, discount: 0 },
};

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || {};
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function getPriceFromCard(card) {
    const priceText = card.querySelector('.price').textContent.trim();
    return parseFloat(priceText.replace('$', '').trim());
}

// Function to get current price for a product
function getCurrentPrice(productId) {
    const cart = getCart();
    // If product is in cart, return its locked price
    if (cart[productId]) {
        return cart[productId].price;
    }
    // Otherwise return current price from price updates
    const currentPrices = JSON.parse(localStorage.getItem('currentPrices')) || {};
    return currentPrices[productId] || products[productId].basePrice;
}

// Function to fetch current exchange rate and update prices
async function updatePrices() {
    try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const data = await response.json();
        const rate = data.rates.EUR;
        
        const cart = getCart(); // Get current cart to check which items to skip
        const updatedPrices = {};
        
        for (const [id, product] of Object.entries(products)) {
            // Skip price update for products in cart
            if (cart[id]) {
                updatedPrices[id] = getCurrentPrice(id); // Keep the locked price
            } else {
                // Update price only for products not in cart
                const variationFactor = rate * (0.9 + Math.random() * 0.2);
                updatedPrices[id] = product.basePrice * variationFactor;
            }
        }
        
        localStorage.setItem('currentPrices', JSON.stringify(updatedPrices));
        updatePriceDisplay(updatedPrices);
        return updatedPrices;
    } catch (error) {
        console.error('Error updating prices:', error);
        const fallbackPrices = {};
        const cart = getCart();
        
        for (const [id, product] of Object.entries(products)) {
            fallbackPrices[id] = cart[id] ? getCurrentPrice(id) : product.basePrice;
        }
        return fallbackPrices;
    }
}

// Function to update price display in UI
function updatePriceDisplay(prices) {
    document.querySelectorAll('.card').forEach(card => {
        const productId = card.querySelector('.add-btn').getAttribute('data-id');
        const priceElement = card.querySelector('.price');
        if (priceElement) {
            const price = prices[productId];
            priceElement.textContent = `$${price.toFixed(2)}`;
        }
    });
}

// Function to update remove button visibility
function updateRemoveButtonVisibility() {
    const cart = getCart();
    // First, hide all remove buttons completely
    document.querySelectorAll('.remove-btn').forEach(button => {
        button.style.display = 'none';
    });
    
    // Then, show remove buttons only for products in cart
    Object.keys(cart).forEach(productId => {
        const removeBtn = document.querySelector(`.remove-btn[data-id="${productId}"]`);
        if (removeBtn) {
            removeBtn.style.display = 'block';
        }
    });
}

// Modify addToCart to ensure price is locked when adding to cart
function addToCart(productId, card) {
    const cart = getCart();
    const productData = products[productId];
    const currentPrice = getCurrentPrice(productId);

    if (!productData) {
        console.error(`Product ID ${productId} not found`);
        return;
    }

    if (!cart[productId]) {
        cart[productId] = {
            name: productData.name,
            price: currentPrice, // Price gets locked here
            discount: productData.discount,
            quantity: 1
        };
    } else {
        cart[productId].quantity += 1;
        // Price remains locked, no need to update it
    }

    saveCart(cart);
    updateRemoveButtonVisibility();
    updatePriceDisplay(JSON.parse(localStorage.getItem('currentPrices')) || {});
    console.log(`Added ${productData.name} to cart.`);
}

// Modify removeFromCart to update price display after removal
function removeFromCart(productId, card) {
    const cart = getCart();

    if (!cart[productId]) return;

    if (cart[productId].quantity > 1) {
        cart[productId].quantity -= 1;
    } else {
        delete cart[productId];
    }

    saveCart(cart);
    updateRemoveButtonVisibility();
    
    // After removing, trigger a price update to show current market price
    updatePrices().then(() => {
        console.log(`Removed 1 item of ${productId} from cart.`);
    });
}

// Add to cart using 'add-btn'
document.querySelectorAll('.add-btn').forEach(button => {
    button.addEventListener('click', function () {
        const productId = button.getAttribute('data-id');
        const card = button.closest('.card');
        addToCart(productId, card);
    });
});

// Remove from cart using 'remove-btn'
document.querySelectorAll('.remove-btn').forEach(button => {
    button.addEventListener('click', function () {
        const productId = button.getAttribute('data-id');
        const card = button.closest('.card');
        removeFromCart(productId, card);
        // Removed location.reload() to prevent page refresh
    });
});

// Function to handle star ratings
function initStarRatings() {
    document.querySelectorAll('.rating input').forEach(star => {
        star.addEventListener('click', function() {
            const rating = this.getAttribute('aria-label');
            const productName = this.closest('.card-body').querySelector('.card-title').textContent;
            alert(`You rated ${productName} with ${rating}`);
        });
    });
}

// Initialize prices and button visibility when the script loads
updatePrices().then(() => {
    updateRemoveButtonVisibility(); // Initial button visibility setup
    initStarRatings(); // Initialize star rating functionality
    // Update prices every 5 minutes
    setInterval(updatePrices, 300000);
});
