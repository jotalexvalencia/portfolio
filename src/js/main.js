// d:\02-tic\mi-portfolio\src\js\main.js

document.addEventListener('DOMContentLoaded', () => {
  // --- ICONOS ---
  const sunIcon = '☀️'; // Icono para tema claro
  const moonIcon = '🌙'; // Icono para tema oscuro
  // --- CLASES CSS FRECUENTES ---
  const ES_CLASS = 'es';
  const EN_CLASS = 'en';
  const HIDDEN_CLASS = 'hidden';

  const UI_STRINGS = {
    es: {
      themeToDark: 'Cambiar a tema oscuro',
      themeToLight: 'Cambiar a tema claro',
      languageToEn: 'Cambiar a inglés',
      languageToEs: 'Cambiar a español',
      carouselPause: 'Pausar carrusel',
      carouselPlay: 'Reproducir carrusel'
    },
    en: {
      themeToDark: 'Switch to dark theme',
      themeToLight: 'Switch to light theme',
      languageToEn: 'Switch to English',
      languageToEs: 'Switch to Spanish',
      carouselPause: 'Pause carousel',
      carouselPlay: 'Play carousel'
    }
  };

  const mainNav = document.getElementById('main-nav');
  const mainElement = document.querySelector('main');
  const toggleThemeButton = document.getElementById('toggle-theme');
  const toggleLanguageButton = document.getElementById('toggle-language');
  const carouselToggle = document.getElementById('carousel-toggle');
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentTheme = readStorage('theme') === 'dark' ? 'dark' : 'light';
  let currentLanguage = readStorage('language') === EN_CLASS ? EN_CLASS : ES_CLASS;
  let currentStrings = UI_STRINGS[currentLanguage === ES_CLASS ? 'es' : 'en'];
  let carouselPaused = false;
  let swiper = null;

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      return false;
    }
    return true;
  }

  function throttle(callback) {
    let scheduled = false;
    return (...args) => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        callback(...args);
      });
    };
  }

  function updateToggleLabels() {
    if (toggleThemeButton) {
      toggleThemeButton.setAttribute('aria-label', currentTheme === 'dark' ? currentStrings.themeToLight : currentStrings.themeToDark);
    }
    if (toggleLanguageButton) {
      toggleLanguageButton.setAttribute('aria-label', currentLanguage === ES_CLASS ? currentStrings.languageToEn : currentStrings.languageToEs);
    }
  }

  function updateCarouselLabel() {
    if (!carouselToggle) return;
    carouselToggle.textContent = carouselPaused ? currentStrings.carouselPlay : currentStrings.carouselPause;
  }

  function adjustMainContentPadding() {
    if (mainNav && mainElement) {
      const navHeight = mainNav.offsetHeight;
      mainElement.style.paddingTop = `${navHeight}px`;
      // Añadimos un offset de 20px para que los títulos de sección queden un poco más arriba al navegar
      // Este valor es usado por scroll-margin-top en el CSS
      document.documentElement.style.setProperty('--scroll-padding', `${navHeight + 20}px`);
    }
  }

  // Llamada inicial MUY TEMPRANA para ajustar el padding antes de que todo cargue y evitar saltos.
  // Esto es crucial porque la barra de navegación es 'fixed'.
  adjustMainContentPadding();

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    if (toggleThemeButton) {
      toggleThemeButton.textContent = theme === 'dark' ? sunIcon : moonIcon;
    }
    writeStorage('theme', theme);
    updateToggleLabels();
    // No es necesario llamar a adjustMainContentPadding aquí si la altura de la nav no cambia con el tema
  }


  function applyLanguage(lang) {
    currentLanguage = lang;
    currentStrings = UI_STRINGS[lang === ES_CLASS ? 'es' : 'en'];
    document.querySelectorAll(`.${ES_CLASS}, .${EN_CLASS}`).forEach(el => {
      el.classList.add(HIDDEN_CLASS);
    });
    document.querySelectorAll(`.${lang}`).forEach(el => {
      el.classList.remove(HIDDEN_CLASS);
    });
    if (toggleLanguageButton) {
      toggleLanguageButton.textContent = lang === ES_CLASS ? 'EN' : 'ES';
    }
    document.documentElement.lang = lang;
    writeStorage('language', lang);
    updateToggleLabels();
    updateCarouselLabel();
    // No es necesario llamar a adjustMainContentPadding aquí si la altura de la nav no cambia con el idioma
  }

  if (toggleThemeButton) {
    toggleThemeButton.addEventListener('click', () => {
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme);
    });
  }

  if (toggleLanguageButton) {
    toggleLanguageButton.addEventListener('click', () => {
      const newLanguage = currentLanguage === ES_CLASS ? EN_CLASS : ES_CLASS;
      applyLanguage(newLanguage);
    });
  }

  // Ajustar el padding en cada redimensionamiento de la ventana
  window.addEventListener('resize', throttle(adjustMainContentPadding));

  // Aplicar tema e idioma guardados al cargar la página
  applyTheme(currentTheme);
  applyLanguage(currentLanguage);

  // Scroll inicial a #perfil si no hay hash en la URL, después de un breve delay para asegurar que todo esté renderizado
  // y el padding de la barra de navegación se haya aplicado.
  if (!window.location.hash) {
    setTimeout(() => {
      const perfilSection = document.getElementById('perfil');
      if (perfilSection) {
        // Usamos scrollIntoView con el offset ya manejado por scroll-margin-top
        perfilSection.scrollIntoView({ behavior: reduceMotionQuery.matches ? 'auto' : 'smooth' });
      }
    }, 100); // Un pequeño delay puede ayudar
  }


  // Lógica para scroll suave de la barra de navegación en móviles
  const navList = document.querySelector('#main-nav ul');
  const navLinks = document.querySelectorAll('#main-nav a.nav-link');

  navLinks.forEach(link => {
    link.addEventListener('click', function (event) {
      // Comprueba si la lista de navegación es más ancha que su contenedor (indica scroll)
      if (navList && navList.scrollWidth > navList.clientWidth) {
        // Desplaza el elemento clickeado a la vista
        // 'nearest' asegura que si el elemento ya es visible, no scrollea innecesariamente.
        // 'center' intenta centrar el elemento horizontalmente.
        this.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
      // La navegación a la sección se maneja por el href y el scroll-margin-top del CSS
      // No es necesario event.preventDefault() si los href son correctos (#id-seccion)
    });
  });

  // Inicialización de SwiperJS
  if (typeof Swiper !== 'undefined') {
    const swiper = new Swiper(".mySwiper", {
      effect: "coverflow",
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: "auto", // Permite que Swiper determine cuántos slides mostrar
      coverflowEffect: {
        rotate: 50,
        stretch: 0,
        depth: 100,
        modifier: 1,
        slideShadows: true,
      },
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
      navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
      },
      loop: true,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
    });
  } else {
    console.warn('Swiper library not loaded.');
  }

});
