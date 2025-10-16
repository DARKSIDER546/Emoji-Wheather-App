if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
        .then(registration => {
            console.log('Service Worker registered successfully:', registration);
        })
        .catch(err => {
            console.error('Service Worker registration failed:', err);
        });
    });
}

const apiKey = "64af4b36f671d963f5baee456e2533fc";
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const weatherEmoji = document.getElementById("weatherEmoji");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherBg = document.getElementById("weather-bg");


searchBtn.addEventListener("click", getWeather);
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") getWeather();
});

function clearWeatherBg() {
    weatherBg.innerHTML = '';
}


function createRain() {
    for (let i = 0; i < 100; i++) {
        const drop = document.createElement('div');
        drop.className = 'rain-drop';
        drop.style.left = `${Math.random() * 100}vw`;
        drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
        drop.style.animationDelay = `${Math.random() * 5}s`;
        weatherBg.appendChild(drop);
    }
}

function createSnow() {
    for (let i = 0; i < 100; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake';
        flake.style.left = `${Math.random() * 100}vw`;
        flake.style.animationDuration = `${5 + Math.random() * 5}s`;
        flake.style.animationDelay = `${Math.random() * 10}s`;
        flake.style.opacity = Math.random();
        weatherBg.appendChild(flake);
    }
}

function createClouds() {
    for (let i = 0; i < 5; i++) {
        const cloud = document.createElement('div');
        cloud.className = 'cloud';
        cloud.style.top = `${10 + Math.random() * 50}%`;
        cloud.style.transform = `scale(${0.5 + Math.random()})`;
        cloud.style.animationDuration = `${20 + Math.random() * 20}s`;
        cloud.style.animationDelay = `${Math.random() * 5}s`;
        weatherBg.appendChild(cloud);
    }
}

function createLightning() {
    const flash = document.createElement('div');
    flash.className = 'lightning';
    weatherBg.appendChild(flash);
}

async function getWeather() {
    const city = cityInput.value.trim();
    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    weatherResult.classList.remove("visible");
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.cod !== 200) throw new Error(data.message);
        displayWeather(data);
    } catch (err) {
        showError("City not found. Please check the spelling.");
        console.error(err);
    }
}

function displayWeather(data) {
    const temp = Math.round(data.main.temp);
    const weatherMain = data.weather[0].main;
    cityName.textContent = data.name;
    temperature.textContent = `${temp}°C`;
    description.textContent = data.weather[0].description;
    updateBackgroundAndEmoji(weatherMain);

    weatherResult.classList.add("visible");
}

function showError(message) {
    cityName.textContent = "Oops!";
    description.textContent = message;
    weatherEmoji.textContent = '🤔';
    temperature.textContent = '';
    weatherResult.classList.add("visible");
}

function updateBackgroundAndEmoji(weatherMain) {
    clearWeatherBg();
    weatherEmoji.classList.remove('sun-pulse');
    let backgroundStyle = '';
    
    switch (weatherMain.toLowerCase()) {
        case 'clear':
            weatherEmoji.textContent = '☀️';
            weatherEmoji.classList.add('sun-pulse');
            backgroundStyle = 'linear-gradient(to top, #fbc2eb, #a6c1ee)';
            break;
        case 'clouds':
            weatherEmoji.textContent = '☁️';
            backgroundStyle = 'linear-gradient(to top, #d7d2cc, #304352)';
            createClouds();
            break;
        case 'rain':
        case 'drizzle':
            weatherEmoji.textContent = '🌧️';
            backgroundStyle = 'linear-gradient(to top, #4e54c8, #8f94fb)';
            createRain();
            break;
        case 'snow':
            weatherEmoji.textContent = '❄️';
            backgroundStyle = 'linear-gradient(to top, #e6dada, #274046)';
            createSnow();
            break;
        case 'thunderstorm':
            weatherEmoji.textContent = '⚡';
            backgroundStyle = 'linear-gradient(to top, #000000, #434343)';
            createRain();
            createLightning();
            break;
        case 'mist':
        case 'fog':
        case 'haze':
            weatherEmoji.textContent = '🌫️';
            backgroundStyle = 'linear-gradient(to top, #bdc3c7, #2c3e50)';
            break;
        default:
            weatherEmoji.textContent = '🌤️';
            backgroundStyle = 'linear-gradient(to top, #89f7fe, #66a6ff)';
    }
    
    weatherBg.style.background = backgroundStyle;
}


window.addEventListener('load', () => {
    cityInput.value = "Badali"; 
    getWeather();
});

class FullscreenWeatherNotification {
    constructor() {
        this.isFullscreen = false;
        this.animationContainer = null;
    }

    async showFullscreenWeather(weatherData) {
        if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        }

        this.animationContainer = document.createElement('div');
        this.animationContainer.className = 'fullscreen-weather-overlay';
        this.animationContainer.innerHTML = `
            <div class="weather-info-overlay">
                <h1>${weatherData.emoji}</h1>
                <h2>${weatherData.city}</h2>
                <p>${weatherData.temp}°C</p>
                <p>${weatherData.description}</p>
                <button onclick="this.exitFullscreen()" class="exit-btn">×</button>
            </div>
        `;
        
        document.body.appendChild(this.animationContainer);

        this.startWeatherAnimation(weatherData.condition);

        this.vibrateByWeather(weatherData.condition);
        
        setTimeout(() => this.exitFullscreen(), 10000);
    }

    startWeatherAnimation(condition) {
        const container = this.animationContainer;
        
        switch(condition.toLowerCase()) {
            case 'rain':
            case 'drizzle':
                this.createRainAnimation(container);
                break;
            case 'snow':
                this.createSnowAnimation(container);
                break;
            case 'thunderstorm':
                this.createThunderstormAnimation(container);
                break;
            case 'clear':
                this.createSunnyAnimation(container);
                break;
            case 'clouds':
                this.createCloudyAnimation(container);
                break;
        }
    }

    createRainAnimation(container) {
        for (let i = 0; i < 200; i++) {
            const drop = document.createElement('div');
            drop.className = 'fullscreen-rain-drop';
            drop.style.left = `${Math.random() * 100}vw`;
            drop.style.animationDelay = `${Math.random() * 2}s`;
            drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
            container.appendChild(drop);
        }
        
        this.playWeatherSound('rain');
    }

    createSnowAnimation(container) {
        for (let i = 0; i < 150; i++) {
            const flake = document.createElement('div');
            flake.className = 'fullscreen-snowflake';
            flake.textContent = '❄';
            flake.style.left = `${Math.random() * 100}vw`;
            flake.style.fontSize = `${10 + Math.random() * 20}px`;
            flake.style.animationDelay = `${Math.random() * 5}s`;
            flake.style.animationDuration = `${3 + Math.random() * 4}s`;
            container.appendChild(flake);
        }
    }

    createThunderstormAnimation(container) {
        this.createRainAnimation(container);
        
        const lightning = document.createElement('div');
        lightning.className = 'fullscreen-lightning';
        container.appendChild(lightning);

        setTimeout(() => this.playWeatherSound('thunder'), 1000);
    }

    vibrateByWeather(condition) {
        if ('vibrate' in navigator) {
            switch(condition.toLowerCase()) {
                case 'thunderstorm':
                    navigator.vibrate([200, 100, 200, 100, 400]); // Thunder pattern
                    break;
                case 'rain':
                    navigator.vibrate([50, 50, 50, 50, 50]); // Rain drops
                    break;
                case 'snow':
                    navigator.vibrate([100, 200, 100]); // Gentle snow
                    break;
                default:
                    navigator.vibrate(200); // Standard vibration
            }
        }
    }

    playWeatherSound(type) {
        // Web Audio API for weather sounds
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        // Implementation for different weather sounds
    }

    exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
        if (this.animationContainer) {
            this.animationContainer.remove();
        }
    }
}
class SmartWeatherLocation {
    constructor() {
        this.lastKnownLocation = null;
        this.watchId = null;
    }

    async getCurrentLocationWeather() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject('Geolocation not supported');
                return;
            }

            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    const weather = await this.fetchWeatherByCoords(latitude, longitude);
                    resolve(weather);
                },
                (error) => reject(error),
                { 
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes cache
                }
            );
        });
    }

    async fetchWeatherByCoords(lat, lon) {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );
        return await response.json();
    }

    // Auto-detect location changes and update weather
    startLocationTracking() {
        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                if (this.hasLocationChanged(latitude, longitude)) {
                    this.updateWeatherForNewLocation(latitude, longitude);
                }
            },
            (error) => console.error('Location tracking error:', error),
            { enableHighAccuracy: false, timeout: 60000, maximumAge: 600000 }
        );
    }
}
class WeatherNotificationService {
    constructor() {
        this.notificationPermission = false;
        this.subscription = null;
    }

    async requestNotificationPermission() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            this.notificationPermission = permission === 'granted';
            return this.notificationPermission;
        }
        return false;
    }

    async setupPushNotifications() {
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            const registration = await navigator.serviceWorker.ready;
            
            // Subscribe to push notifications
            this.subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: this.urlB64ToUint8Array('YOUR_VAPID_PUBLIC_KEY')
            });
            
            // Send subscription to your server
            await this.sendSubscriptionToServer(this.subscription);
        }
    }

    async scheduleWeatherAlerts() {
        // Check weather every hour and notify on significant changes
        setInterval(async () => {
            const currentWeather = await this.getCurrentWeather();
            const alertConditions = this.checkAlertConditions(currentWeather);
            
            if (alertConditions.shouldAlert) {
                this.showWeatherAlert(currentWeather, alertConditions);
            }
        }, 3600000); // Every hour
    }

    checkAlertConditions(weather) {
        const conditions = {
            shouldAlert: false,
            reasons: []
        };

        // Severe weather alerts
        if (['thunderstorm', 'tornado', 'hurricane'].includes(weather.weather[0].main.toLowerCase())) {
            conditions.shouldAlert = true;
            conditions.reasons.push('Severe weather warning');
        }

        // Temperature extremes                 
        if (weather.main.temp > 35 || weather.main.temp < -10) {
            conditions.shouldAlert = true;
            conditions.reasons.push('Extreme temperature');
        }

        // Heavy precipitation
        if (weather.rain && weather.rain['1h'] > 10) {
            conditions.shouldAlert = true;
            conditions.reasons.push('Heavy rain expected');
        }

        return conditions;
    }

    async showWeatherAlert(weather, conditions) {
        const fullscreenNotifier = new FullscreenWeatherNotification();
        
        // Show browser notification first
        new Notification(`Weather Alert: ${weather.name}`, {
            body: `${conditions.reasons.join(', ')} - ${weather.weather[0].description}`,
            icon: '/images/icon-192.png',
            badge: '/images/icon-192.png',
            vibrate: [200, 100, 200],
            requireInteraction: true,
            actions: [
                { action: 'view', title: 'View Full Weather', icon: '/images/view-icon.png' },
                { action: 'dismiss', title: 'Dismiss', icon: '/images/dismiss-icon.png' }
            ]
        });

        // Show fullscreen experience if app is open
        if (document.visibilityState === 'visible') {
            await fullscreenNotifier.showFullscreenWeather({
                emoji: this.getWeatherEmoji(weather.weather[0].main),
                city: weather.name,
                temp: Math.round(weather.main.temp),
                description: weather.weather[0].description,
                condition: weather.weather[0].main
            });
        }
    }
}
class AdaptiveThemeManager {
    constructor() {
        this.themes = {
            sunny: {
                primary: '#FFD700',
                secondary: '#FFA500',
                background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                textColor: '#333'
            },
            rainy: {
                primary: '#4682B4',
                secondary: '#1E90FF',
                background: 'linear-gradient(135deg, #4682B4, #1E90FF)',
                textColor: '#fff'
            },
            snowy: {
                primary: '#87CEEB',
                secondary: '#B0C4DE',
                background: 'linear-gradient(135deg, #87CEEB, #B0C4DE)',
                textColor: '#333'
            }
        };
    }

    applyWeatherTheme(weatherCondition) {
        const theme = this.themes[weatherCondition] || this.themes.sunny;
        document.documentElement.style.setProperty('--theme-primary', theme.primary);
        document.documentElement.style.setProperty('--theme-secondary', theme.secondary);
        document.documentElement.style.setProperty('--theme-background', theme.background);
        document.documentElement.style.setProperty('--theme-text', theme.textColor);
    }
}
class WeatherAnalytics {
    constructor() {
        this.weatherHistory = JSON.parse(localStorage.getItem('weatherHistory')) || [];
    }

    recordWeatherData(weather) {
        const record = {
            timestamp: Date.now(),
            temp: weather.main.temp,
            condition: weather.weather[0].main,
            humidity: weather.main.humidity,
            pressure: weather.main.pressure
        };
        
        this.weatherHistory.push(record);
        
        const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
        this.weatherHistory = this.weatherHistory.filter(record => record.timestamp > thirtyDaysAgo);
        
        localStorage.setItem('weatherHistory', JSON.stringify(this.weatherHistory));
    }

    generateWeatherInsights() {
        if (this.weatherHistory.length < 7) return null;
        
        const recent = this.weatherHistory.slice(-7);
        const avgTemp = recent.reduce((sum, record) => sum + record.temp, 0) / recent.length;
        
        return {
            averageTemperature: avgTemp.toFixed(1),
            mostCommonCondition: this.getMostCommonCondition(recent),
            temperatureTrend: this.getTemperatureTrend(recent)
        };
    }
}
class WeatherSocialShare {
    async shareWeather(weatherData) {
        const shareData = {
            title: `Weather in ${weatherData.name}`,
            text: `It's ${weatherData.main.temp}°C and ${weatherData.weather[0].description} in ${weatherData.name}! 🌤️`,
            url: window.location.href
        };

        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            // Fallback to clipboard
            await navigator.clipboard.writeText(shareData.text);
            this.showToast('Weather info copied to clipboard!');
        }
    }

    generateWeatherImage(weatherData) {
        // Create canvas and draw weather info as image
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Implementation to create weather card image
        return canvas.toDataURL();
    }
}
class VoiceWeatherAssistant {
    constructor() {
        this.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        this.synthesis = window.speechSynthesis;
    }

    startVoiceCommands() {
        this.recognition.continuous = true;
        this.recognition.interimResults = false;
        
        this.recognition.onresult = (event) => {
            const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
            this.processVoiceCommand(command);
        };
        
        this.recognition.start();
    }

    processVoiceCommand(command) {
        if (command.includes('weather')) {
            if (command.includes('current') || command.includes('now')) {
                this.getCurrentWeatherAndSpeak();
            } else {
                const city = this.extractCityFromCommand(command);
                if (city) {
                    this.getWeatherForCityAndSpeak(city);
                }
            }
        }
    }

    speakWeather(weatherData) {
        const text = `The weather in ${weatherData.name} is ${weatherData.main.temp} degrees celsius and ${weatherData.weather[0].description}`;
        const utterance = new SpeechSynthesisUtterance(text);
        this.synthesis.speak(utterance);
    }
}
