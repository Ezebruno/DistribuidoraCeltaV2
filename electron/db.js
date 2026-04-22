const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

let db;

function initDb(customPath = null) {
  // Use custom path or default to userData
  const dbPath = customPath || path.join(app.getPath('userData'), 'pos.db');
  
  try {
    db = new Database(dbPath, { verbose: console.log });
    console.log('Connected to the SQLite database at', dbPath);
    createTables();
  } catch (err) {
    console.error('Error opening database:', err);
  }
}

function createTables() {
  const createProductsTable = `
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER NOT NULL
    );
  `;

  const createSalesTable = `
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      total REAL NOT NULL,
      payment_method TEXT NOT NULL
    );
  `;

  const createSaleDetailsTable = `
    CREATE TABLE IF NOT EXISTS sale_details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price_at_moment REAL NOT NULL,
      FOREIGN KEY (sale_id) REFERENCES sales(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `;

  db.exec(createProductsTable);
  db.exec(createSalesTable);
  db.exec(createSaleDetailsTable);
  console.log('Tables initialized');
}

function getProducts() {
  const stmt = db.prepare('SELECT * FROM products');
  return stmt.all();
}

function createSale(saleData) {
  // saleData: { total, payment_method, items: [{ product_id, quantity, price }] }
  const insertSale = db.prepare('INSERT INTO sales (date, total, payment_method) VALUES (?, ?, ?)');
  const insertDetail = db.prepare('INSERT INTO sale_details (sale_id, product_id, quantity, price_at_moment) VALUES (?, ?, ?, ?)');
  const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

  const transaction = db.transaction((data) => {
    const info = insertSale.run(new Date().toISOString(), data.total, data.payment_method);
    const saleId = info.lastInsertRowid;

    for (const item of data.items) {
      insertDetail.run(saleId, item.product_id, item.quantity, item.price);
      // Stock update removed for infinite stock
    }
    return saleId;
  });

  return transaction(saleData);
}

function seedProducts() {
  const insert = db.prepare('INSERT INTO products (name, price, stock) VALUES (?, ?, ?)');
  
  // Clear everything to start fresh with new IDs and no conflicts
  const deleteDetails = db.prepare('DELETE FROM sale_details');
  const deleteSales = db.prepare('DELETE FROM sales');
  const deleteProducts = db.prepare('DELETE FROM products');
  const resetSeq = db.prepare('DELETE FROM sqlite_sequence'); // Reset ID counters

  const products = [
    { name: 'Nampe', price: 2760, stock: 1000 },
    { name: 'Cordero', price: 3990, stock: 1000 },
    { name: 'Latitud', price: 6600, stock: 1000 },
    { name: 'Trapiche', price: 7600, stock: 1000 },
    { name: 'Emilia', price: 6000, stock: 1000 },
    { name: 'Santa Julia Malbec', price: 4140, stock: 1000 },
    { name: 'Don Valentín', price: 2990, stock: 1000 },
    { name: 'Trumpeter', price: 7360, stock: 1000 },
    { name: 'Absolut', price: 20000, stock: 1000 },
    { name: 'Fernet Litro', price: 18500, stock: 1000 },
    { name: 'Corona 710cc', price: 48000, stock: 1000 },
    { name: 'Gancia', price: 5900, stock: 1000 },
    { name: 'Brahma Lata', price: 8900, stock: 1000 },
    { name: 'Coca Cola Cajón', price: 2800, stock: 1000 },
    { name: 'Sprite/Coca 1.5L', price: 2950, stock: 1000 },
    { name: 'Bagglo Fresh', price: 1180, stock: 1000 },
    { name: 'Paso de los Toros Pomelo', price: 2400, stock: 1000 },
    { name: 'Baggio Multifruta', price: 2300, stock: 1000 },
    { name: 'Citric Jugo', price: 3100, stock: 1000 },
    { name: 'Salentein Extra Brut', price: 10100, stock: 1000 },
    { name: 'Federico de Alvear', price: 4370, stock: 1000 },
    { name: 'Beefeater Pink', price: 25000, stock: 1000 },
    { name: 'Amargo Obrero', price: 3800, stock: 1000 },
    { name: 'Cinzano', price: 6800, stock: 1000 },
    { name: 'Cynar', price: 8200, stock: 1000 },
    { name: 'Soda Sifón', price: 1100, stock: 1000 },
    { name: 'Speed XL', price: 2250, stock: 1000 },
    { name: 'Fresita', price: 9300, stock: 1000 },
    { name: 'Sidra 1888', price: 6600, stock: 1000 },
    { name: 'Sidra La Farruca', price: 2000, stock: 1000 },
    { name: 'Cajón Brahma', price: 36000, stock: 1000 },
    
    // Combos
    { name: 'Combo: Fernet Litro + 2 Coca', price: 23900, stock: 1000 },
    { name: 'Combo: Fernet 750 + 2 Coca', price: 18800, stock: 1000 },
    { name: 'Combo: Gancia + 2 Sprite', price: 11400, stock: 1000 },
    { name: 'Combo: Smirnoff Clásico + 2 Sprite', price: 12200, stock: 1000 },
    { name: 'Combo: Smirnoff Clásico + 2 Baggio', price: 11200, stock: 1000 },
    { name: 'Combo: Smirnoff Sabor + 3 Monster', price: 15000, stock: 1000 },
    { name: 'Combo: Smirnoff Sabor + 2 Sprite', price: 13100, stock: 1000 },
    { name: 'Combo: Smirnoff Sabor + 2 Baggio', price: 12100, stock: 1000 },
    { name: 'Combo: Smirnoff Sabor + 2 Paso de los Toros', price: 12100, stock: 1000 },
    { name: 'Combo: Skyy Clásico + 2 Sprite', price: 13100, stock: 1000 }, // Sky -> Skyy
    { name: 'Combo: Skyy Clásico + 2 Baggio', price: 12100, stock: 1000 },
    { name: 'Combo: Skyy Sabor + 3 Monster', price: 16300, stock: 1000 },
    { name: 'Combo: Skyy Sabor + 2 Baggio', price: 13400, stock: 1000 }, // baggie -> Baggio
    { name: 'Combo: Skyy Sabor + 2 Sprite', price: 14400, stock: 1000 },
    { name: 'Combo: Amargo Obrero + 2 Paso de los Toros', price: 8500, stock: 1000 }
  ];

  const transaction = db.transaction((items) => {
    deleteDetails.run();
    deleteSales.run();
    deleteProducts.run();
    resetSeq.run();
    
    for (const item of items) insert.run(item.name, item.price, item.stock);
  });

  try {
    transaction(products);
    return { success: true, message: 'Catálogo actualizado correctamente (Productos anteriores eliminados).' };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Error al actualizar catálogo: ' + error.message };
  }
}

function getSales() {
  const stmt = db.prepare(`
    SELECT s.*, GROUP_CONCAT(p.name || ' (' || sd.quantity || ')') as products_summary
    FROM sales s
    LEFT JOIN sale_details sd ON s.id = sd.sale_id
    LEFT JOIN products p ON sd.product_id = p.id
    GROUP BY s.id
    ORDER BY s.id DESC
  `);
  return stmt.all();
}

function getTopSellingProducts() {
  const stmt = db.prepare(`
    SELECT p.name, SUM(sd.quantity) as total_sold
    FROM sale_details sd
    JOIN products p ON sd.product_id = p.id
    GROUP BY p.name
    ORDER BY total_sold DESC
    LIMIT 5
  `);
  return stmt.all();
}

function addProduct(product) {
  const stmt = db.prepare('INSERT INTO products (name, price, stock) VALUES (?, ?, ?)');
  const info = stmt.run(product.name, product.price, 100); // Default stock 100
  return info.lastInsertRowid;
}

function updateProduct(product) {
  const stmt = db.prepare('UPDATE products SET name = ?, price = ? WHERE id = ?');
  const info = stmt.run(product.name, product.price, product.id);
  return info.changes;
}

function deleteProduct(id) {
  // Check if product has sales
  const check = db.prepare('SELECT count(*) as count FROM sale_details WHERE product_id = ?');
  if (check.get(id).count > 0) {
    return { success: false, message: 'No se puede eliminar: el producto tiene ventas asociadas.' };
  }
  const stmt = db.prepare('DELETE FROM products WHERE id = ?');
  stmt.run(id);
  return { success: true };
}

function getSalesTrend() {
  const stmt = db.prepare(`
    SELECT DATE(date) as sale_date, SUM(total) as daily_total
    FROM sales 
    GROUP BY sale_date 
    ORDER BY sale_date ASC
    LIMIT 30
  `);
  return stmt.all();
}

function clearSalesHistory() {
  const deleteDetails = db.prepare('DELETE FROM sale_details');
  const deleteSales = db.prepare('DELETE FROM sales');

  const transaction = db.transaction(() => {
    deleteDetails.run();
    deleteSales.run();
  });

  transaction();
  transaction();
  return { success: true, message: 'Historial de ventas eliminado correctamente.' };
}

function updateSale(sale) {
  const stmt = db.prepare('UPDATE sales SET total = ?, payment_method = ? WHERE id = ?');
  const info = stmt.run(sale.total, sale.payment_method, sale.id);
  return info.changes > 0 ? { success: true } : { success: false, message: 'Venta no encontrada' };
}

module.exports = {
  initDb,
  getProducts,
  createSale,
  seedProducts,
  getSales,
  getTopSellingProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getSalesTrend,
  clearSalesHistory,
  updateSale
};
