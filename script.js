// DailyMart POS System

const $ = (id) => document.getElementById(id);

const money = (value) => "Rs. " + Number(value).toFixed(2);

const safe = (value) => String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[ch]));

// Default Products
const defaultProducts = [
    { id: 1, name: "Rice", price: 250, stock: 20 },
    { id: 2, name: "Milk", price: 300, stock: 15 },
    { id: 3, name: "Sugar", price: 220, stock: 25 },
    { id: 4, name: "Bread", price: 180, stock: 10 }
];

// Load Data
function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        return fallback;
    }
}

let products = loadData("dailyMartProducts", defaultProducts);
let customers = loadData("dailyMartCustomers", []);
let orders = loadData("dailyMartOrders", []);

let cart = [];

let editingCustomerId = null;
let editingProductId = null;

let nextProductId =
    Math.max(0, ...products.map(p => Number(p.id) || 0)) + 1;

let nextCustomerId =
    Math.max(0, ...customers.map(c => Number(c.id) || 0)) + 1;

let nextOrderId =
    Math.max(0, ...orders.map(o => Number(o.id) || 0)) + 1;

// Save Data
function saveData() {
    localStorage.setItem(
        "dailyMartProducts",
        JSON.stringify(products)
    );

    localStorage.setItem(
        "dailyMartCustomers",
        JSON.stringify(customers)
    );

    localStorage.setItem(
        "dailyMartOrders",
        JSON.stringify(orders)
    );
}


// =================================
// CUSTOMER MANAGEMENT - CRUD
// =================================

$("customerForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = $("customerName").value.trim();

    if (!name) {
        alert("Please enter a customer name.");
        return;
    }

    if (editingCustomerId !== null) {

        const customer = customers.find(
            c => c.id === editingCustomerId
        );

        if (customer) {
            customer.name = name;
        }

    } else {

        customers.push({
            id: nextCustomerId++,
            name: name
        });

    }

    resetCustomerForm();

    saveData();

    renderCustomers();
    renderCustomerOptions();
    renderOrders();

});


function editCustomer(id) {

    const customer = customers.find(c => c.id === id);

    if (!customer) return;

    editingCustomerId = id;

    $("customerName").value = customer.name;

    $("customerSubmit").textContent = "Update Customer";

    $("cancelCustomerEdit").classList.remove("hidden");

    $("customerName").focus();

}


function deleteCustomer(id) {

    if (!confirm("Delete this customer?")) return;

    customers = customers.filter(c => c.id !== id);

    saveData();

    renderCustomers();
    renderCustomerOptions();

}


function resetCustomerForm() {

    editingCustomerId = null;

    $("customerForm").reset();

    $("customerSubmit").textContent = "Add Customer";

    $("cancelCustomerEdit").classList.add("hidden");

}


$("cancelCustomerEdit").addEventListener(
    "click",
    resetCustomerForm
);


// =================================
// PRODUCT MANAGEMENT - CRUD
// =================================

$("productForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = $("productName").value.trim();

    const price = Number($("productPrice").value);

    const stock = Number($("productStock").value);

    if (
        !name ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isInteger(stock) ||
        stock < 0
    ) {

        alert("Please enter valid product details.");

        return;
    }

    if (editingProductId !== null) {

        const product = products.find(
            p => p.id === editingProductId
        );

        if (product) {

            product.name = name;
            product.price = price;
            product.stock = stock;

        }

    } else {

        products.push({

            id: nextProductId++,
            name: name,
            price: price,
            stock: stock

        });

    }

    resetProductForm();

    saveData();

    renderAll();

});


function editProduct(id) {

    const product = products.find(p => p.id === id);

    if (!product) return;

    editingProductId = id;

    $("productName").value = product.name;

    $("productPrice").value = product.price;

    $("productStock").value = product.stock;

    $("productSubmit").textContent = "Update Product";

    $("cancelProductEdit").classList.remove("hidden");

    $("productName").focus();

}


function deleteProduct(id) {

    if (cart.some(item => item.id === id)) {

        alert("Remove this product from the cart before deleting it.");

        return;
    }

    if (!confirm("Delete this product?")) return;

    products = products.filter(p => p.id !== id);

    saveData();

    renderAll();

}


function resetProductForm() {

    editingProductId = null;

    $("productForm").reset();

    $("productSubmit").textContent = "Add Product";

    $("cancelProductEdit").classList.add("hidden");

}


$("cancelProductEdit").addEventListener(
    "click",
    resetProductForm
);


// =================================
// CUSTOMER DISPLAY
// =================================

function renderCustomers() {

    $("customers").innerHTML = customers.length

        ? customers.map(c => `

            <div class="item">

                <div class="item-main">

                    <strong>${safe(c.name)}</strong>

                    <span>Customer #${c.id}</span>

                </div>

                <div class="item-actions">

                    <button
                        class="edit"
                        onclick="editCustomer(${c.id})">
                        Edit
                    </button>

                    <button
                        class="delete"
                        onclick="deleteCustomer(${c.id})">
                        Delete
                    </button>

                </div>

            </div>

        `).join("")

        : '<p class="empty">No customers added yet.</p>';

}


function renderCustomerOptions() {

    const selected = $("checkoutCustomer").value;

    $("checkoutCustomer").innerHTML =

        '<option value="">Select a customer</option>' +

        customers.map(c => `

            <option value="${c.id}">
                ${safe(c.name)}
            </option>

        `).join("");

    if (customers.some(c => String(c.id) === selected)) {

        $("checkoutCustomer").value = selected;

    }

}


// =================================
// PRODUCT DISPLAY
// =================================

function renderProducts() {

    $("products").innerHTML = products.length

        ? products.map(p => `

            <div class="item">

                <div class="item-main">

                    <strong>${safe(p.name)}</strong>

                    <span>
                        ${money(p.price)} |
                        Stock: ${p.stock}
                    </span>

                </div>

                <div class="item-actions">

                    <button
                        class="edit"
                        onclick="editProduct(${p.id})">
                        Edit
                    </button>

                    <button
                        class="delete"
                        onclick="deleteProduct(${p.id})">
                        Delete
                    </button>

                </div>

            </div>

        `).join("")

        : '<p class="empty">No products added yet.</p>';

    renderAvailableProducts();

}


function renderAvailableProducts() {

    const search = $("productSearch").value
        .trim()
        .toLowerCase();

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search)
    );

    $("productList").innerHTML = filtered.length

        ? filtered.map(p => `

            <div class="item">

                <div class="item-main">

                    <strong>${safe(p.name)}</strong>

                    <span>
                        ${money(p.price)} |
                        Stock: ${p.stock}
                    </span>

                </div>

                <button
                    onclick="addToCart(${p.id})"
                    ${p.stock === 0 ? "disabled" : ""}>

                    ${p.stock === 0 ? "Out of Stock" : "Add to Cart"}

                </button>

            </div>

        `).join("")

        : '<p class="empty">No matching products found.</p>';

}


$("productSearch").addEventListener(
    "input",
    renderAvailableProducts
);


// =================================
// SHOPPING CART
// =================================

function addToCart(id) {

    const product = products.find(p => p.id === id);

    if (!product) return;

    const cartItem = cart.find(item => item.id === id);

    const currentQuantity = cartItem
        ? cartItem.quantity
        : 0;

    if (currentQuantity >= product.stock) {

        alert("Not enough stock available.");

        return;
    }

    if (cartItem) {

        cartItem.quantity++;

    } else {

        cart.push({

            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1

        });

    }

    renderCart();

}


function changeQuantity(id, change) {

    const item = cart.find(i => i.id === id);

    const product = products.find(p => p.id === id);

    if (!item || !product) return;

    const newQuantity = item.quantity + change;

    if (newQuantity <= 0) {

        cart = cart.filter(i => i.id !== id);

    } else if (newQuantity > product.stock) {

        alert("Not enough stock available.");

        return;

    } else {

        item.quantity = newQuantity;

    }

    renderCart();

}


function removeCartItem(id) {

    cart = cart.filter(item => item.id !== id);

    renderCart();

}


// =================================
// BILL CALCULATION
// =================================

function calculateBill() {

    const subtotal = cart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity,
        0
    );

    const rate = Number($("taxRate").value);

    const validRate =
        Number.isFinite(rate) && rate >= 0 && rate <= 100
            ? rate
            : 0;

    const tax = subtotal * validRate / 100;

    return {

        subtotal: subtotal,
        rate: validRate,
        tax: tax,
        total: subtotal + tax

    };

}


function renderCart() {

    $("cart").innerHTML = cart.length

        ? cart.map(item => `

            <div class="item">

                <div class="item-main">

                    <strong>${safe(item.name)}</strong>

                    <span>
                        ${money(item.price * item.quantity)}
                    </span>

                </div>

                <div class="item-actions">

                    <button
                        class="secondary"
                        onclick="changeQuantity(${item.id}, -1)">
                        −
                    </button>

                    <strong>${item.quantity}</strong>

                    <button
                        class="secondary"
                        onclick="changeQuantity(${item.id}, 1)">
                        +
                    </button>

                    <button
                        class="delete"
                        onclick="removeCartItem(${item.id})">
                        Remove
                    </button>

                </div>

            </div>

        `).join("")

        : '<p class="empty">Cart is empty.</p>';

    const bill = calculateBill();

    $("subtotal").textContent = money(bill.subtotal);

    $("taxAmount").textContent = money(bill.tax);

    $("total").textContent = money(bill.total);

}


$("taxRate").addEventListener("input", renderCart);


// =================================
// CHECKOUT
// =================================

$("checkoutButton").addEventListener(
    "click",
    checkout
);


function checkout() {

    const customerId = Number(
        $("checkoutCustomer").value
    );

    const customer = customers.find(
        c => c.id === customerId
    );

    if (!customer) {

        alert("Please add and select a customer.");

        return;
    }

    if (cart.length === 0) {

        alert("Please add products to the cart.");

        return;
    }

    const taxRate = Number($("taxRate").value);

    if (
        !Number.isFinite(taxRate) ||
        taxRate < 0 ||
        taxRate > 100
    ) {

        alert("Tax rate must be between 0 and 100.");

        return;
    }

    for (const item of cart) {

        const product = products.find(
            p => p.id === item.id
        );

        if (!product || product.stock < item.quantity) {

            alert("Insufficient stock for " + item.name);

            return;
        }

    }

    const bill = calculateBill();

    const orderItems = cart.map(item => ({ ...item }));

    // Reduce stock after sale
    orderItems.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );

        product.stock -= item.quantity;

    });

    const order = {

        id: nextOrderId++,

        customerId: customerId,

        customerName: customer.name,

        items: orderItems,

        subtotal: bill.subtotal,

        taxRate: bill.rate,

        tax: bill.tax,

        total: bill.total,

        date: new Date().toLocaleString()

    };

    orders.push(order);

    cart = [];

    saveData();

    showReceipt(order);

    renderAll();

    renderOrders();

    renderCart();

}


// =================================
// RECEIPT GENERATION
// =================================

function showReceipt(order) {

    $("receipt").innerHTML = `

        <div class="receipt-box">

            <h3>DAILYMART RECEIPT</h3>

            <p>

                <strong>Order:</strong>
                #${order.id}

                <br>

                <strong>Date:</strong>
                ${safe(order.date)}

                <br>

                <strong>Customer:</strong>
                ${safe(order.customerName)}

            </p>

            <hr>

            ${order.items.map(item => `

                <div class="receipt-row">

                    <span>
                        ${safe(item.name)} × ${item.quantity}
                    </span>

                    <span>
                        ${money(item.price * item.quantity)}
                    </span>

                </div>

            `).join("")}

            <hr>

            <div class="receipt-row">

                <span>Subtotal</span>

                <strong>
                    ${money(order.subtotal)}
                </strong>

            </div>

            <div class="receipt-row">

                <span>Tax (${order.taxRate}%)</span>

                <strong>
                    ${money(order.tax)}
                </strong>

            </div>

            <div class="receipt-row">

                <strong>Final Total</strong>

                <strong>
                    ${money(order.total)}
                </strong>

            </div>

            <p class="thank-you">
                Thank you! Come again.
            </p>

            <button onclick="window.print()">
                Print Receipt
            </button>

        </div>

    `;

}


// =================================
// ORDER MANAGEMENT - CRUD
// =================================

function renderOrders() {

    $("orders").innerHTML = orders.length

        ? orders.map(order => `

            <div class="item">

                <strong>Order #${order.id}</strong>

                <br>

                Customer:
                ${safe(order.customerName)}

                <br>

                Date:
                ${safe(order.date)}

                <br>

                Items:
                ${order.items.map(item =>
                    `${safe(item.name)} × ${item.quantity}`
                ).join(", ")}

                <br>

                Total:
                <strong>${money(order.total)}</strong>

                <div class="item-actions">

                    <button
                        class="edit"
                        onclick="editOrder(${order.id})">
                        Edit Order
                    </button>

                    <button
                        class="secondary"
                        onclick="viewOrder(${order.id})">
                        View Receipt
                    </button>

                    <button
                        class="delete"
                        onclick="deleteOrder(${order.id})">
                        Delete
                    </button>

                </div>

            </div>

        `).join("")

        : '<p class="empty">No orders have been completed yet.</p>';

}


// Edit Order
function editOrder(id) {

    const order = orders.find(o => o.id === id);

    if (!order) return;

    const customerNames = customers.map(
        c => `${c.id}: ${c.name}`
    ).join("\n");

    const customerPrompt = prompt(
        "Enter the new customer ID, or leave blank to keep current customer.\n" +
        customerNames,
        String(order.customerId)
    );

    if (customerPrompt === null) return;

    let newCustomerId = order.customerId;

    let newCustomerName = order.customerName;

    if (customerPrompt.trim() !== "") {

        newCustomerId = Number(customerPrompt);

        const selectedCustomer = customers.find(
            c => c.id === newCustomerId
        );

        if (!selectedCustomer) {

            alert("Customer ID does not exist.");

            return;
        }

        newCustomerName = selectedCustomer.name;

    }

    const updatedItems = [];

    for (const oldItem of order.items) {

        const answer = prompt(
            `Quantity for ${oldItem.name} (0 to remove):`,
            String(oldItem.quantity)
        );

        if (answer === null) return;

        const quantity = Number(answer);

        if (!Number.isInteger(quantity) || quantity < 0) {

            alert("Enter a valid quantity.");

            return;
        }

        if (quantity > 0) {

            updatedItems.push({
                ...oldItem,
                quantity: quantity
            });

        }

    }

    if (updatedItems.length === 0) {

        alert("Order must contain at least one product.");

        return;
    }

    // Temporarily restore old stock
    order.items.forEach(oldItem => {

        const product = products.find(
            p => p.id === oldItem.id
        );

        if (product) {

            product.stock += oldItem.quantity;

        }

    });

    // Check updated stock
    for (const item of updatedItems) {

        const product = products.find(
            p => p.id === item.id
        );

        if (!product || product.stock < item.quantity) {

            order.items.forEach(oldItem => {

                const oldProduct = products.find(
                    p => p.id === oldItem.id
                );

                if (oldProduct) {

                    oldProduct.stock -= oldItem.quantity;

                }

            });

            alert("Not enough stock. Order was not changed.");

            return;
        }

    }

    // Apply new quantities
    updatedItems.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );

        product.stock -= item.quantity;

        item.name = product.name;

        item.price = product.price;

    });

    const subtotal = updatedItems.reduce(
        (sum, item) =>
            sum + item.price * item.quantity,
        0
    );

    const tax = subtotal * order.taxRate / 100;

    order.customerId = newCustomerId;

    order.customerName = newCustomerName;

    order.items = updatedItems;

    order.subtotal = subtotal;

    order.tax = tax;

    order.total = subtotal + tax;

    order.date = new Date().toLocaleString() + " (edited)";

    saveData();

    renderAll();

    renderOrders();

    showReceipt(order);

}


// View Order Receipt
function viewOrder(id) {

    const order = orders.find(o => o.id === id);

    if (order) {

        showReceipt(order);

    }

}


// Delete Order
function deleteOrder(id) {

    const order = orders.find(o => o.id === id);

    if (!order) return;

    if (!confirm(
        "Delete this order and return sold quantities to stock?"
    )) return;

    // Return sold products to stock
    order.items.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );

        if (product) {

            product.stock += item.quantity;

        }

    });

    orders = orders.filter(o => o.id !== id);

    saveData();

    renderAll();

    renderOrders();

}


// =================================
// INITIAL DISPLAY
// =================================

function renderAll() {

    renderProducts();

    renderCart();

}

renderCustomers();

renderCustomerOptions();

renderAll();

renderOrders();