const API_KEY="520671dd0fbbd9c4510ee372bf1d4caf";
const $=id=>document.getElementById(id);
let climaActual = null;
$("searchBtn").onclick=()=>loadWeather($("city").value);

async function loadWeather(city){
  if(!city) return;
  try{
    const w=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=es`).then(r=>r.json());
    if(w.cod!==200){alert("Ciudad no encontrada");return;}
    const f=await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=es`).then(r=>r.json());
    const a=await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${w.coord.lat}&lon=${w.coord.lon}&appid=${API_KEY}`).then(r=>r.json());
    renderCurrent(w,a); renderForecast(f); saveFavorite(city);
  }catch(e){alert("Error al obtener datos");console.error(e);}
}

function renderCurrent(w,a){
  climaActual = w;
  $("cityName").textContent=`${w.name}, ${w.sys.country}`;
  $("temp").textContent=`${Math.round(w.main.temp)}°C`;
  $("desc").textContent=w.weather[0].description;
  $("feels").textContent=`${Math.round(w.main.feels_like)}°C`;
  $("humidity").textContent=`${w.main.humidity}%`;
  $("wind").textContent=`${Math.round(w.wind.speed*3.6)} km/h`;
  $("sunrise").textContent=new Date(w.sys.sunrise*1000).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  $("sunset").textContent=new Date(w.sys.sunset*1000).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  const aqi=a.list[0].main.aqi;
  $("aqi").textContent=["","🟢 Bueno","🟡 Moderado","🟠 Sensibles","🔴 Malo","🟣 Muy malo"][aqi];
  $("advice").textContent=getAdvice(w.main.temp,w.weather[0].main,aqi);
  $("alerts").textContent=getAlerts(w.weather[0].main, w.wind.speed*3.6);
  setTheme(w.weather[0].main, w.dt, w.sys.sunrise, w.sys.sunset);
}


function renderForecast(f){
  const list=$("forecastList"); list.innerHTML="";
  f.list.filter(i=>i.dt_txt.includes("12:00:00")).slice(0,5).forEach(i=>{
    const d=document.createElement("div"); d.className="day";
    const date=new Date(i.dt_txt).toLocaleDateString("es-MX",{weekday:"short",day:"numeric"});
    d.innerHTML=`<div><strong>${date}</strong><div>${i.weather[0].description}</div></div><strong>${Math.round(i.main.temp)}°C</strong>`;
    list.appendChild(d);
  });
}

function getAdvice(t,main,aqi){
  if(main==="Rain") return "🌧️ Lleva paraguas.";
  if(main==="Thunderstorm") return "⛈️ Evita actividades al aire libre.";
  if(t<=10) return "🥶 Usa suéter o chamarra.";
  if(t<=20) return "🧥 El clima es fresco.";
  if(t>30) return "🔥 Mantente hidratado.";
  if(aqi>=4) return "😷 Calidad del aire mala, limita actividad intensa.";
  return "🌞 Excelente día para actividades al aire libre.";
}

function getAlerts(main,wind){
  const arr=[];
  if(main==="Rain") arr.push("⚠️ Posible lluvia.");
  if(main==="Thunderstorm") arr.push("⚠️ Tormenta eléctrica.");
  if(wind>40) arr.push("⚠️ Vientos fuertes.");
  return arr.length?arr.join(" "):"Sin alertas.";
}

function setTheme(main,dt,sunrise,sunset){
  document.body.className="";
  const night = dt<sunrise || dt>sunset;
  if(night){document.body.classList.add("night"); createStars(); return;}
  if(main==="Rain") {document.body.classList.add("rain"); createRain();}
  else if(main==="Snow") {document.body.classList.add("snow"); createSnow();}
  else if(main==="Thunderstorm") {document.body.classList.add("thunder"); createStorm();}
  else if(main==="Clouds") {document.body.classList.add("clouds"); createClouds();}
  else {document.body.classList.add("clear"); createClouds();}
}

function clearAnim(){ $("weather-animation").innerHTML=""; }
function createClouds(){ clearAnim(); for(let i=0;i<5;i++){const c=document.createElement("div");c.className="cloud";c.style.top=(i*80+20)+"px";c.style.animationDelay=(i*3)+"s";$("weather-animation").appendChild(c);}}
function createRain(){ clearAnim(); for(let i=0;i<120;i++){const d=document.createElement("div");d.className="drop";d.style.left=Math.random()*100+"vw";d.style.animationDelay=Math.random()+"s";$("weather-animation").appendChild(d);}}
function createSnow(){ clearAnim(); for(let i=0;i<60;i++){const f=document.createElement("div");f.className="flake";f.textContent="❄";f.style.left=Math.random()*100+"vw";f.style.animationDelay=Math.random()*6+"s";$("weather-animation").appendChild(f);}}
function createStars(){ clearAnim(); for(let i=0;i<120;i++){const s=document.createElement("div");s.className="star";s.style.left=Math.random()*100+"vw";s.style.top=Math.random()*100+"vh";$("weather-animation").appendChild(s);}}
function createStorm(){ createRain(); const fl=document.createElement("div"); fl.className="flash"; $("weather-animation").appendChild(fl);}

function saveFavorite(city){
  const favs=JSON.parse(localStorage.getItem("favs")||"[]");
  if(!favs.includes(city)){favs.unshift(city); localStorage.setItem("favs", JSON.stringify(favs.slice(0,5)));}
  renderFavs();
}

function renderFavs(){
  const favs=JSON.parse(localStorage.getItem("favs")||"[]");
  const box=$("favList"); box.innerHTML="";
  favs.forEach(c=>{const b=document.createElement("button"); b.className="fav-btn"; b.textContent="⭐ "+c; b.onclick=()=>loadWeather(c); box.appendChild(b);});
}
renderFavs();

function obtenerUbicacion(){

    if(navigator.geolocation){

        navigator.geolocation.getCurrentPosition(
            ubicacionCorrecta,
            errorUbicacion,
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );

    }else{

        alert("Tu navegador no soporta geolocalización.");

    }

}

function ubicacionCorrecta(position){

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    const precision = position.coords.accuracy;
    

    loadWeatherLocation(lat, lon);{

    }

}
function errorUbicacion(error){

    switch(error.code){

        case error.PERMISSION_DENIED:
            alert("Permiso de ubicación denegado.");
            break;

        case error.POSITION_UNAVAILABLE:
            alert("La ubicación no está disponible.");
            break;

        case error.TIMEOUT:
            alert("Se agotó el tiempo para obtener la ubicación.");
            break;

        default:
            alert("Error desconocido: " + error.message);

    }

}
async function loadWeatherLocation(lat, lon){

    try{

        const w = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`
        ).then(r=>r.json());

        const f = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`
        ).then(r=>r.json());

        const a = await fetch(
            `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
        ).then(r=>r.json());

        renderCurrent(w, a);
        renderForecast(f);
        saveFavorite(w.name);

    }catch(e){

        alert("No se pudo obtener el clima de tu ubicación.");
        console.error(e);

    }
function hablarClima(){

    if(!climaActual){
        alert("Primero busca una ciudad o usa tu ubicación.");
        return;
    }

    const texto = 
    `El clima en ${climaActual.name}, ${climaActual.sys.country} es de 
    ${Math.round(climaActual.main.temp)} grados Celsius,
    con ${climaActual.weather[0].description}.
    La humedad es del ${climaActual.main.humidity} por ciento.`;

    const voz = new SpeechSynthesisUtterance(texto);

    voz.lang = "es-MX";
    voz.rate = 1;
    voz.pitch = 1;

    speechSynthesis.cancel();
    speechSynthesis.speak(voz);
}
$("voiceBtn").onclick = hablarClima;
}
