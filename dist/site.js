(() => {
  const menuButton = document.querySelector(".mobile-menu");
  const navigation = document.querySelector("#mobile-nav");

  function setMenu(open) {
    navigation.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }

  menuButton.addEventListener("click", () => setMenu(navigation.hidden));
  navigation.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !navigation.hidden) {
      setMenu(false);
      menuButton.focus();
    }
  });
  matchMedia("(min-width: 781px)").addEventListener("change", event => {
    if (event.matches) setMenu(false);
  });

  const contacts = window.CARE_CONTACTS || {};
  const outlet = document.querySelector("[data-contact-links]");
  function addContact(label, url, external) {
    const link = document.createElement("a");
    link.textContent = label;
    link.href = url;
    if (external) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    outlet.append(link);
  }
  for (const [label, value] of [["Написать в MAX", contacts.maxUrl], ["Написать в Telegram", contacts.telegramUrl]]) {
    if (!value) continue;
    try {
      const url = new URL(value);
      if (url.protocol === "https:" && !url.username && !url.password) addContact(label, url.href, true);
    } catch { /* Skip incomplete contact addresses. */ }
  }
  if (contacts.phone && /^\+\d{7,15}$/.test(contacts.phone)) addContact("Позвонить " + contacts.phone, "tel:" + contacts.phone, false);
  if (contacts.email && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(contacts.email)) {
    addContact("Написать по почте", "mailto:" + encodeURIComponent(contacts.email).replace("%40", "@"), false);
  }
  if (outlet.firstChild) {
    const contactButton = document.querySelector(".header-contact");
    contactButton.title = outlet.firstChild.textContent;
  }
})();
