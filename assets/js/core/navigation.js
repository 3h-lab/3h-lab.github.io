export function bindNavigation(header, changeLanguage) {
  const mobile = matchMedia("(max-width: 1100px)");
  const nav = header.querySelector(".site-nav");
  const toggle = header.querySelector(".mobile-toggle");
  const groups = [...nav.querySelectorAll(".site-nav__item")];
  const language = header.querySelector(".language-switcher");
  let active = null;

  // 视觉状态、读屏状态和可聚焦区域同时切换，避免动画期间进入隐藏面板。
  function show(group) {
    if (active === group) return;
    for (const item of [active, group]) {
      if (!item) continue;
      const open = item === group;
      const button = item.querySelector("button[aria-controls]");
      item.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      document.getElementById(button.getAttribute("aria-controls")).inert = !open;
    }
    active = group;
  }

  function menu(open) {
    show(null);
    header.classList.toggle("is-mobile-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      nav.scrollTop = 0;
      const search = nav.querySelector(".site-nav__tools a");
      (search.offsetWidth ? search : groups[0].querySelector("button")).focus({ preventScroll: true });
    }
  }

  toggle.addEventListener("click", () => menu(!header.classList.contains("is-mobile-open")));
  mobile.addEventListener("change", () => menu(false));
  for (const group of [...groups, language]) {
    const trigger = group.querySelector("button[aria-controls]");
    const panel = document.getElementById(trigger.getAttribute("aria-controls"));
    const choices = [...panel.querySelectorAll("a, button")];
    let hoverOnly = false;
    if (group !== language) {
      group.addEventListener("pointerenter", event => {
        if (mobile.matches || event.pointerType !== "mouse" || active === group ||
            active?.contains(document.activeElement)) return;
        hoverOnly = true;
        show(group);
      });
      group.addEventListener("pointerleave", () => {
        if (!mobile.matches && active === group && !group.contains(document.activeElement)) show(null);
      });
    }
    trigger.addEventListener("click", () => {
      const open = active !== group || (hoverOnly && !mobile.matches);
      hoverOnly = false;
      if (group === language) menu(false);
      show(open ? group : null);
    });
    group.addEventListener("keydown", event => {
      const index = choices.indexOf(event.target);
      const last = choices.length - 1;
      let next;
      if (event.key === "ArrowDown") next = (index + 1) % choices.length;
      else if (event.key === "ArrowUp") next = index <= 0 ? last : index - 1;
      else if (index >= 0 && event.key === "Home") next = 0;
      else if (index >= 0 && event.key === "End") next = last;
      else return;
      event.preventDefault();
      hoverOnly = false;
      show(group);
      choices[next].focus();
    });
    group.addEventListener("focusout", event => {
      if (!group.contains(event.relatedTarget) && active === group) show(null);
    });
  }
  language.addEventListener("click", event => {
    const option = event.target.closest("[data-lang-option]");
    if (option) changeLanguage(option.dataset.langOption);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (active) {
      const trigger = active.querySelector("button[aria-controls]");
      if (active.contains(document.activeElement)) trigger.focus();
      show(null);
    } else if (header.classList.contains("is-mobile-open")) {
      menu(false);
      toggle.focus();
    }
  });
  document.addEventListener("focusin", event => {
    if (header.classList.contains("is-mobile-open") && !nav.contains(event.target) && event.target !== toggle) menu(false);
  });
  document.addEventListener("click", event => {
    if (!header.contains(event.target) || event.target.closest("a")) menu(false);
  });
}
