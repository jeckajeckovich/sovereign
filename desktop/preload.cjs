'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('sovereignDesktop',Object.freeze({
 list:()=>ipcRenderer.invoke('campaign:list'),load:id=>ipcRenderer.invoke('campaign:load',id),save:(id,text)=>ipcRenderer.invoke('campaign:save',id,text),settings:x=>ipcRenderer.invoke('desktop:settings',x),exit:()=>ipcRenderer.invoke('desktop:exit'),log:x=>ipcRenderer.invoke('desktop:log',String(x))
}));
