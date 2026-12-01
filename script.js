/* GROUP 6 CAFETERIA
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
