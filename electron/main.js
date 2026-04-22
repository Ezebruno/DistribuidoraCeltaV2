const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initDb, getProducts, createSale } = require('./db');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../src/icon.png'),
  });

  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  // Initialize Database
  initDb();

  // IPC Handlers
  ipcMain.handle('db:get-products', () => {
    return getProducts();
  });

  ipcMain.handle('db:create-sale', (event, saleData) => {
    try {
      const saleId = createSale(saleData);
      return { success: true, saleId };
    } catch (error) {
      console.error('Transaction failed:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:seed-products', () => {
    try {
      return require('./db').seedProducts();
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:get-sales', () => {
    console.log('IPC: Fetching sales...');
    return require('./db').getSales();
  });

  ipcMain.handle('db:get-top-products', () => {
    console.log('IPC: Fetching top products...');
    return require('./db').getTopSellingProducts();
  });

  ipcMain.handle('db:add-product', (event, product) => {
    try {
      require('./db').addProduct(product);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  ipcMain.handle('db:update-product', (event, product) => {
    try {
      require('./db').updateProduct(product);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  ipcMain.handle('db:delete-product', (event, id) => {
    try {
      return require('./db').deleteProduct(id);
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  ipcMain.handle('db:get-sales-trend', () => {
    return require('./db').getSalesTrend();
  });

  ipcMain.handle('db:clear-sales', () => {
    try {
      return require('./db').clearSalesHistory();
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  ipcMain.handle('db:update-sale', (event, sale) => {
    try {
      return require('./db').updateSale(sale);
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
