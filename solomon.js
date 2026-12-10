(() => {
  const screens = {
    site: {
      desktop: 'hero-site.webp',
      phone: 'site-phone.webp',
      label: 'Public site',
      title: 'Lead with dignity and clarity.',
      text: 'The public-facing site uses strong photography, warm contrast, and direct calls to action to communicate both urgency and trust.',
      desktopAlt: 'Solomon Rise & Care homepage hero with clear call to action and large editorial photography',
      phoneAlt: 'Mobile homepage view for Solomon Rise & Care'
    },
    admin: {
      desktop: 'admin-overview.webp',
      phone: 'field-home.webp',
      label: 'Admin dashboard',
      title: 'Make incoming work easier to review.',
      text: 'Counts, statuses, and a strong table structure help staff quickly understand what needs follow-up and what is already moving through the system.',
      desktopAlt: 'Admin overview dashboard showing inquiries, field updates, and review counts',
      phoneAlt: 'Field app home screen for staff'
    },
    field: {
      desktop: 'admin-records.webp',
      phone: 'field-report.webp',
      label: 'Field workflow',
      title: 'Capture updates while the work is happening.',
      text: 'The mobile reporting flow feels approachable and direct, while the admin view turns those submissions into a clearer operational record.',
      desktopAlt: 'Admin record review table with searchable field reports',
      phoneAlt: 'Field app flow for creating a new report'
    }
  };
  const image = document.querySelector('#sr-screenshot');
  const phone = document.querySelector('#sr-phone');
  if (!image || !phone) return;
  const buttons = [...document.querySelectorAll('[data-sr-screen]')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const screen = screens[button.dataset.srScreen];
    if (!screen) return;
    image.src = 'solomon-assets/' + screen.desktop;
    image.alt = screen.desktopAlt;
    phone.src = 'solomon-assets/' + screen.phone;
    phone.alt = screen.phoneAlt;
    document.querySelector('#sr-stage-label').textContent = screen.label;
    document.querySelector('#sr-stage-title').textContent = screen.title;
    document.querySelector('#sr-stage-text').textContent = screen.text;
    document.querySelector('#sr-full').href = 'solomon-assets/' + screen.desktop;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
})();
