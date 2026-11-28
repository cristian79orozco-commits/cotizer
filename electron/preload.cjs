const { contextBridge, ipcRenderer } = require('electron');

let cachedConfig = null;
try {
  cachedConfig = ipcRenderer.sendSync('mechflow:bridge-config-sync');
} catch {
  cachedConfig = {
    isElectron: true,
    bridgeUrl: 'http://127.0.0.1:8080',
    bridgeKey: 'mechflow_evo_2026',
  };
}

contextBridge.exposeInMainWorld('mechflowDesktop', {
  ...cachedConfig,
  generatePdfBase64: (htmlContent) => ipcRenderer.invoke('mechflow:generate-pdf', htmlContent),
  encryptSecret: (plainText) => ipcRenderer.sendSync('mechflow:encrypt-secret', plainText),
  decryptSecret: (cipherText) => ipcRenderer.sendSync('mechflow:decrypt-secret', cipherText),
});
