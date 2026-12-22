const scope=self.registration.scope
const root=new URL(scope)
const inStudio=client=>client.url.startsWith(scope)
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 if(event.request.mode==='navigate'&&event.request.url.startsWith(scope)){
 event.respondWith(fetch(event.request).catch(()=>new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>Sophos Studios</title><body style="background:#101117;color:white;text-align:center;font:18px system-ui;padding:12vh 5vw"><h1>Sophos Studios</h1><p>You’re offline. Reconnect to see your studio.</p><a href="./" style="color:#ff6470">Try again</a></body>',{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})))
 }
})
async function binding(){
 const cache=await caches.open('sophos-push-settings-v1')
 return (await cache.match(new URL('device-binding',scope)))?.text()
}
self.addEventListener('notificationclick',event=>{
 event.stopImmediatePropagation()
 event.notification.close()
 event.waitUntil((async()=>{
 const data=event.notification.data||{}
 if(data.device&&data.device!==await binding())return
 const room=data.room||''
 const hash=room?'#messages/'+encodeURIComponent(room):'#messages'
 const list=await clients.matchAll({type:'window',includeUncontrolled:true})
 const open=list.find(inStudio)
 if(open){await open.focus();open.postMessage({kind:'openRoom',room});return}
 await clients.openWindow(scope+hash)
 })())
})
importScripts('https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js')
firebase.initializeApp({"apiKey": "AIzaSyDTH-Trc0GgvQQYlN2RDUDzNGugmMclb2I", "authDomain": "sophosdscbot.firebaseapp.com", "projectId": "sophosdscbot", "storageBucket": "sophosdscbot.firebasestorage.app", "messagingSenderId": "150560066754", "appId": "1:150560066754:web:38638f2029e38fa991ff5b", "measurementId": "G-5G9JBZF4CH"})
firebase.messaging().onBackgroundMessage(async payload=>{
 const d=payload.data||{}
 if(!d.device||await binding()!==d.device||!d.room||!(Number(d.expires)>Date.now()))return
 const call=d.kind==='call',group=d.kind==='group'
 await self.registration.showNotification('Sophos Studios',{
 body:call?'Incoming call · Open to answer':group?'Group call started · Open to join':'You have a new message',
 icon:scope+'studio-192.png',badge:scope+'studio-192.png',tag:(call?'call-':'chat-')+d.room,
 data:{room:d.room,device:d.device},renotify:true
 })
})

