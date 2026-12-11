const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherResult = document.getElementById("weatherResult");
const forecastSection = document.getElementById("forecastSection");

// Weather information based on weather code
function getWeatherInfo(code) {

    const weatherTypes = {
        0: ["☀️", "Clear Sky"],
        1: ["🌤️", "Mainly Clear"],
        2: ["⛅", "Partly Cloudy"],
        3: ["☁️", "Overcast"],
        45: ["🌫️", "Fog"],
        48: ["🌫️", "Fog"],
        51: ["🌦️", "Light Drizzle"],
        53: ["🌦️", "Drizzle"],
        55: ["🌧️", "Heavy Drizzle"],
        61: ["🌧️", "Light Rain"],
        63: ["🌧️", "Moderate Rain"],
        65: ["🌧️", "Heavy Rain"],
        71: ["🌨️", "Light Snow"],
        73: ["❄️", "Snow"],
        75: ["❄️", "Heavy Snow"],
        80: ["🌦️", "Rain Showers"],
        81: ["🌧️", "Rain Showers"],
        82: ["⛈️", "Heavy Rain Showers"],
        95: ["⛈️", "Thunderstorm"],
        96: ["⛈️", "Thunderstorm"],
        99: ["⛈️", "Thunderstorm"]
    };

    return weatherTypes[code] || ["🌡️", "Unknown Weather"];
}


// Search Button Event
searchBtn.addEventListener("click", getWeather);


// Enter Key Event
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});


// Main Weather Function
async function getWeather() {

    const city = cityInput.value.trim();

    // Input Validation
    if (city === "") {

        message.textContent = "Please enter a city name!";
        weatherResult.classList.add("hidden");
        forecastSection.classList.add("hidden");
        return;

    }

    message.textContent = "Loading weather details...";

    weatherResult.classList.add("hidden");
    forecastSection.classList.add("hidden");

    searchBtn.disabled = true;

    try {

        // Step 1: Get City Coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to connect to location service.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please enter a valid city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;


        // Step 2: Fetch Weather Data
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();


        // Step 3: Display Current Weather
        displayWeather(location, weatherData);

        // Step 4: Display 5 Day Forecast
        displayForecast(weatherData);

        message.textContent = "";

    }

    catch (error) {

        message.textContent = error.message;

        weatherResult.classList.add("hidden");
        forecastSection.classList.add("hidden");

    }

    finally {

        searchBtn.disabled = false;

    }

}


// Display Current Weather
function displayWeather(location, data) {

    const current = data.current;

    const weather = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        location.name + ", " + (location.country || "");

    document.getElementById("weatherIcon").textContent =
        weather[0];

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("description").textContent =
        weather[1];

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " km/h";

    weatherResult.classList.remove("hidden");

}


// Display 5 Day Forecast
function displayForecast(data) {

    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "";

    const daily = data.daily;

    daily.time.forEach(function(date, index) {

        const weather = getWeatherInfo(daily.weather_code[index]);

        const forecastCard = document.createElement("div");

        forecastCard.classList.add("forecast-card");

        const formattedDate = new Date(date + "T00:00:00")
            .toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric"
            });

        forecastCard.innerHTML = `
            <h3>${formattedDate}</h3>

            <div class="icon">${weather[0]}</div>

            <p>${weather[1]}</p>

            <p>Max: ${Math.round(daily.temperature_2m_max[index])}°C</p>

            <p>Min: ${Math.round(daily.temperature_2m_min[index])}°C</p>
        `;

        forecastContainer.appendChild(forecastCard);

    });

    forecastSection.classList.remove("hidden");

}