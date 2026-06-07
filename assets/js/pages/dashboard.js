import { clearSession, getSession, hasSession } from "/assets/js/auth.js";
import { translate } from "/assets/js/i18n.js";

export function renderDashboard(data, locale, currentLang, renderEditorialList) {
  const dashboardRoot = document.querySelector('[data-render="dashboard-kpis"]');
  if (!dashboardRoot) return;

  const roleNode = document.querySelector("[data-dashboard-role]");
  const session = getSession();

  if (!hasSession()) {
    window.location.href = "/access.html";
    return;
  }

  if (roleNode) roleNode.textContent = session?.role || translate(locale, "dashboard.previewRole");

  const lang = currentLang || "en";
  const kpis = data.dashboard.kpis[lang] || data.dashboard.kpis.en || [];
  const files = data.dashboard.files[lang] || data.dashboard.files.en || [];
  const profile = data.dashboard.profile[lang] || data.dashboard.profile.en || [];
  const activity = data.dashboard.activity[lang] || data.dashboard.activity.en || [];

  const kpiTarget = document.querySelector('[data-render="dashboard-kpis"]');
  if (kpiTarget) {
    kpiTarget.innerHTML = kpis
      .map(
        (item) => `
          <article class="dashboard-kpi">
            <div class="dashboard-kpi__label">${item.label}</div>
            <div class="dashboard-kpi__value">${item.value}</div>
            <p>${item.text}</p>
          </article>
        `
      )
      .join("");
  }

  renderEditorialList('[data-render="dashboard-updates"]', data.notes, currentLang, 2);

  const filesTarget = document.querySelector('[data-render="dashboard-files"]');
  if (filesTarget) {
    filesTarget.innerHTML = files
      .map(
        (item) => `
          <article class="resource-row">
            <div class="resource-row__meta">
              <h3>${item.title}</h3>
              <p>${item.description}</p>
            </div>
            <span class="chip">${item.scope}</span>
            <button class="button button--ghost" type="button">${item.action}</button>
          </article>
        `
      )
      .join("");
  }

  const profileTarget = document.querySelector('[data-render="dashboard-profile"]');
  if (profileTarget) {
    profileTarget.innerHTML = profile
      .map(
        (item) => `
          <div class="profile-item">
            <small>${item.label}</small>
            <strong>${item.value === "__USERNAME__" ? session?.username || "guest" : item.value}</strong>
          </div>
        `
      )
      .join("");
  }

  const activityTarget = document.querySelector('[data-render="dashboard-activity"]');
  if (activityTarget) {
    activityTarget.innerHTML = activity
      .map(
        (item) => `
          <article class="activity-item">
            <h3>${item.title}</h3>
            <p>${item.text}</p>
          </article>
        `
      )
      .join("");
  }

  const signoutButton = document.querySelector("[data-signout]");
  if (signoutButton) {
    signoutButton.addEventListener("click", () => {
      clearSession();
      window.location.href = "/access.html";
    });
  }
}
