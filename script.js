/* =========================================
   GROUP 6 CAFETERIA
   COMPLETE FOOD MENU AND CART SCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const menuContainer =
        document.getElementById("menuItems") ||
        document.querySelector(".menu-grid") ||
        document.querySelector(".food-grid");

    const searchInput = document.getElementById("searchInput");

    let allFoods = [];

    // Update cart count
    function updateCartCount() {
        const cart = JSON.parse(
            localStorage.getItem("cafeteriaCart") || "[]"
        );

        const count = cart.reduce(
            (total, item) => total + (Number(item.quantity) || 1), 0
        );

        document.querySelectorAll(".cart-count").forEach(element => {
            element.textContent = count;
        });
    }

    // Safely display text
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // Display individual food cards
    function displayFoods(foods) {

        if (!menuContainer) return;

        if (foods.length === 0) {
            menuContainer.innerHTML =
                "<p>No food items found. Try another search.</p>";
            return;
        }

        menuContainer.innerHTML = foods.map(food => {

            const name = escapeHTML(food.name);
            const category = escapeHTML(food.category);
            const image = escapeHTML(food.image);

            return `
                <div class="food-card">

                    <div class="food-image">
                        <img
                            src="${image}"
                            alt="${name}"
                            loading="lazy"
                            onerror="this.onerror=null;this.src='https://placehold.co/500x350?text=Food+Image';"
                        >
                    </div>

                    <div class="food-details">

                        <h3>${name}</h3>

                        <p class="food-category">
                            ${category}
                        </p>

                        <p class="food-price">
                            KSh ${Number(food.price).toLocaleString()}
                        </p>

                        <button
                            class="add-cart-button"
                            data-food-id="${Number(food.id)}"
                        >
                            Add to Cart
                        </button>

                    </div>

                </div>
            `;
        }).join("");
    }

    // Add food to cart
    function addToCart(foodId) {

        const food = allFoods.find(
            item => Number(item.id) === Number(foodId)
        );

        if (!food) return;

        let cart = JSON.parse(
            localStorage.getItem("cafeteriaCart") || "[]"
        );

        const existingItem = cart.find(
            item => Number(item.id) === Number(food.id)
        );

        if (existingItem) {
            existingItem.quantity =
                (Number(existingItem.quantity) || 1) + 1;
        } else {
            cart.push({
                id: food.id,
                name: food.name,
                price: Number(food.price),
                image: food.image,
                category: food.category,
                quantity: 1
            });
        }

        localStorage.setItem(
            "cafeteriaCart",
            JSON.stringify(cart)
        );

        updateCartCount();

        alert(food.name + " added to your cart!");
    }

    // Handle Add to Cart buttons
    if (menuContainer) {
        menuContainer.addEventListener("click", function(event) {
            const button = event.target.closest(".add-cart-button");

            if (button) {
                addToCart(button.dataset.foodId);
            }
        });
    }

    // Search food
    function searchFoods() {

        if (!searchInput) return;

        const searchTerm = searchInput.value.toLowerCase().trim();

        const filteredFoods = allFoods.filter(food =>
            food.name.toLowerCase().includes(searchTerm) ||
            food.category.toLowerCase().includes(searchTerm)
        );

        displayFoods(filteredFoods);
    }

    if (searchInput) {
        searchInput.addEventListener("input", searchFoods);
    }

    // Load menu from JSON
    async function loadFoods() {

        if (!menuContainer) return;

        menuContainer.innerHTML = "<p>Loading cafeteria menu...</p>";

        try {

            const response = await fetch("menu.json");

            if (!response.ok) {
                throw new Error("Unable to load menu.json");
            }

            allFoods = await response.json();

            displayFoods(allFoods);

        } catch (error) {

            console.error("Menu loading error:", error);

            menuContainer.innerHTML =
                "<p>Unable to load the menu. Please refresh the page.</p>";
        }
    }

    // Start the menu
    updateCartCount();
    loadFoods();

});
