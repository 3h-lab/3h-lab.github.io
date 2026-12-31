export function renderFounderProfileMarkup(profile) {
  const roleIcons = ["users", "link", "shield", "hammer"];

  return `
    <div class="team-intro team-intro--history">
      <div class="section-heading">
        <span class="section-heading__marker"></span>
        <h2>${profile.title}</h2>
      </div>
      <div class="team-founder team-founder--feature">
        <div class="team-founder__portrait">
          <div class="team-founder__portrait-copy">
            <p>3H Lab</p>
            <i></i>
            <strong>${profile.name}</strong>
            <span>${profile.role}</span>
          </div>
          <span class="team-founder__watermark" aria-hidden="true">3H</span>
          <img src="/dev/assets/img/footer/profile-pic.webp" alt="" width="455" height="549" fetchpriority="high">
        </div>
        <div class="team-founder__body">
          <div class="team-founder__capabilities">
            ${profile.fields
              .map((item, index) => `<span>${teamOrgIcon(index === 0 ? "leaf" : index === 1 ? "group" : "shield")}${item}</span>`)
              .join("")}
          </div>
          <p class="team-founder__summary">${profile.summary}</p>
          <div class="team-founder__role-grid">
            ${profile.roles
              .map(
                (item, index) => `
                  <article>
                    ${teamOrgIcon(roleIcons[index])}
                    <strong>${item.title}</strong>
                    <span>${item.text}</span>
                  </article>
                `
              )
              .join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}


export function teamOrgIcon(name) {
  const icons = {
    palace: '<path d="M5 10h14M7 10V7l5-3 5 3v3M8 10v7M12 10v7M16 10v7M5 17h14" />',
    column: '<path d="M6 6h12M8 6v2h8V6M9 8v9M15 8v9M6 17h12M5 20h14" />',
    temple: '<path d="M4 9h16L12 4 4 9ZM6 10v8M10 10v8M14 10v8M18 10v8M4 18h16" />',
    pyramid: '<path d="M4 18 12 5l8 13H4ZM8 18l4-6 4 6M12 5v13" />',
    users: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5M11.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5" />',
    token: '<path d="m12 3 7 4v10l-7 4-7-4V7l7-4ZM8 9v6l4 2.3 4-2.3V9l-4-2.3L8 9Z" />',
    link: '<path d="M10 7 8.6 5.6a4 4 0 0 0-5.7 5.7L5 13.4a4 4 0 0 0 5.7 0M14 17l1.4 1.4a4 4 0 0 0 5.7-5.7L19 10.6a4 4 0 0 0-5.7 0M8 16l8-8" />',
    bolt: '<path d="m13 2-8 12h6l-1 8 9-13h-6l1-7Z" />',
    clock: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2" />',
    person: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c.8-4 3.1-6 7-6s6.2 2 7 6" />',
    home: '<path d="M4 11 12 4l8 7v9H6v-9ZM9 20v-6h6v6" />',
    shield: '<path d="M12 3 5 6v5c0 4.4 2.8 8.2 7 10 4.2-1.8 7-5.6 7-10V6l-7-3Z" />',
    group: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5M11.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5" />',
    leaf: '<path d="M19 4c-7 0-12 4.5-12 10.5V20M19 4c0 7-4 12-10.5 12H7M19 4 7 16" />',
    hammer: '<path d="m14 5 5 5M12 7l2-2 5 5-2 2M4 20l8-8M7 17l-3-3 7-7 3 3-7 7Z" />',
    scale: '<path d="M12 3v18M5 7h14M6 7l-3 6h6L6 7ZM18 7l-3 6h6l-3-6ZM8 21h8" />'
  };
  return `<svg class="team-org-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name] || icons.person}</svg>`;
}
