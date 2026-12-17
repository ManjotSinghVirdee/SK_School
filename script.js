const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-navigation");

if (menuButton && navigation) {
  const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";

  const setMenu = (open) => {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    navigation.classList.toggle("is-open", open);
  };

  menuButton.addEventListener("click", () => setMenu(!isOpen()));

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setMenu(false);
      menuButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (isOpen() && !navigation.contains(event.target) && !menuButton.contains(event.target)) {
      setMenu(false);
    }
  });

  window.matchMedia("(min-width: 1000px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });
}

document.querySelectorAll("[data-unavailable-link]").forEach((link) => {
  link.addEventListener("click", (event) => event.preventDefault());
});