
let products = [
    {id: 1, name: "Rice", price: 250, stock: 20},
    {id: 2, name: "Milk", price: 300, stock: 15},
    {id: 3, name: "Sugar", price: 220, stock: 25},
    {id: 4, name: "Bread", price: 180, stock: 10}
];

let customers = [];
let cart = [];
let orders = [];
let nextId = 5;

function addProduct() {
    let name = document.getElementById("productName").value;
    let price = Number(document.getElementById("productPrice").value);
    let stock = Number(document.getElementById("productStock").value);

    if (name.trim() === "" || price <= 0 || stock <= 0) {
        alert("Please enter valid product details!");
        return;
    }

    products.push({
        id: nextId++,
        name: name,
        price: price,
        stock: stock
    });

    document.getElementById("productName").value = "";
    document.getElementById("productPrice").value = "";
    document.getElementById("productStock").value = "";

    displayAll();
}

function displayProducts() {
    let output = "";

    products.forEach(function(p) {
        output += `
            <div class="item">
                ${p.name} - Rs. ${p.price}
                | Stock: ${p.stock}
                <button onclick="addToCart(${p.id})">Add to Cart</button>
            </div>
        `;
    });

    document.getElementById("productList").innerHTML = output;
}

function manageProducts() {
    let output = "";

    products.forEach(function(p) {
        output += `
            <div class="item">
                ${p.name} - Rs. ${p.price}
                <button class="edit" onclick="editProduct(${p.id})">Edit</button>
                <button class="delete" onclick="deleteProduct(${p.id})">Delete</button>
            </div>
        `;
    });

    document.getElementById("products").innerHTML = output;
}

function editProduct(id) {
    let p = products.find(function(item) {
        return item.id === id;
    });

    let name = prompt("Enter new product name:", p.name);
    if (name === null) return;

    let price = Number(prompt("Enter new price:", p.price));
    let stock = Number(prompt("Enter new stock:", p.stock));

    if (name.trim() === "" || price <= 0 || stock < 0 ||
        !Number.isFinite(price) || !Number.isFinite(stock)) {
        alert("Invalid details!");
        return;
    }

    p.name = name;
    p.price = price;
    p.stock = stock;

    displayAll();
}

function deleteProduct(id) {
    products = products.filter(function(p) {
        return p.id !== id;
    });

    cart = cart.filter(function(item) {
        return item.id !== id;
    });

    displayAll();
}

function addToCart(id) {
    let p = products.find(function(item) {
        return item.id === id;
    });

    let existing = cart.find(function(item) {
        return item.id === id;
    });

    let quantity = existing ? existing.quantity : 0;

    if (quantity >= p.stock) {
        alert("Not enough stock!");
        return;
    }

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: p.id,
            name: p.name,
            price: p.price,
            quantity: 1
        });
    }

    displayCart();
}

function removeCart(id) {
    cart = cart.filter(function(item) {
        return item.id !== id;
    });

    displayCart();
}

function displayCart() {
    let output = "";
    let total = 0;

    cart.forEach(function(item) {
        let subtotal = item.price * item.quantity;
        total += subtotal;

        output += `
            <div class="item">
                ${item.name} x ${item.quantity}
                = Rs. ${subtotal}
                <button class="delete"
                onclick="removeCart(${item.id})">Remove</button>
            </div>
        `;
    });

    document.getElementById("cart").innerHTML =
        output || "Cart is empty";

    document.getElementById("total").innerText =
        "Total: Rs. " + total.toFixed(2);
}

function addCustomer() {
    let name = document.getElementById("customer").value.trim();

    if (name === "") {
        alert("Enter customer name!");
        return;
    }

    customers.push(name);

    document.getElementById("customer").value = "";

    displayCustomers();
}

function displayCustomers() {
    let output = "";

    customers.forEach(function(name, index) {
        output += `
            <div class="item">
                ${name}
                <button class="delete"
                onclick="deleteCustomer(${index})">Delete</button>
            </div>
        `;
    });

    document.getElementById("customers").innerHTML = output;
}

function deleteCustomer(index) {
    customers.splice(index, 1);
    displayCustomers();
}

function checkout() {
    let customer = document.getElementById("customer").value.trim();

    if (customer === "" || cart.length === 0) {
        alert("Enter customer name and add products!");
        return;
    }

    let total = 0;
    let details = "";

    cart.forEach(function(item) {
        let p = products.find(function(product) {
            return product.id === item.id;
        });

        if (!p || p.stock < item.quantity) {
            alert("Stock is not enough for " + item.name);
            return;
        }

        total += item.price * item.quantity;

        details += `<p>${item.name} x ${item.quantity} = Rs. ${item.price * item.quantity}</p>`;
    });

    for (let item of cart) {
        let p = products.find(function(product) {
            return product.id === item.id;
        });

        if (!p || p.stock < item.quantity) {
            return;
        }
    }

    cart.forEach(function(item) {
        let p = products.find(function(product) {
            return product.id === item.id;
        });

        p.stock -= item.quantity;
    });

    let order = {
        customer: customer,
        total: total,
        details: details
    };

    orders.push(order);

    document.getElementById("receipt").innerHTML = `
        <h3>DAILYMART RECEIPT</h3>
        <p>Customer: ${customer}</p>
        ${details}
        <hr>
        <h3>Total: Rs. ${total.toFixed(2)}</h3>
        <p>Thank you! Come Again.</p>
        <button onclick="window.print()">Print Receipt</button>
    `;

    cart = [];
    document.getElementById("customer").value = "";

    displayAll();
    displayCustomers();
    displayOrders();
}

function displayOrders() {
    let output = "";

    orders.forEach(function(order, index) {
        output += `
            <div class="item">
                Customer: ${order.customer}
                <br>
                Total: Rs. ${order.total.toFixed(2)}
                <button class="delete"
                onclick="deleteOrder(${index})">Delete</button>
            </div>
        `;
    });

    document.getElementById("orders").innerHTML =
        output || "No orders yet";
}

function deleteOrder(index) {
    orders.splice(index, 1);
    displayOrders();
}

function displayAll() {
    displayProducts();
    manageProducts();
    displayCart();
}

displayAll();
