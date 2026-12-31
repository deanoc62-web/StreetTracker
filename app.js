const $ = id => document.getElementById(id);
const map = L.map('map').setView([-37.8136, 144.9631], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let watchId = null, startedAt = null, timer = null, points = [], line = null, totalMetres = 0;
let activities = JSON.parse(localStorage.getItem('streettracker.activities') || '[]');

function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s/3600), Math.floor((s%3600)/60), s%60]
    .map(n => String(n).padStart(2,'0')).join(':');
}
function updateStats() {
  $('distance').textContent = (totalMetres / 1000).toFixed(2);
  const elapsed = startedAt ? Date.now() - startedAt : 0;
  $('duration').textContent = formatTime(elapsed);
  const km = totalMetres / 1000;
  $('pace').textContent = km > 0.03 ? (elapsed/60000/km).toFixed(1) : '—';
}
function distanceBetween(a,b) {
  const R=6371000, rad=x=>x*Math.PI/180;
  const dLat=rad(b.lat-a.lat), dLon=rad(b.lng-a.lng);
  const x=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
  return 2*R*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}
function start() {
  if (!('geolocation' in navigator)) { $('status').textContent='This browser does not support GPS location.'; return; }
  if (!window.isSecureContext) { $('status').textContent='GPS requires a secure HTTPS website.'; return; }
  points=[]; totalMetres=0; startedAt=Date.now();
  if (line) map.removeLayer(line);
  line=L.polyline([], {color:'#087fba',weight:5}).addTo(map);
  $('startBtn').disabled=true; $('stopBtn').disabled=false;
  $('status').textContent='Waiting for GPS signal… keep this page open while recording.';
  timer=setInterval(updateStats,1000);
  watchId=navigator.geolocation.watchPosition(pos=>{
    const p={lat:pos.coords.latitude,lng:pos.coords.longitude,time:pos.timestamp,accuracy:pos.coords.accuracy};
    if (p.accuracy > 60) { $('status').textContent=`GPS accuracy is currently ${Math.round(p.accuracy)} m; waiting for a better fix.`; return; }
    const prev=points[points.length-1];
    if (prev) {
      const d=distanceBetween(prev,p);
      // Ignore obvious GPS jumps; retain normal walking/running movement.
      if (d > 0 && d < 100) totalMetres += d;
    }
    points.push(p); line.addLatLng([p.lat,p.lng]); map.setView([p.lat,p.lng],Math.max(map.getZoom(),16));
    $('status').textContent=`Recording · GPS accuracy ${Math.round(p.accuracy)} m`;
    updateStats();
  },err=>{
    $('status').textContent=err.code===1?'Location permission was denied. Allow location access in iPhone Settings.':`GPS error: ${err.message}`;
  },{enableHighAccuracy:true,maximumAge:1000,timeout:15000});
}
function finish() {
  if (watchId!==null) navigator.geolocation.clearWatch(watchId);
  watchId=null; clearInterval(timer); timer=null;
  const elapsed=startedAt?Date.now()-startedAt:0;
  if (points.length>=2) {
    activities.unshift({id:Date.now(),type:$('activity').value,startedAt,elapsed,metres:totalMetres,points});
    localStorage.setItem('streettracker.activities',JSON.stringify(activities));
    renderHistory(); $('status').textContent='Activity saved on this device.';
  } else $('status').textContent='Not enough GPS points to save an activity.';
  startedAt=null; $('startBtn').disabled=false; $('stopBtn').disabled=true; updateStats();
}
function renderHistory() {
  const host=$('history');
  if (!activities.length) {host.innerHTML='<p class="muted">Your saved walks and runs will appear here.</p>';return;}
  host.innerHTML=activities.map(a=>`<div class="history-item"><div><strong>${a.type} · ${(a.metres/1000).toFixed(2)} km</strong><small>${new Date(a.startedAt).toLocaleString()} · ${formatTime(a.elapsed)}</small></div><button class="text-button" data-id="${a.id}">Show route</button></div>`).join('');
  host.querySelectorAll('[data-id]').forEach(b=>b.addEventListener('click',()=>{
    const a=activities.find(x=>x.id===Number(b.dataset.id));
    const pts=a.points.map(p=>[p.lat,p.lng]);
    if(line)map.removeLayer(line);
    line=L.polyline(pts,{color:'#087fba',weight:5}).addTo(map);
    map.fitBounds(line.getBounds(),{padding:[20,20]});
  }));
}
function exportGpx() {
  const a=activities[0];
  if(!a){$('status').textContent='Record an activity first.';return;}
  const esc=s=>String(s).replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
  const trk=a.points.map(p=>`<trkpt lat="${p.lat}" lon="${p.lng}"><time>${new Date(p.time).toISOString()}</time></trkpt>`).join('');
  const xml=`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="StreetTracker" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(a.type)} ${new Date(a.startedAt).toISOString()}</name><trkseg>${trk}</trkseg></trk></gpx>`;
  const url=URL.createObjectURL(new Blob([xml],{type:'application/gpx+xml'}));
  const link=document.createElement('a');link.href=url;link.download='streettracker-latest.gpx';link.click();URL.revokeObjectURL(url);
}
$('startBtn').addEventListener('click',start);
$('stopBtn').addEventListener('click',finish);
$('exportBtn').addEventListener('click',exportGpx);
renderHistory(); updateStats();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./service-worker.js').catch(()=>{});
