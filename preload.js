const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  loginAdmin: (u, p) => ipcRenderer.invoke('loginAdmin', u, p),
  getInitialData: () => ipcRenderer.invoke('getInitialData'),
  openDataFolder: () => ipcRenderer.invoke('openDataFolder'),
  openExternalFile: (p) => ipcRenderer.invoke('openExternalFile', p),
  savePenanggungJawab: (data) => ipcRenderer.invoke('savePenanggungJawab', data),
  saveTempatBelanja: (data) => ipcRenderer.invoke('saveTempatBelanja', data),
  saveRKAS: (data) => ipcRenderer.invoke('saveRKAS', data),
  importRKASFromCSV: (rows, thn) => ipcRenderer.invoke('importRKASFromCSV', rows, thn),
  savePdfRKAS: (b64, name) => ipcRenderer.invoke('savePdfRKAS', b64, name),
  saveRealisasi: (data) => ipcRenderer.invoke('saveRealisasi', data),
  uploadKopSekolah: (b64, name, namaSekolah) => ipcRenderer.invoke('uploadKopSekolah', b64, name, namaSekolah),
  deleteRowById: (key, id) => ipcRenderer.invoke('deleteRowById', key, id),
  backupDatabase: () => ipcRenderer.invoke('backupDatabase'),
  restoreDatabase: () => ipcRenderer.invoke('restoreDatabase')
});
