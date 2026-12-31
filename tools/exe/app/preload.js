// what the game may ask of the program (NOTES 604): quit, full screen, and the leaderboard's requests
'use strict';
const { contextBridge, ipcRenderer } = require('electron'); let full = true; ipcRenderer.on('full', (e, v) => { full = !!v; window.dispatchEvent(new Event('fullscreenchange')); document.dispatchEvent(new Event('fullscreenchange')); });
contextBridge.exposeInMainWorld('gnomeApp', { quit: () => ipcRenderer.send('quit'), full: () => full, setFull: (on) => ipcRenderer.send('full', !!on), web: (url, o) => ipcRenderer.invoke('web', String(url), o ? { method: o.method, headers: o.headers, body: o.body } : {}) });
