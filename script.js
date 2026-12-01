// CHECKOUT PAGE

function displayCheckout() {
    const itemsDisplay = document.getElementById("checkoutItems");
    const totalDisplay = document.getElementById("checkoutTotal");

    if (!itemsDisplay || !totalDisplay) return;

    if (cart.length === 0) {
        itemsDisplay.innerHTML = "Your shopping cart is empty.";
        totalDisplay.textContent = "Total: KSh 0";
        return;
    }

    let total = 0;

    itemsDisplay.innerHTML = cart.map(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        return `
            <p>${item.name} × ${item.quantity}
            = KSh ${subtotal}</p>
        `;
    }).join("");

    totalDisplay.textContent = "Total: KSh " + total;
}

// VALIDATE AND PLACE ORDER

const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty. Please add food first.");
            return;
        }

        const name = document.getElementById("customerName").value.trim();
        const phone = document.getElementById("customerPhone").value.trim();

        const phonePattern = /^(07|01)\d{8}$/;

        if (name.length < 2) {
            alert("Please enter your full name.");
            return;
        }

        if (!phonePattern.test(phone)) {
            alert("Enter a valid Kenyan phone number, e.g. 0712345678.");
            return;
        }

        let total = cart.reduce((sum, item) =>
            sum + item.price * item.quantity, 0
        );

        const order = {
            orderNumber: "G6-" + Date.now(),
            customerName: name,
            phone: phone,
            items: [...cart],
            total: total,
            date: new Date().toLocaleString()
        };

        // Save order in browser
        let orders = JSON.parse(
            localStorage.getItem("cafeteriaOrders")
        ) || [];

        orders.push(order);

        localStorage.setItem(
            "cafeteriaOrders",
            JSON.stringify(orders)
        );

        // Clear cart after successful order
        cart = [];
        saveCart();

        document.getElementById("orderConfirmation").innerHTML = `
            <h3>Order Placed Successfully!</h3>
            <p>Thank you, ${name}.</p>
            <p>Your Order Number: ${order.orderNumber}</p>
            <p>Total: KSh ${total}</p>
            <p>Your order has been recorded.</p>
        `;

        checkoutForm.reset();
        displayCheckout();
    });
}

displayCheckout();/* GROUP 6 CAFETERIA
   Main JavaScript File
*/

let allFoods = [];
let selectedCategory = "All";

// Load saved cart
let cart = JSON.parse(
    localStorage.getItem("cafeteriaCart")
) || [];

// LOAD FOOD FROM JSON
async function loadFoods() {
    const container = document.getElementById("foodContainer");

    if (!container) return;

    try {
        const response = await fetch("menu.json");

        if (!response.ok) {
            throw new Error("Could not load menu");
        }

        allFoods = await response.json();

        displayFoods(allFoods);

    } catch (error) {
        container.innerHTML =
            "<p>Unable to load menu. Please try again.</p>";

        console.error(error);
    }
}

// DISPLAY FOOD ITEMS
function displayFoods(foods) {
    const container = document.getElementById("foodContainer");

    if (!container) return;

    if (foods.length === 0) {
        container.innerHTML = "<p>No food items found.</p>";
        return;
    }

    container.innerHTML = foods.map(food => `
        <div class="food-card">

            <img
                src="${food.image}"
                alt="${food.name}"
                loading="lazy"
                onerror="this.src='https://placehold.co/600x400?text=Food+Image'"
            >

            <div class="food-info">

                <h3>${food.name}</h3>

                <p class="food-price">
                    KSh ${food.price}
                </p>

                <button
                    class="add-btn"
                    onclick="addToCart(${food.id})">
                    Add to Cart
                </button>

            </div>
        </div>
    `).join("");
}

// SEARCH FOOD
const searchInput = document.getElementById("searchInput");

if (searchInput) {
    searchInput.addEventListener("input", function() {
        const searchText = this.value.toLowerCase();

        const filteredFoods = allFoods.filter(food =>
            food.name.toLowerCase().includes(searchText) &&
            (selectedCategory === "All" ||
             food.category === selectedCategory)
        );

        displayFoods(filteredFoods);
    });
}

// FILTER FOOD BY CATEGORY
function filterFood(category) {
    selectedCategory = category;

    const searchText = searchInput
        ? searchInput.value.toLowerCase()
        : "";

    const filteredFoods = allFoods.filter(food =>
        food.name.toLowerCase().includes(searchText) &&
        (category === "All" || food.category === category)
    );

    displayFoods(filteredFoods);
}

// ADD FOOD TO CART
function addToCart(foodId) {
    const food = allFoods.find(item => item.id === foodId);

    if (!food) return;

    const existingItem = cart.find(
        item => item.id === foodId
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: food.id,
            name: food.name,
            price: food.price,
            image: food.image,
            quantity: 1
        });
    }

    saveCart();

    alert(food.name + " added to your cart!");
}

// SAVE CART
function saveCart() {
    localStorage.setItem(
        "cafeteriaCart",
        JSON.stringify(cart)
    );
}

// START THE WEBSITE
loadFoods();
