class Table {
    constructor(headers, rows) {
        this.headers = headers;
        this.rows = rows;
    }

    generateHTML() {
        let html = '<table>';
        
        // Generowanie nagłówków
        if (this.headers && this.headers.length > 0) {
            html += '<thead><tr>';
            this.headers.forEach(header => {
                html += `<th>${header}</th>`;
            });
            html += '</tr></thead>';
        }
        
        // Generowanie wierszy
        html += '<tbody>';
        this.rows.forEach(row => {
            html += '<tr>';
            row.forEach(cell => {
                html += `<td>${cell}</td>`;
            });
            html += '</tr>';
        });
        html += '</tbody>';
        
        html += '</table>';
        return html;
    }
}

const API_KEY = '86bbad65f594df27dc7717cd8ad37a4b';
const CURRENT_WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

function getCurrentWeather(city) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const url = `${CURRENT_WEATHER_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pl`;
        
        xhr.open('GET', url, true);
        
        xhr.onload = function() {
            if (xhr.status === 200) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    console.log(data);
                    resolve(data);
                } catch (e) {
                    reject('Błąd parsowania danych');
                }
            } else {
                reject(`Błąd: ${xhr.status}`);
            }
        };
        
        xhr.onerror = function() {
            reject('Błąd połączenia');
        };
        
        xhr.send();
    });
}

function getForecast(city) {
    const url = `${FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pl`;
    
    return fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Błąd HTTP: ${response.status}`);
            }
            return response.json();
        });
}

function displayCurrentWeather(data) {
    const container = document.getElementById('currentWeather');
    
    const html = `
        <div class="weather-section">
            <h2>Aktualna pogoda w ${data.name}, ${data.sys.country}</h2>
            <div class="current-weather-info">
                <div class="weather-main">
                    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" 
                         alt="${data.weather[0].description}">
                    <div class="temperature">${Math.round(data.main.temp)}°C</div>
                </div>
                <div class="weather-details">
                    <p><strong>Opis:</strong> ${data.weather[0].description}</p>
                    <p><strong>Odczuwalna:</strong> ${Math.round(data.main.feels_like)}°C</p>
                    <p><strong>Wilgotność:</strong> ${data.main.humidity}%</p>
                    <p><strong>Ciśnienie:</strong> ${data.main.pressure} hPa</p>
                    <p><strong>Wiatr:</strong> ${data.wind.speed} m/s</p>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

function displayForecast(data) {
    const container = document.getElementById('forecast');
    
    const headers = ['Data i godzina', 'Temperatura', 'Opis', 'Wilgotność', 'Wiatr'];
    const rows = [];
    
    // Bierzemy co 8. element (co 24h), 5 dni
    for (let i = 0; i < data.list.length; i += 8) {
        const item = data.list[i];
        const date = new Date(item.dt * 1000);
        const dateStr = date.toLocaleString('pl-PL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        rows.push([
            dateStr,
            `${Math.round(item.main.temp)}°C`,
            item.weather[0].description,
            `${item.main.humidity}%`,
            `${item.wind.speed} m/s`
        ]);
    }
    
    const table = new Table(headers, rows);
    
    const html = `
        <div class="weather-section">
            <h2>Prognoza 5-dniowa dla ${data.city.name}</h2>
            ${table.generateHTML()}
        </div>
    `;
    
    container.innerHTML = html;
}

function displayError(message) {
    const container = document.getElementById('results');
    container.innerHTML = `
        <div class="error">
            <p>❌ ${message}</p>
        </div>
    `;
}

async function loadWeatherData() {
    const cityInput = document.getElementById('cityInput');
    const city = cityInput.value.trim();
    
    if (!city) {
        displayError('Proszę wprowadzić nazwę miasta');
        return;
    }
    
    document.getElementById('currentWeather').innerHTML = '<p class="loading">Ładowanie aktualnej pogody...</p>';
    document.getElementById('forecast').innerHTML = '<p class="loading">Ładowanie prognozy...</p>';
    
    try {
        // Równoległe pobieranie danych
        const [currentWeather, forecast] = await Promise.all([
            getCurrentWeather(city),
            getForecast(city)
        ]);
        console.log('forecast', forecast);
        
        displayCurrentWeather(currentWeather);
        displayForecast(forecast);
        
    } catch (error) {
        displayError(`Nie udało się pobrać danych pogodowych: ${error}`);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const weatherBtn = document.getElementById('weatherBtn');
    const cityInput = document.getElementById('cityInput');
    
    weatherBtn.addEventListener('click', loadWeatherData);
    
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            loadWeatherData();
        }
    });
});

