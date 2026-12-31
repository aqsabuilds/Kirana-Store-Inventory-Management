# Kirana Store Inventory Management
 
A simple, responsive web app that helps a small kirana store manage its products and stock.
 
## Project Description
 
A small kirana store in Pune tracks its stock in a notebook. This app replaces the notebook: the shopkeeper can add, edit, delete and search products, see which items are running low, and export the inventory as a CSV file. It runs entirely in the browser, with no backend or database.
 
## Project Objectives
 
- Keep product details and quantities in one place.
- Identify low-stock items quickly.
- Keep data saved after the page is refreshed.
- Practise HTML, CSS and JavaScript without any framework.
 
## Features
 
- Dashboard with total products, total stock quantity and low-stock count
- Add, edit and delete products (delete asks for confirmation)
- Form validation with clear error messages
- Case-insensitive search while typing
- Low-stock highlighting for quantities below 5
- Prices in Indian rupee format
- Data saved in `localStorage`
- CSV export (`kirana-inventory.csv`)
- Sample products on the first visit
- Layout for mobile, tablet, laptop and desktop
 
## Technologies Used
 
- HTML5
- CSS3 (variables, Flexbox, Grid, media queries)
- Vanilla JavaScript
 
## Folder Structure
 
```
Kirana-Inventory/
├── index.html   # Page structure
├── style.css    # Design and responsive layout
├── script.js    # App logic
└── README.md    # Documentation
```
 
## How to Run Locally
 
1. Download or clone the project.
2. Open the `Kirana-Inventory` folder.
3. Double-click `index.html` to open it in a browser.
 
Optional: in VS Code, install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.
 
## How the Code Works
 
1. `loadProducts()` reads the saved inventory. On the first visit it loads the sample products.
2. Products are kept in an array of objects: `{ id, name, price, quantity }`.
3. `refreshPage()` calls `updateDashboard()` and `displayProducts()`.
4. `handleSubmit()` validates the form, then adds or updates a product. `editingId` decides which.
5. `saveProducts()` writes the array to `localStorage` after every change.
 
To change the low-stock rule, edit `LOW_STOCK_LIMIT` in `script.js`.
 
## Data Storage Note
 
Data is stored in one browser on one device. Clearing the browser's site data removes it, so export a CSV regularly as a record. The app does not import CSV files.
 
To start again with the sample products, run this in the browser console and refresh:
 
```js
localStorage.removeItem("kiranaInventory");
```

## Links

- Code: https://github.com/aqsabuilds/Kirana-Store-Inventory-Management
- Live website: https://aqsabuilds.github.io/Kirana-Store-Inventory-Management
