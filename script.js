document.addEventListener("DOMContentLoaded", function () {
    const menuContainer = document.getElementById("menuItems");
    const searchInput = document.getElementById("searchInput");

    let allFoods = [];

    // Display cart item count
    function updateCartCount() {
        const cart = JSON.parse(
            localStorage.getItem("cafeteriaCart") || "[]"
        );

        const count = cart.reduce(
            (total, item) => total + (Number(item.quantity) || 1),
            0
        );

        document.querySelectorAll(".cart-count").forEach(element => {
            element.textContent = count;
        });
    }

    // Display food items
    function displayFoods(foods) {
        if (!menuContainer) return;

        if (!foods.length) {
            menuContainer.innerHTML = "<p>No food items found.</p>";
            return;
        }

        menuContainer.innerHTML = foods.map(food => `
            <div class="food-card">
                <div class="food-image">
                    <img
                        src="${food.image}"
                        alt="${food.name}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='https://placehold.co/500x350?text=Food+Image';"
                    >
                </div>

                <div class="food-details">
                    <h3>${food.name}</h3>
                    <p>${food.category || "Food"}</p>
                    <p class="food-price">KSh ${food.price}</p>

                    <button
                        class="add-cart-button"
                        data-food-id="${food.id}"
                        type="button"
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        `).join("");
    }

    // Add food to cart
    function addToCart(foodId) {
        const food = allFoods.find(
            item => String(item.id) === String(foodId)
        );

        if (!food) return;

        let cart = JSON.parse(
            localStorage.getItem("cafeteriaCart") || "[]"
        );

        const existingItem = cart.find(
            item => String(item.id) === String(food.id)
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

    // Handle Add to Cart clicks
    if (menuContainer) {
        menuContainer.addEventListener("click", function (event) {
            const button = event.target.closest(".add-cart-button");

            if (button) {
                addToCart(button.dataset.foodId);
            }
        });
    }

    // Search food
    if (searchInput) {
        searchInput.addEventListener("input", function () {
            const searchTerm = searchInput.value.toLowerCase().trim();

            const filteredFoods = allFoods.filter(food =>
                food.name.toLowerCase().includes(searchTerm) ||
                (food.category || "").toLowerCase().includes(searchTerm)
            );

            displayFoods(filteredFoods);
        });
    }

    // Load food data
    async function loadFoods() {
        if (!menuContainer) return;

        try {
            menuContainer.innerHTML = "<p>Loading delicious meals...</p>";

            const response = await fetch("./menu.json", {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Could not find menu.json. Error: " + response.status);
            }

            const foods = await response.json();

            if (!Array.isArray(foods)) {
                throw new Error("The menu data is not a valid food list.");
            }

            allFoods = foods;

            displayFoods(allFoods);

        } catch (error) {
            console.error("Menu loading error:", error);

            menuContainer.innerHTML = `
                <p style="color:red; text-align:center;">
                    Unable to load the menu: ${error.message}
                </p>
            `;
        }
    }

    updateCartCount();
    loadFoods();
});
