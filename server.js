const { WebSocketServer } = require('ws');
const http = require('http');
const crypto = require('crypto');
const PORT = process.env.PORT || 10000;
const rooms = new Map();
const server = http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/plain'});res.end('Nebula Multiplayer server online');});
const wss = new WebSocketServer({server});
const randRoom=()=>Math.random().toString(36).slice(2,7).toUpperCase();
function roomFor(code){if(!rooms.has(code)) rooms.set(code,{players:new Map(),name:code});return rooms.get(code);}
function send(ws,obj){if(ws.readyState===ws.OPEN)ws.send(JSON.stringify(obj));}
function roomList(){return [...rooms.entries()].filter(([code,r])=>code!=='PUBLIC'&&r.players.size).map(([code,r])=>({code,name:r.name||code,count:r.players.size}));}
function broadcast(room,obj,except){const msg=JSON.stringify(obj);for(const p of room.players.values())if(p.ws!==except&&p.ws.readyState===p.ws.OPEN)p.ws.send(msg);}
wss.on('connection',ws=>{
 let player=null,room=null;
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw);}catch{return;}
  if(m.type==='listRooms'){send(ws,{type:'roomsList',rooms:roomList()});return;}
  if(m.type==='join'){
   const code=(m.room||'').toUpperCase().trim()||randRoom(); if(code.length>24)return send(ws,{type:'error',message:'Invalid room name'});
   room=roomFor(code);room.name=String(m.roomName||code).slice(0,24);player={id:crypto.randomUUID(),name:String(m.name||'Player').slice(0,18),x:0,y:0,mass:100,skin:String(m.skin||'default').slice(0,80),pet:String(m.pet||'').slice(0,30),room:code,ws};room.players.set(player.id,player);
   send(ws,{type:'joined',id:player.id,room:code,players:[...room.players.values()].filter(p=>p!==player).map(({id,name,x,y,mass,skin,pet})=>({id,name,x,y,mass,skin,pet}))});
   broadcast(room,{type:'playerJoined',player:{id:player.id,name:player.name,x:player.x,y:player.y,mass:player.mass,skin:player.skin,pet:player.pet}},ws);
  } else if(player&&room&&m.type==='state'){player.x=Number.isFinite(m.x)?m.x:player.x;player.y=Number.isFinite(m.y)?m.y:player.y;player.mass=Math.max(1,Math.min(1e7,Number(m.mass)||player.mass));player.skin=String(m.skin||player.skin).slice(0,80);player.pet=String(m.pet||player.pet).slice(0,30);broadcast(room,{type:'playerState',player:{id:player.id,name:player.name,x:player.x,y:player.y,mass:player.mass,skin:player.skin,pet:player.pet}},ws);}
 });
 ws.on('close',()=>{if(player&&room){room.players.delete(player.id);broadcast(room,{type:'playerLeft',id:player.id});if(!room.players.size)rooms.delete(player.room);}});
});
server.listen(PORT,()=>console.log(`Nebula server listening on ${PORT}`));
