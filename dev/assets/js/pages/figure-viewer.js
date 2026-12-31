// 保留原图链接，浏览器不支持对话框时仍可直接查看。
export function bindFigures(locale) {
  const links = document.querySelectorAll("a[data-figure]");
  for (const link of links) {
    if (link.dataset.figure === "setup") link.querySelector("img").alt = locale.home.hero.slides[0].alt;
  }
  if (!links.length || !window.HTMLDialogElement?.prototype.showModal) return;
  const labels = locale.figures;
  const button = (name, icon) => `<button type="button" data-action="${name}" title="${labels[name]}" aria-label="${labels[name]}">
    <img alt="" loading="lazy" width="20" height="20" src="/dev/assets/icons/lucide/${icon}.svg"></button>`;
  const dialog = document.createElement("dialog");
  dialog.className = "figure-viewer";
  dialog.setAttribute("aria-labelledby", "figure-title");
  dialog.setAttribute("aria-describedby", "figure-description");
  dialog.innerHTML = `
    <div class="figure-toolbar">
      <h2 id="figure-title"></h2>
      <div>
        ${button("zoomOut", "zoom-out")}<output></output>${button("zoomIn", "zoom-in")}
        ${button("fit", "maximize")}${button("close", "x")}
      </div>
    </div>
    <div class="figure-window" tabindex="0" role="region" aria-labelledby="figure-title">
      <img alt="" draggable="false">
    </div>
    <div class="figure-notes">
      <p id="figure-description"></p>
      <a class="reading-source">${labels.original}</a>
    </div>`;
  document.body.append(dialog);
  const title = dialog.querySelector("h2");
  const description = dialog.querySelector("p");
  const viewport = dialog.querySelector(".figure-window");
  const image = viewport.querySelector("img");
  const original = dialog.querySelector("a");
  original.href = links[0].href;
  const control = key => dialog.querySelector(`[data-action="${key}"]`);
  let level = 1;

  function zoom(next) {
    // 放大后尽量保留视窗中心，平移交给原生滚动容器。
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    const x = (viewport.scrollLeft + w / 2) / viewport.scrollWidth;
    const y = (viewport.scrollTop + h / 2) / viewport.scrollHeight;
    level = Math.min(4, Math.max(1, next));
    image.style.setProperty("--zoom", level);
    viewport.scrollLeft = viewport.scrollWidth * x - w / 2;
    viewport.scrollTop = viewport.scrollHeight * y - h / 2;
    dialog.querySelector("output").value = level * 100 + "%";
    control("zoomOut").disabled = level === 1;
    control("zoomIn").disabled = level === 4;
  }

  image.onload = () => {
    image.style.setProperty("--ratio", image.naturalWidth / image.naturalHeight);
  };
  control("close").autofocus = true;
  control("close").onclick = () => dialog.close();
  control("fit").onclick = () => zoom(1);
  control("zoomIn").onclick = () => zoom(level + 0.5);
  control("zoomOut").onclick = () => zoom(level - 0.5);
  dialog.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (["+", "=", "-", "0"].includes(event.key)) {
      event.preventDefault();
      zoom(event.key === "0" ? 1 : level + (event.key === "-" ? -0.5 : 0.5));
    }
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  viewport.onpointerdown = event => {
    if (event.pointerType !== "mouse" || event.button !== 0 || level === 1) return;
    viewport.setPointerCapture(event.pointerId);
    const x = event.clientX + viewport.scrollLeft;
    const y = event.clientY + viewport.scrollTop;
    viewport.onpointermove = move => viewport.scrollTo(x - move.clientX, y - move.clientY);
  };
  viewport.onlostpointercapture = () => { viewport.onpointermove = null; };

  for (const link of links) {
    link.title = labels.open;
    link.setAttribute("aria-description", labels.open);
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const key = link.dataset.figure;
      const slide = locale.home.hero.slides[["setup", "imaging", "water"].indexOf(key)];
      title.textContent = key === "setup" ? labels.setupTitle : slide?.title || locale.hedge.diagramLabel;
      description.textContent = labels[key];
      image.removeAttribute("style");
      const thumbnail = link.querySelector("img");
      if (thumbnail.naturalHeight) image.style.setProperty("--ratio", thumbnail.naturalWidth / thumbnail.naturalHeight);
      image.src = original.href = link.href;
      image.alt = thumbnail.alt;
      dialog.showModal();
      zoom(1);
    });
  }
}
