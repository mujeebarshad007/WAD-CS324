document.addEventListener("DOMContentLoaded", () => {
  const headerPlaceholder = document.getElementById("site-header");
  if (headerPlaceholder) {
    const header = document.createElement("header");
    header.className = "waseela-header";

    const logo = document.createElement("a");
    logo.className = "waseela-logo";

    const logoLetter = document.createElement("span");
    logoLetter.className = "logo-letter";
    logoLetter.textContent = "W";

    const logoName = document.createElement("span");
    logoName.textContent = "WASEELA";

    logo.appendChild(logoLetter);
    logo.appendChild(logoName);
    header.appendChild(logo);

    //Hamburger
    const menuButton = document.createElement("button");
    menuButton.className = "menu-toggle";
    menuButton.type = "button";
    menuButton.textContent = "☰";
    menuButton.setAttribute("aria-label", "Toggle navigation");

    header.appendChild(menuButton);

    //Bonus Task 2
    const themeButton = document.createElement("button");
    themeButton.type = "button";
    themeButton.id = "theme-toggle";
    themeButton.textContent = "Dark mode";
    themeButton.setAttribute("aria-label", "Switch to dark theme");

    header.appendChild(themeButton);

    const savedTheme = localStorage.getItem("waseelaTheme");

    if (savedTheme === "dark") {
      document.body.classList.add("dark-theme");
    }

    themeButton.addEventListener("click", () => {
      document.body.classList.toggle("dark-theme");

      if (document.body.classList.contains("dark-theme")) {
        localStorage.setItem("waseelaTheme", "dark");
      } else {
        localStorage.setItem("waseelaTheme", "light");
      }
    });

    //navigation
    const navigation = document.createElement("nav");
    navigation.className = "navigation-links";
    navigation.setAttribute("aria-label", "Main navigation");

    const homeLink = document.createElement("a");
    homeLink.textContent = "Home";

    const workerLink = document.createElement("a");
    workerLink.textContent = "Find Worker";

    const profileLink = document.createElement("a");
    profileLink.textContent = "Create Profile";
    profileLink.className = "profile-nav-link";

    if (document.title === "WASEELA | Home") {
      logo.href = "index.html";
      homeLink.href = "index.html";
      workerLink.href = "pages/html/Find-worker.html";
      profileLink.href = "pages/html/Create-Profile.html";
    } else {
      logo.href = "../../index.html";
      homeLink.href = "../../index.html";
      workerLink.href = "../../pages/html/Find-worker.html";
      profileLink.href = "../../pages/html/Create-Profile.html";
    }
    if (document.title === "WASEELA | Home") {
      homeLink.className = "current-page";
      homeLink.setAttribute("aria-current", "page");
    } else if (document.title === "WASEELA | Find Worker") {
      workerLink.className = "current-page";
      workerLink.setAttribute("aria-current", "page");
    } else if (document.title === "WASEELA | Create Profile") {
      profileLink.className = "profile-nav-link current-page";
      profileLink.setAttribute("aria-current", "page");
    }
    navigation.appendChild(homeLink);
    navigation.appendChild(workerLink);
    navigation.appendChild(profileLink);

    header.appendChild(navigation);

    //Make the button toggle a class

    menuButton.addEventListener("click", function () {
      navigation.classList.toggle("navigation-open");
    });

    headerPlaceholder.appendChild(header);
  }
  const footerPlaceholder = document.getElementById("site-footer");

  if (footerPlaceholder) {
    const footer = document.createElement("footer");
    footer.className = "site-footer";

    const footerInfo = document.createElement("div");

    const brand = document.createElement("strong");
    brand.textContent = "WASEELA";

    const description = document.createElement("p");
    description.textContent = "Professional profiles for skilled workers.";

    footerInfo.appendChild(brand);
    footerInfo.appendChild(description);
    footer.appendChild(footerInfo);
    const footerNavigation = document.createElement("nav");
    footerNavigation.setAttribute("aria-label", "Footer navigation");

    const footerHomeLink = document.createElement("a");
    footerHomeLink.textContent = "Home";

    const footerWorkerLink = document.createElement("a");
    footerWorkerLink.textContent = "Find Worker";

    const footerProfileLink = document.createElement("a");
    footerProfileLink.textContent = "Create Profile";

    if (document.title === "WASEELA | Home") {
      footerHomeLink.href = "index.html";
      footerWorkerLink.href = "pages/html/Find-worker.html";
      footerProfileLink.href = "pages/html/Create-Profile.html";
    } else {
      footerHomeLink.href = "../../index.html";
      footerWorkerLink.href = "../../pages/html/Find-worker.html";
      footerProfileLink.href = "../../pages/html/Create-Profile.html";
    }

    footerNavigation.appendChild(footerHomeLink);
    footerNavigation.appendChild(footerWorkerLink);
    footerNavigation.appendChild(footerProfileLink);

    footer.appendChild(footerNavigation);
    footerPlaceholder.appendChild(footer);
  }
  function loadVisibleImages() {
    const images = document.querySelectorAll("img[data-src]");

    images.forEach((image) => {
      const imagePosition = image.getBoundingClientRect();

      if (imagePosition.top < window.innerHeight && imagePosition.bottom > 0) {
        image.src = image.dataset.src;
        image.removeAttribute("data-src");
      }
    });
  }

  window.addEventListener("scroll", loadVisibleImages);
  window.addEventListener("resize", loadVisibleImages);

  loadVisibleImages();
});
