const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getProducts: () => ipcRenderer.invoke('db:get-products'),
  createSale: (saleData) => ipcRenderer.invoke('db:create-sale', saleData),
  seedProducts: () => ipcRenderer.invoke('db:seed-products'),
  getSales: () => ipcRenderer.invoke('db:get-sales'),
  getTopProducts: () => ipcRenderer.invoke('db:get-top-products'),
  addProduct: (product) => ipcRenderer.invoke('db:add-product', product),
  updateProduct: (product) => ipcRenderer.invoke('db:update-product', product),
  deleteProduct: (id) => ipcRenderer.invoke('db:delete-product', id),
  getSalesTrend: () => ipcRenderer.invoke('db:get-sales-trend'),
  clearSales: () => ipcRenderer.invoke('db:clear-sales'),
  updateSale: (sale) => ipcRenderer.invoke('db:update-sale', sale),
});
