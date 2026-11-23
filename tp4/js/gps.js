
function getLocation() {
  const map = document.getElementById("map");

  if (!navigator.geolocation) {
    map.textContent =
      "La géolocalisation n'est pas disponible dans ce navigateur.";
    return;
  }

  map.textContent = "Recherche de votre position GPS…";

  navigator.geolocation.getCurrentPosition(
    showPosition,
    showError,
    {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 0
    }
  );
}

function showPosition(position) {
  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;

  const delta = 0.02;

  const bbox = [
    longitude - delta,
    latitude - delta,
    longitude + delta,
    latitude + delta
  ].join(",");

  const url = new URL(
    "https://www.openstreetmap.org/export/embed.html"
  );

  url.searchParams.set("bbox", bbox);
  url.searchParams.set("layer", "mapnik");
  url.searchParams.set(
    "marker",
    `${latitude},${longitude}`
  );

  const map = document.getElementById("map");
  map.replaceChildren();

  const info = document.createElement("p");
  info.className = "small text-muted mb-2";

  info.textContent =
    `Latitude : ${latitude.toFixed(5)} | Longitude : ${longitude.toFixed(5)}`;

  const iframe = document.createElement("iframe");
  iframe.title = "Carte de votre position GPS";
  iframe.src = url.toString();
  iframe.width = "100%";
  iframe.height = "250";
  iframe.loading = "lazy";

  map.append(info, iframe);
}

function showError(error) {
  let message;

  switch (error.code) {
    case 1:
      message = "Vous avez refusé l'accès à la position.";
      break;
    case 2:
      message = "Votre position est indisponible.";
      break;
    case 3:
      message = "La recherche de position a pris trop de temps.";
      break;
    default:
      message = "Impossible de récupérer la position.";
  }

  document.getElementById("map").textContent = message;
}
