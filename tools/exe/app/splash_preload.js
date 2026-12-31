'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('splash', { on: (f) => ipcRenderer.on('say', (e, t, k) => f(String(t), +k || 0)), skip: () => ipcRenderer.send('skip') });
