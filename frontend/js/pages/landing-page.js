document.addEventListener("click", (event) => {
  const question = event.target.closest(".faq-question");
  if (!question) return;

  const item = question.closest(".faq-item");
  const faqWrapper = question.closest(".faq");
  if (!item || !faqWrapper) return;

  faqWrapper.querySelectorAll(".faq-item").forEach((other) => {
    if (other !== item) other.classList.remove("active");
  });

  item.classList.toggle("active");

  faqWrapper.querySelectorAll(".faq-item").forEach((faqItem) => {
    const answer = faqItem.querySelector(".faq-answer");
    if (!answer) return;
    answer.style.display = faqItem.classList.contains("active")
      ? "block"
      : "none";
  });
});

function initLandingView() {
  const gallery = document.querySelector(".gallery");
  const modal = document.getElementById("imageModal");
  const modalImage = document.getElementById("modalImage");
  const closeModalBtn = document.getElementById("closeModal");

  if (
    gallery &&
    modal &&
    modalImage &&
    closeModalBtn &&
    gallery.dataset.galleryInitialized !== "true"
  ) {
    const openModal = (src = "") => {
      modal.style.display = "flex";
      modalImage.src = src;
    };

    const hideModal = () => {
      modal.style.display = "none";
      modalImage.src = "";
    };

    gallery.querySelectorAll("img").forEach((image) => {
      const fullSrc = image.dataset.full || image.src;
      image.addEventListener("click", () => openModal(fullSrc));
    });

    closeModalBtn.addEventListener("click", hideModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        hideModal();
      }
    });

    gallery.dataset.galleryInitialized = "true";
  }

  const faqWrapper = document.querySelector(".faq");
  if (faqWrapper && faqWrapper.dataset.faqInitialized !== "true") {
    faqWrapper.querySelectorAll(".faq-answer").forEach((answer) => {
      answer.style.display = "none";
    });
    faqWrapper.dataset.faqInitialized = "true";
  }
}

function handleLandingPosition(position) {
  const output = document.getElementById("location");
  if (!output) return;
  output.innerText = `Latitude: ${position.coords.latitude}, Longitude: ${position.coords.longitude}`;
}

function handleLandingGeolocationError(error) {
  const output = document.getElementById("location");
  if (!output) return;
  switch (error.code) {
    case error.PERMISSION_DENIED:
      output.innerText = "User denied the request for Geolocation.";
      break;
    case error.POSITION_UNAVAILABLE:
      output.innerText = "Location information is unavailable.";
      break;
    case error.TIMEOUT:
      output.innerText = "The request to get user location timed out.";
      break;
    default:
      output.innerText = "An unknown error occurred.";
  }
}

function updateLandingWeatherDisplay(data) {
  const weatherDiv = document.getElementById("weather");
  if (!weatherDiv) return;
  weatherDiv.innerHTML = `
      <div class="weather-card">
        <h3>Current Weather in ${data.city ?? "-"}:</h3>
        <p><b>Temperature:</b> ${data.temperature ?? "-"}&deg;C</p>
        <p><b>Weather:</b> ${data.description ?? "-"}</p>
        <p><b>Humidity:</b> ${data.humidity ?? "-"}%</p>
        <p><b>Wind Speed:</b> ${data.wind_speed ?? "-"} m/s</p>
      </div>
    `;
}

window.getLocation = function () {
  const output = document.getElementById("location");
  if (!output) return;

  if (!navigator.geolocation) {
    output.innerText = "Geolocation is not supported by this browser.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    handleLandingPosition,
    handleLandingGeolocationError,
  );
};

window.fetchWeatherData = async function (city) {
  const weatherDiv = document.getElementById("weather");
  if (!weatherDiv) return;

  const apiUrl = `../backend/weather/current?city=${encodeURIComponent(city)}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error ?? "Failed to fetch weather data");
    }
    updateLandingWeatherDisplay(data);
  } catch (error) {
    weatherDiv.innerHTML = `<p class="text-danger">Error fetching weather data: ${error.message}</p>`;
  }
};

const LandingPage = {
  init: initLandingView,
};
