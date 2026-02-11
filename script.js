<script>
    const BASE = 'http://api.weatherapi.com/v1/current.json';
    const KEY = '5915b0e40854404188a95848251709';

    const searchInput = document.getElementById('searchInput');
    const locBtn = document.getElementById('locBtn');
    const unitToggle = document.getElementById('unitToggle');
    const tempEl = document.getElementById('temp');
    const conditionEl = document.getElementById('condition');
    const iconWrap = document.getElementById('iconWrap');
    const locEl = document.getElementById('loc');
    const feelsEl = document.getElementById('feels');
    const humidityEl = document.getElementById('humidity');
    const windEl = document.getElementById('wind');
    const localtimeEl = document.getElementById('localtime');
    const aqiVal = document.getElementById('aqiVal');
    const aqDesc = document.getElementById('aqDesc');
    const extraInfo = document.getElementById('extraInfo');

    let unit = 'C'; 
    let lastData = null;

    function setLoading(isLoading){
      if(isLoading){
        iconWrap.innerHTML = '<div class="loader"></div>';
        conditionEl.textContent = 'Loading...';
      }
    }

    function showError(msg){
      iconWrap.innerHTML = '';
      conditionEl.textContent = 'Error: ' + msg;
      tempEl.textContent = '--°';
      locEl.textContent = '--';
      aqiVal.textContent = '—';
      aqDesc.textContent = '—';
      extraInfo.textContent = '';
    }

    async function fetchWeather(q){
      try{
        setLoading(true);
        const url = `${BASE}?key=${KEY}&q=${encodeURIComponent(q)}&aqi=yes`;
        const res = await fetch(url);
        if(!res.ok){ throw new Error(res.status); }
        const data = await res.json();
        lastData = data;
        renderWeather(data);
      }catch(err){ showError(err.message); }
    }

    function renderWeather(data){
      const cond = data.current.condition.text;
      const iconUrl = data.current.condition.icon;
      iconWrap.innerHTML = '';
      const img = document.createElement('img');
      img.src = iconUrl.startsWith('http') ? iconUrl : 'https:' + iconUrl;
      img.alt = cond;
      iconWrap.appendChild(img);

      conditionEl.textContent = cond;
      locEl.textContent = `${data.location.name}, ${data.location.region || data.location.country}`;

      const tC = data.current.temp_c;
      const tF = data.current.temp_f;
      tempEl.textContent = unit === 'C' ? Math.round(tC) + '°C' : Math.round(tF) + '°F';
      feelsEl.textContent = unit === 'C' ? data.current.feelslike_c + '°C' : data.current.feelslike_f + '°F';

      humidityEl.textContent = data.current.humidity + '%';
      windEl.textContent = data.current.wind_kph + ' KPH';

      const [date, time] = data.location.localtime.split(" ");
      localtimeEl.innerHTML = `${date}<br>${time}`;

      if(data.current.air_quality){
        const idx = data.current.air_quality['us-epa-index'];
        if(idx){
          aqiVal.textContent = idx;
          const desc = ['Good','Moderate','Unhealthy for Sensitive','Unhealthy','Very Unhealthy','Hazardous'][idx-1] || '—';
          aqDesc.textContent = desc;
        }
      }

      extraInfo.innerHTML = `
        Cloud cover: ${data.current.cloud}% <br>
        UV: ${data.current.uv} <br>
        Visibility: ${data.current.vis_km} km
      `;
    }
    searchInput.addEventListener('keyup', (e)=>{ if(e.key === 'Enter') fetchWeather(searchInput.value.trim()); });
    unitToggle.addEventListener('click', ()=>{ unit = unit==='C'?'F':'C'; unitToggle.textContent = unit==='C'?'°C':'°F'; if(lastData) renderWeather(lastData); });
    locBtn.addEventListener('click', ()=>{ if(navigator.geolocation){ navigator.geolocation.getCurrentPosition((pos)=>{ fetchWeather(`${pos.coords.latitude},${pos.coords.longitude}`); }); }});

    fetchWeather('India');
    </script>