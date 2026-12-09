(() => {
  "use strict";

  const dialog = document.createElement("dialog");
  dialog.className = "care-planner";
  dialog.setAttribute("aria-labelledby", "care-plan-title");
  dialog.innerHTML = `
    <div class="cp-shell">
      <header class="cp-header">
        <h2 id="care-plan-title" tabindex="-1">Спланировать поездку</h2>
        <button type="button" class="cp-close" aria-label="Закрыть окно">
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18"/>
          </svg>
        </button>
      </header>
      <form class="cp-form">
        <p class="cp-intro">Составьте запрос на бесплатный план поездки. Для первого обращения достаточно нескольких деталей.</p>
        <div class="cp-fields">
          <label class="cp-field">Что вас интересует?
            <select name="topic">
              <option value="">Общий вопрос</option>
              <option>Стоматология</option>
              <option>Обследования</option>
              <option>Эстетическая медицина</option>
              <option>Другое направление</option>
            </select>
          </label>
          <label class="cp-field">Когда планируете приехать?
            <select name="timing">
              <option>Пока выбираю даты</option>
              <option>В ближайший месяц</option>
              <option>Через 1–3 месяца</option>
              <option>Позже</option>
            </select>
          </label>
        </div>
        <fieldset class="cp-checklist">
          <legend>Что уточнить у координатора?</legend>
          <label><input type="checkbox" name="detail" value="ориентировочные расходы" checked> Примерные расходы</label>
          <label><input type="checkbox" name="detail" value="возможные даты приёма"> Даты приёма</label>
          <label><input type="checkbox" name="detail" value="продолжительность поездки"> Сколько дней понадобится</label>
          <label><input type="checkbox" name="detail" value="условия проживания и встречи"> Проживание и встреча</label>
        </fieldset>
        <button type="submit" class="cp-primary">Подготовить сообщение</button>
      </form>
      <section class="cp-review" hidden>
        <p class="cp-intro">Проверьте текст. Можно изменить его перед отправкой.</p>
        <label class="cp-field">Ваше сообщение
          <textarea class="cp-message" rows="6" spellcheck="true" lang="ru"></textarea>
        </label>
        <p class="cp-note"></p>
        <div class="cp-actions">
          <button type="button" class="cp-copy cp-primary">Скопировать текст</button>
          <div class="cp-channels"></div>
        </div>
        <p class="cp-status" role="status" aria-live="polite"></p>
        <button type="button" class="cp-back">Изменить параметры</button>
      </section>
    </div>`;
  document.body.append(dialog);

  const closeButton = dialog.querySelector(".cp-close");
  const title = dialog.querySelector("#care-plan-title");
  const form = dialog.querySelector(".cp-form");
  const review = dialog.querySelector(".cp-review");
  const message = dialog.querySelector(".cp-message");
  const status = dialog.querySelector(".cp-status");
  const note = dialog.querySelector(".cp-note");
  const channels = dialog.querySelector(".cp-channels");
  const topic = form.elements.namedItem("topic");
  const copy = dialog.querySelector(".cp-copy");
  let activeTrigger = null;
  let refreshEmail = null;

  function showForm() {
    review.hidden = true;
    form.hidden = false;
    title.textContent = "Спланировать поездку";
    status.textContent = "";
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  function updateChannels() {
    const contacts = window.CARE_CONTACTS || {};
    channels.replaceChildren();
    refreshEmail = null;
    const options = [
      { label: "Открыть MAX", value: contacts.maxUrl },
      { label: "Открыть Telegram", value: contacts.telegramUrl }
    ];
    let chatCount = 0;
    for (const { label, value } of options) {
      if (!value) continue;
      let url;
      try { url = new URL(value); } catch { continue; }
      if (url.protocol !== "https:" || url.username || url.password) continue;
      const link = document.createElement("a");
      link.className = "cp-channel";
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = label;
      channels.append(link);
      chatCount++;
    }

    const email = String(contacts.email || "").trim();
    const hasEmail = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email);
    if (hasEmail) {
      const link = document.createElement("a");
      link.className = "cp-channel";
      const setMail = () => {
        link.href = "mailto:" + encodeURIComponent(email).replace("%40", "@") +
          "?subject=" + encodeURIComponent("План поездки в Маньчжурию") +
          "&body=" + encodeURIComponent(message.value);
      };
      setMail();
      refreshEmail = setMail;
      link.textContent = "Написать по почте";
      channels.append(link);
    }

    const phone = String(contacts.phone || "").trim().replace(/[\s()-]/g, "");
    const hasPhone = /^\+[1-9]\d{7,14}$/.test(phone);
    if (hasPhone) {
      const link = document.createElement("a");
      link.className = "cp-channel";
      link.href = "tel:" + phone;
      const readablePhone = phone.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, "+7 $1 $2-$3-$4");
      link.textContent = "Позвонить " + readablePhone;
      channels.append(link);
    }

    if (chatCount) {
      note.textContent = "Скопируйте текст, откройте чат и отправьте его координатору.";
    } else if (hasEmail) {
      note.textContent = "Откройте письмо с вашим текстом в почтовом приложении.";
    } else if (hasPhone) {
      note.textContent = "Позвоните координатору. Подготовленный текст поможет обсудить поездку и задать вопросы.";
    } else {
      note.textContent = "Это предварительная версия сайта. Контакты координатора появятся здесь. Пока можно скопировать текст обращения.";
    }
    if (hasPhone && (chatCount || hasEmail)) {
      note.textContent += " Также можно позвонить координатору.";
    }
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-plan]");
    if (!trigger || dialog.open) return;
    event.preventDefault();
    activeTrigger = trigger;
    form.reset();
    const initialTopic = trigger.dataset.plan;
    if ([...topic.options].some(option => option.value === initialTopic)) {
      topic.value = initialTopic;
    }
    dialog.showModal();
    document.documentElement.classList.add("care-planner-open");
    showForm();
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("care-planner-open");
    if (activeTrigger && activeTrigger.isConnected) activeTrigger.focus({ preventScroll: true });
    activeTrigger = null;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const lines = ["Здравствуйте! Помогите, пожалуйста, бесплатно спланировать поездку в Маньчжурию."];
    if (topic.value) lines.push("Направление — " + topic.value.toLocaleLowerCase("ru") + ".");
    const timing = data.get("timing");
    lines.push(timing === "Пока выбираю даты"
      ? "Пока выбираю даты поездки."
      : "Планирую приехать " + timing.toLocaleLowerCase("ru") + ".");
    const details = data.getAll("detail");
    if (details.length) lines.push("Хочу уточнить " + details.join(", ") + ".");
    message.value = lines.join("\n");
    status.textContent = "";
    updateChannels();
    form.hidden = true;
    review.hidden = false;
    title.textContent = "Запрос координатору";
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  });

  message.addEventListener("input", () => {
    status.textContent = "";
    if (refreshEmail) refreshEmail();
  });

  copy.addEventListener("click", async () => {
    if (!message.value.trim()) {
      status.textContent = "Сначала введите сообщение.";
      message.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = "Текст скопирован.";
    } catch {
      message.focus();
      message.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch { /* Leave the text selected. */ }
      status.textContent = copied ? "Текст скопирован."
        : "Текст выделен. Выберите «Копировать» в меню устройства.";
    }
  });
  dialog.querySelector(".cp-back").addEventListener("click", showForm);
})();
