/* =====================================
   GROUP 6 CAFETERIA ORDERING SYSTEM
   COMPLETE JAVASCRIPT
===================================== */

// STORAGE
let allFoods = [];
let selectedCategory = "All";

let cart = JSON.parse(
    localStorage.getItem("cafeteriaCart") || "[]"
);

// CURRENCY FORMAT
function formatPrice(amount) {
    return "KSh " + Number(amount).toLocaleString("en-KE");
}

// SAVE CART
function saveCart() {
    localStorage.setItem(
        "cafeteriaCart",
        JSON.stringify(cart)
    );

    updateCartCount();
}

function updateCartCount() {
    const cartLink = document.querySelector(
        'nav a[href="cart.html"]'
    );

    if (!cartLink) return;

    let counter = cartLink.querySelector(".cart-count");

    if (!counter) {
        counter = document.createElement("span");
        counter.className = "cart-count";
        cartLink.appendChild(counter);
    }

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    counter.textContent = totalItems;
}

// =====================================
// 1. LOAD FOOD MENU
// =====================================

async function loadFoods() {
    const foodContainer =
        document.getElementById("foodContainer");

    if (!foodContainer) return;

    try {
        foodContainer.innerHTML = "<p>Loading food menu...</p>";

        const response = await fetch("./menu.json");

        if (!response.ok) {
            throw new Error("Could not load menu.json");
        }

        allFoods = await response.json();

        displayFoods(allFoods);

    } catch (error) {
        console.error(error);

        foodContainer.innerHTML =
            "<p>Unable to load food menu. Please refresh the page.</p>";
    }
}

// =====================================
// 2. DISPLAY FOOD ITEMS
// =====================================

function displayFoods(foods) {
    const container =
        document.getElementById("foodContainer");

    if (!container) return;

    if (foods.length === 0) {
        container.innerHTML =
            "<p>No food items found.</p>";
        return;
    }

    container.innerHTML = foods.map(food => `
        <div class="food-card">

            <img
                src="${food.image}"
                alt="${food.name}"
                loading="lazy"
                onerror="this.onerror=null; this.src='https://placehold.co/600x400?text=Food+Image';"
            >

            <h3>${food.name}</h3>

            <p>${formatPrice(food.price)}</p>

            <button onclick="addToCart(${food.id})">
                Add to Cart
            </button>

        </div>
    `).join("");
}

// =====================================
// 3. SEARCH FOOD
// =====================================

function searchFood() {
    const searchInput =
        document.getElementById("searchInput");

    if (!searchInput) return;

    const searchText =
        searchInput.value.toLowerCase().trim();

    const filteredFoods = allFoods.filter(food => {
        const matchesName =
            food.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            food.category === selectedCategory;

        return matchesName && matchesCategory;
    });

    displayFoods(filteredFoods);
}

// =====================================
// 4. FILTER FOOD BY CATEGORY
// =====================================

function filterFood(category) {
    selectedCategory = category;

    const searchInput =
        document.getElementById("searchInput");

    if (searchInput) {
        searchInput.value = "";
    }

    const filteredFoods =
        category === "All"
            ? allFoods
            : allFoods.filter(food =>
                food.category === category
            );

    displayFoods(filteredFoods);
}

// =====================================
// 5. ADD FOOD TO CART
// =====================================

function addToCart(foodId) {
    const food = allFoods.find(
        item => item.id === foodId
    );

    if (!food) return;

    const existingItem = cart.find(
        item => item.id === foodId
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: food.id,
            name: food.name,
            price: food.price,
            quantity: 1
        });
    }

    saveCart();

    alert(food.name + " added to your cart!");

    displayCart();
}

// =====================================
// 6. DISPLAY SHOPPING CART
// =====================================

function displayCart() {
    const cartContainer =
        document.getElementById("cartItems");

    const totalElement =
        document.getElementById("cartTotal");

    if (!cartContainer || !totalElement) return;

    if (cart.length === 0) {
        cartContainer.innerHTML =
            "<p>Your shopping cart is empty.</p>";

        totalElement.textContent = formatPrice(0);
        return;
    }

    let total = 0;

    cartContainer.innerHTML = cart.map(item => {

        const subtotal =
            item.price * item.quantity;

        total += subtotal;

        return `
            <div class="cart-item">

                <div>
                    <h3>${item.name}</h3>
                    <p>${formatPrice(item.price)} each</p>
                    <p>Subtotal: ${formatPrice(subtotal)}</p>
                </div>

                <div>
                    <button onclick="changeQuantity(${item.id}, -1)">
                        -
                    </button>

                    <strong>${item.quantity}</strong>

                    <button onclick="changeQuantity(${item.id}, 1)">
                        +
                    </button>

                    <button onclick="removeFromCart(${item.id})">
                        Remove
                    </button>
                </div>

            </div>
        `;

    }).join("");

    totalElement.textContent = formatPrice(total);
}

// =====================================
// 7. CHANGE FOOD QUANTITY
// =====================================

function changeQuantity(foodId, change) {
    const item = cart.find(
        food => food.id === foodId
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(
            food => food.id !== foodId
        );
    }

    saveCart();
    displayCart();
}

// =====================================
// 8. REMOVE FOOD FROM CART
// =====================================

function removeFromCart(foodId) {
    cart = cart.filter(
        item => item.id !== foodId
    );

    saveCart();
    displayCart();
}

// =====================================
// 9. DISPLAY CHECKOUT SUMMARY
// =====================================

function displayCheckout() {
    const itemsContainer =
        document.getElementById("checkoutItems");

    const totalElement =
        document.getElementById("checkoutTotal");

    if (!itemsContainer || !totalElement) return;

    if (cart.length === 0) {
        itemsContainer.innerHTML =
            "<p>Your cart is empty. Please add food first.</p>";

        totalElement.textContent = formatPrice(0);
        return;
    }

    let total = 0;

    itemsContainer.innerHTML = cart.map(item => {

        const subtotal =
            item.price * item.quantity;

        total += subtotal;

        return `
            <p>
                ${item.name} x ${item.quantity}
                = ${formatPrice(subtotal)}
            </p>
        `;

    }).join("");

    totalElement.textContent = formatPrice(total);
}

// =====================================
// 10. PLACE CUSTOMER ORDER
// =====================================

function setupCheckout() {
    const checkoutForm =
        document.getElementById("checkoutForm");

    if (!checkoutForm) return;

    checkoutForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const customerName =
            document.getElementById("customerName").value.trim();

        const customerPhone =
            document.getElementById("customerPhone").value.trim();

        const confirmation =
            document.getElementById("orderConfirmation");

        if (cart.length === 0) {
            alert("Your cart is empty. Add food before checkout.");
            return;
        }

        if (customerName.length < 2) {
            alert("Please enter a valid customer name.");
            return;
        }

        // Kenyan mobile number validation
        const phonePattern = /^(07|01)\d{8}$/;

        if (!phonePattern.test(customerPhone)) {
            alert("Enter a valid Kenyan phone number, e.g. 0712345678.");
            return;
        }

        const total = cart.reduce(
            (sum, item) =>
                sum + item.price * item.quantity,
            0
        );

        const order = {
            orderNumber: "ORD" + Date.now(),
            customerName: customerName,
            customerPhone: customerPhone,
            items: [...cart],
            total: total,
            orderDate: new Date().toLocaleString()
        };

        // SAVE ORDER
        let orders = JSON.parse(
            localStorage.getItem("cafeteriaOrders") || "[]"
        );

        orders.push(order);

        localStorage.setItem(
            "cafeteriaOrders",
            JSON.stringify(orders)
        );

        // CLEAR CART
        cart = [];
        saveCart();

        // SHOW CONFIRMATION
        if (confirmation) {
            confirmation.style.display = "block";

            confirmation.textContent =
                "Thank you, " + customerName +
                "! Your order " + order.orderNumber +
                " has been placed successfully. Total: " +
                formatPrice(total);
        }

        checkoutForm.reset();

        displayCheckout();

    });
}

// =====================================
// 11. START THE SYSTEM
// =====================================

document.addEventListener("DOMContentLoaded", function() {

    // Load food menu
    loadFoods();

    // Search functionality
    const searchInput =
        document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener(
            "input",
            searchFood
        );
    }

    // Display shopping cart
    displayCart();

    // Display checkout summary
    displayCheckout();

    // Setup checkout form
    setupCheckout();

    // Update shopping cart counter
    updateCartCount();

});

// MAKE FUNCTIONS AVAILABLE TO HTML BUTTONS

window.filterFood = filterFood;
window.addToCart = addToCart;
window.changeQuantity = changeQuantity;
window.removeFromCart = removeFromCart;
