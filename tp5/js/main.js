
// TP5 - Vue.js 2 - Toutes les étapes 3 à 14
// La clé OpenWeatherMap est demandée dans le navigateur :
// ne pas la publier dans un dépôt GitHub public.

var app;

window.onload = function () {
  app = new Vue({
    el: "#weatherApp",

    data: {
      loaded: false,
      formCityName: "",
      message: "WebApp Loaded.",
      messageForm: "",
      cityList: [{ name: "Paris" }],
      cityWeather: null,
      cityWeatherLoading: false,
      gpsLoading: false,
      apiKey: ""
    },

    mounted: function () {
      this.loaded = true;
      this.readData();
    },

    methods: {
      // Étape 3
      readData: function () {
        console.log("Liste des villes :", JSON.stringify(this.cityList));
        console.log("this.loaded:", this.loaded);
      },

      // Étapes 5 et 7
      addCity: function (event) {
        event.preventDefault();
        var name = this.formCityName.trim();

        if (!name) {
          this.messageForm = "Saisis un nom de ville.";
          return;
        }

        if (this.isCityExist(name)) {
          this.messageForm = "existe déjà";
          return;
        }

        this.cityList.push({ name: name });
        this.formCityName = "";
        this.messageForm = "";
      },

      // Étape 6
      isCityExist: function (_cityName) {
        var searched = _cityName.trim().toUpperCase();
        return this.cityList.filter(function (item) {
          return item.name.trim().toUpperCase() === searched;
        }).length > 0;
      },

      // Étape 9
      remove: function (_city) {
        this.cityList = this.cityList.filter(function (item) {
          return item.name !== _city.name;
        });
      },

      // Étape 10 : demande la météo d'une ville
      meteo: function (_city) {
        this.loadWeather({ q: _city.name });
      },

      // Étapes 10 et 14 : appel OpenWeatherMap, par ville ou coordonnées
      loadWeather: function (params) {
        if (!this.apiKey) {
          this.apiKey = (window.prompt(
            "Entre ta clé API personnelle OpenWeatherMap :"
          ) || "").trim();
        }

        if (!this.apiKey) {
          this.message = "La clé OpenWeatherMap est nécessaire pour afficher la météo.";
          return;
        }

        this.cityWeatherLoading = true;
        this.cityWeather = null;
        this.message = "";

        var url = new URL("https://api.openweathermap.org/data/2.5/weather");
        url.searchParams.set("units", "metric");
        url.searchParams.set("lang", "fr");
        url.searchParams.set("appid", this.apiKey);

        Object.keys(params).forEach(function (key) {
          url.searchParams.set(key, String(params[key]));
        });

        fetch(url.toString())
          .then(function (response) {
            return response.json().then(function (json) {
              if (!response.ok || String(json.cod) !== "200") {
                if (response.status === 401) {
                  throw new Error("Clé API invalide ou non activée (401).");
                }
                if (response.status === 404) {
                  throw new Error("Ville introuvable (404).");
                }
                throw new Error(json.message || "Erreur météo " + response.status);
              }
              return json;
            });
          })
          .then((json) => {
            this.cityWeather = json;
            this.message = "";
          })
          .catch((error) => {
            this.cityWeather = null;
            this.message = "Impossible de charger la météo : " + error.message;
            console.error("OpenWeatherMap :", error);
          })
          .finally(() => {
            this.cityWeatherLoading = false;
          });
      },

      // Étape 14 (bonus) : récupérer la position de l'utilisateur
      maPosition: function () {
        if (!navigator.geolocation) {
          this.message = "La géolocalisation n'est pas disponible.";
          return;
        }

        this.gpsLoading = true;
        this.message = "Recherche de ta position GPS...";

        navigator.geolocation.getCurrentPosition(
          (position) => {
            this.gpsLoading = false;
            this.loadWeather({
              lat: position.coords.latitude,
              lon: position.coords.longitude
            });
          },
          (error) => {
            this.gpsLoading = false;
            this.message = "GPS impossible : " + error.message;
          },
          { timeout: 10000, enableHighAccuracy: false }
        );
      },

      // Afficher les heures dans le fuseau de la ville
      cityTime: function (timestamp) {
        if (!this.cityWeather) return "";
        var timezone = this.cityWeather.timezone || 0;
        return new Date((timestamp + timezone) * 1000)
          .toISOString().slice(11, 16);
      }
    },

    computed: {
      // Étape 11 : dates et horaires calculés
      cityWheaterDate: function () {
        return this.cityWeather ? this.cityTime(this.cityWeather.dt) : "";
      },

      cityWheaterSunrise: function () {
        return this.cityWeather ? this.cityTime(this.cityWeather.sys.sunrise) : "";
      },

      cityWheaterSunset: function () {
        return this.cityWeather ? this.cityTime(this.cityWeather.sys.sunset) : "";
      },

      // Étape 12 : zone géographique OpenStreetMap
      openStreetMapArea: function () {
        if (!this.cityWeather) return "";
        var lat = this.cityWeather.coord.lat;
        var lon = this.cityWeather.coord.lon;
        var delta = 0.05;

        return [lon - delta, lat - delta, lon + delta, lat + delta]
          .join("%2C");
      },

      // Étape 13 : choisir jour ou nuit pour l'icône météo
      weatherIconClass: function () {
        if (!this.cityWeather) return "wi wi-day-sunny";
        var weather = this.cityWeather.weather[0];
        var period = weather.icon.endsWith("n") ? "night" : "day";
        return "wi wi-owm-" + period + "-" + weather.id;
      }
    }
  });
};
