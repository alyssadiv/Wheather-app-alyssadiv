const API_KEY = "77759339921fcf8d38e91293a4e9e319";

const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const locationText = document.getElementById("location");
const icon = document.getElementById("icon");
const forecastBox = document.getElementById("forecast");
const rainContainer = document.getElementById("rain");

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

let autoUpdate;

/* Rain */
function startRain() {
  rainContainer.innerHTML = "";
  const drops = window.innerWidth < 768 ? 30 : 80;

  for (let i = 0; i < drops; i++) {
    const drop = document.createElement("div");
    drop.className = "drop";
    drop.style.left = Math.random() * 100 + "vw";
    drop.style.animationDuration = 0.5 + Math.random() * 0.5 + "s";
    rainContainer.appendChild(drop);
  }
}

function stopRain() {
  rainContainer.innerHTML = "";
}

/* Icon + Theme */
function setIcon(weather) {
  const icons = {
    Clear: "☀️",
    Clouds: "☁️",
    Rain: "🌧",
    Thunderstorm: "⛈",
    Snow: "❄️"
  };
  icon.textContent = icons[weather] || "🌤";
}

function setTheme(weather) {
  if (weather === "Rain" || weather === "Thunderstorm") {
    document.body.classList.add("dark");
    startRain();
  } else {
    document.body.classList.remove("dark");
    stopRain();
  }
}

/* Load Weather */
function loadWeather(lat, lon) {
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
    .then(res => res.json())
    .then(data => {
      temp.textContent = Math.round(data.main.temp) + "°";
      condition.textContent = data.weather[0].main;
      locationText.textContent = data.name;

      setIcon(data.weather[0].main);
      setTheme(data.weather[0].main);
    });
}

function loadForecast(lat, lon) {
  fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
    .then(res => res.json())
    .then(data => {
      forecastBox.innerHTML = "";
      [8,16,24,32].forEach(i => {
        const d = data.list[i];
        forecastBox.innerHTML += `
          <div class="day">
            <span>${new Date(d.dt_txt).toLocaleDateString("en",{weekday:"short"})}</span>
            <div>${d.weather[0].main === "Rain" ? "🌧" : "☀️"}</div>
            <strong>${Math.round(d.main.temp)}°</strong>
          </div>
        `;
      });
    });
}

/* GPS */
navigator.geolocation.getCurrentPosition(pos => {
  const { latitude, longitude } = pos.coords;
  loadWeather(latitude, longitude);
  loadForecast(latitude, longitude);

  autoUpdate = setInterval(() => {
    loadWeather(latitude, longitude);
    loadForecast(latitude, longitude);
  }, 600000);
});

/* Search */
function loadWeatherByCity(city) {
  clearInterval(autoUpdate);

  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`)
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(data => {
      loadWeather(data.coord.lat, data.coord.lon);
      loadForecast(data.coord.lat, data.coord.lon);
    })
    .catch(() => {
      condition.textContent = "City not found";
      locationText.textContent = "---";
    });
}

searchBtn.onclick = () => {
  const city = cityInput.value.trim();
  if (city) loadWeatherByCity(city);
};

cityInput.addEventListener("keypress", e => {
  if (e.key === "Enter") searchBtn.click();
});
