/* =========================================
   Kirana Store Inventory Management
   ========================================= */

// ---------- 1. Settings and data ----------

// Name under which data is saved in the browser
const STORAGE_KEY = "kiranaInventory";

// A product is "Low Stock" when its quantity is below this number
const LOW_STOCK_LIMIT = 5;

// Shown only on the very first visit
const sampleProducts = [
  { id: 1, name: "Rice", price: 60, quantity: 20 },
  { id: 2, name: "Sugar", price: 45, quantity: 3 },
  { id: 3, name: "Wheat Flour", price: 50, quantity: 15 },
  { id: 4, name: "Cooking Oil", price: 140, quantity: 4 },
  { id: 5, name: "Tea", price: 120, quantity: 10 }
];

// All products currently in the store
let products = [];

// id of the product being edited (null means we are adding a new one)
let editingId = null;

// Used to hide the toast message after a few seconds
let toastTimer;


// ---------- 2. HTML elements ----------

const productForm = document.getElementById("product-form");
const formTitle = document.getElementById("form-title");
const nameInput = document.getElementById("product-name");
const priceInput = document.getElementById("product-price");
const quantityInput = document.getElementById("product-quantity");
const nameError = document.getElementById("name-error");
const priceError = document.getElementById("price-error");
const quantityError = document.getElementById("quantity-error");
const submitButton = document.getElementById("submit-button");
const cancelButton = document.getElementById("cancel-button");
const searchInput = document.getElementById("search-input");
const exportButton = document.getElementById("export-button");
const productList = document.getElementById("product-list");
const emptyMessage = document.getElementById("empty-message");
const toast = document.getElementById("toast");


// ---------- 3. localStorage ----------

function loadProducts() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    // null means nothing has ever been saved (first visit)
    if (savedData === null) {
      products = sampleProducts.slice(); // slice() makes a copy
      saveProducts();
      return;
    }

    products = JSON.parse(savedData);

    // Safety check: the saved data must be a list
    if (!Array.isArray(products)) {
      products = [];
    }
  } catch (error) {
    // Runs if storage is blocked or the saved data is damaged
    products = [];
    showToast("Could not load saved inventory.");
  }
}

// Returns true if saving worked, false if it failed
function saveProducts() {
  try {
    // localStorage only stores text, so we convert the array to JSON
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return true;
  } catch (error) {
    showToast("Warning: your browser could not save the data.");
    return false;
  }
}


// ---------- 4. Helper functions ----------

// 1234.5 becomes ₹1,234.50 (Indian number format)
function formatPrice(price) {
  return price.toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

function isLowStock(product) {
  return product.quantity < LOW_STOCK_LIMIT;
}

function getStockStatus(product) {
  if (isLowStock(product)) {
    return "Low Stock";
  }
  return "In Stock";
}

// Finds one product using its id
function findProduct(id) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      return products[i];
    }
  }
  return null;
}

// Shows a short message at the bottom of the screen
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 3000);
}


// ---------- 5. Show data on the page ----------

function updateDashboard() {
  let totalQuantity = 0;
  let lowStockCount = 0;

  for (let i = 0; i < products.length; i++) {
    totalQuantity = totalQuantity + products[i].quantity;

    if (isLowStock(products[i])) {
      lowStockCount++;
    }
  }

  document.getElementById("total-products").textContent = products.length;
  document.getElementById("total-quantity").textContent = totalQuantity.toLocaleString("en-IN");
  document.getElementById("low-stock-count").textContent = lowStockCount;
}

// Creates one table cell.
// textContent is used so a product name is never treated as HTML.
function createCell(text, label) {
  const cell = document.createElement("td");
  cell.textContent = text;
  cell.setAttribute("data-label", label); // used by the mobile layout
  return cell;
}

function createButton(text, style, productName, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = "btn " + style;
  button.setAttribute("aria-label", text + " " + productName);
  button.addEventListener("click", onClick);
  return button;
}

// Creates one table row for a product
function createRow(product) {
  const row = document.createElement("tr");

  const nameCell = createCell(product.name, "Product");
  nameCell.className = "product-name";

  const priceCell = createCell(formatPrice(product.price), "Price");
  const quantityCell = createCell(product.quantity.toLocaleString("en-IN"), "Quantity");

  // Stock status badge
  const statusCell = createCell("", "Status");
  const badge = document.createElement("span");
  badge.textContent = getStockStatus(product);

  if (isLowStock(product)) {
    row.className = "low-stock";
    badge.className = "badge badge-low";
  } else {
    badge.className = "badge badge-in";
  }
  statusCell.appendChild(badge);

  // Edit and Delete buttons
  const actionsCell = createCell("", "Actions");
  actionsCell.className = "actions-cell";

  const buttonGroup = document.createElement("div");
  buttonGroup.className = "action-buttons";

  const editButton = createButton("Edit", "btn-outline", product.name, function () {
    startEdit(product.id);
  });
  const deleteButton = createButton("Delete", "btn-danger", product.name, function () {
    deleteProduct(product.id);
  });

  buttonGroup.appendChild(editButton);
  buttonGroup.appendChild(deleteButton);
  actionsCell.appendChild(buttonGroup);

  row.appendChild(nameCell);
  row.appendChild(priceCell);
  row.appendChild(quantityCell);
  row.appendChild(statusCell);
  row.appendChild(actionsCell);

  return row;
}

// Draws the table, showing only products that match the search
function displayProducts() {
  const searchText = searchInput.value.trim().toLowerCase();
  let shownCount = 0;

  productList.innerHTML = ""; // clear old rows

  for (let i = 0; i < products.length; i++) {
    // Lowercase on both sides makes the search case-insensitive
    if (products[i].name.toLowerCase().includes(searchText)) {
      productList.appendChild(createRow(products[i]));
      shownCount++;
    }
  }

  if (products.length === 0) {
    emptyMessage.textContent = "Your inventory is empty. Add your first product.";
  } else {
    emptyMessage.textContent = "No products found. Try a different name.";
  }
  emptyMessage.hidden = shownCount > 0;
}

// Refreshes everything on the screen
function refreshPage() {
  updateDashboard();
  displayProducts();
}


// ---------- 6. Form validation ----------

// Shows (or clears) the error below one input
function setError(input, errorElement, message) {
  errorElement.textContent = message;

  if (message === "") {
    input.classList.remove("invalid");
  } else {
    input.classList.add("invalid");
  }
}

function clearErrors() {
  setError(nameInput, nameError, "");
  setError(priceInput, priceError, "");
  setError(quantityInput, quantityError, "");
}

// Returns true only when all three fields are correct
function validateForm(name, priceText, quantityText) {
  let isValid = true;
  clearErrors();

  if (name === "") {
    setError(nameInput, nameError, "Please enter a product name.");
    isValid = false;
  }

  const price = Number(priceText);
  // Price is stored with 2 decimals, so the smallest allowed value is 0.01
  if (priceText === "" || !Number.isFinite(price) || price < 0.01) {
    setError(priceInput, priceError, "Price must be a positive number (at least 0.01).");
    isValid = false;
  }

  const quantity = Number(quantityText);
  if (quantityText === "" || !Number.isInteger(quantity) || quantity < 0) {
    setError(quantityInput, quantityError, "Quantity must be a whole number (0 or more).");
    isValid = false;
  }

  return isValid;
}


// ---------- 7. Add, edit and delete ----------

function resetForm() {
  productForm.reset();
  clearErrors();
  editingId = null;
  formTitle.textContent = "Add Product";
  submitButton.textContent = "Add Product";
  cancelButton.hidden = true;
}

// Runs when the form is submitted (both Add and Update)
function handleSubmit(event) {
  event.preventDefault(); // stop the page from reloading

  const name = nameInput.value.trim();
  const priceText = priceInput.value.trim();
  const quantityText = quantityInput.value.trim();

  if (!validateForm(name, priceText, quantityText)) {
    return;
  }

  const price = Math.round(Number(priceText) * 100) / 100; // keep 2 decimals
  const quantity = Number(quantityText);
  let message;

  if (editingId === null) {
    // Add a new product. Date.now() gives a unique number.
    products.push({ id: Date.now(), name: name, price: price, quantity: quantity });
    message = name + " added successfully.";
  } else {
    // Update the existing product
    const product = findProduct(editingId);
    product.name = name;
    product.price = price;
    product.quantity = quantity;
    message = name + " updated successfully.";
  }

  const saved = saveProducts();
  resetForm();
  searchInput.value = ""; // so the new or updated product is visible
  refreshPage();

  if (saved) {
    showToast(message);
  }
}

// Fills the form with the selected product's details
function startEdit(id) {
  const product = findProduct(id);

  clearErrors();
  editingId = id;
  nameInput.value = product.name;
  priceInput.value = product.price;
  quantityInput.value = product.quantity;

  formTitle.textContent = "Edit Product";
  submitButton.textContent = "Update Product";
  cancelButton.hidden = false;

  // Bring the form into view (helpful on mobile)
  document.getElementById("product-section").scrollIntoView();
  nameInput.focus({ preventScroll: true });
}

function deleteProduct(id) {
  const product = findProduct(id);
  const confirmed = confirm('Delete "' + product.name + '" from the inventory?');

  if (!confirmed) {
    return;
  }

  // Keep every product except the deleted one
  const remainingProducts = [];
  for (let i = 0; i < products.length; i++) {
    if (products[i].id !== id) {
      remainingProducts.push(products[i]);
    }
  }
  products = remainingProducts;

  // If the deleted product was being edited, clear the form
  if (editingId === id) {
    resetForm();
  }

  const saved = saveProducts();
  refreshPage();

  if (saved) {
    showToast(product.name + " deleted.");
  }
}


// ---------- 8. Export as CSV ----------

// Makes a product name safe to place inside a CSV file
function toCsvText(text) {
  // Stops spreadsheet apps from running a name as a formula
  if (text.startsWith("=") || text.startsWith("+") || text.startsWith("-") || text.startsWith("@")) {
    text = "'" + text;
  }
  // Wrap in quotes (handles commas), and double any quotes inside
  return '"' + text.replaceAll('"', '""') + '"';
}

function exportInventory() {
  if (products.length === 0) {
    showToast("There are no products to export.");
    return;
  }

  // First line is the heading row
  let csv = "Product Name,Price (INR),Quantity,Stock Status\n";

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    csv += toCsvText(product.name) + "," +
      product.price + "," +
      product.quantity + "," +
      getStockStatus(product) + "\n";
  }

  // "\uFEFF" helps Excel read Hindi or Marathi names correctly
  const file = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);

  // Create a temporary link and click it to start the download
  const link = document.createElement("a");
  link.href = url;
  link.download = "kirana-inventory.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();

  // Free the memory after the download has started
  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);

  showToast("Inventory exported.");
}


// ---------- 9. Event listeners and start ----------

productForm.addEventListener("submit", handleSubmit);
cancelButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", displayProducts);
exportButton.addEventListener("click", exportInventory);

loadProducts();
refreshPage();
