(() => {
  const screens = {
    today: {file:'dashboard-demo.webp',alt:'Coursewise Today dashboard with daily snapshot, tasks, overdue work and friends',text:'See what needs attention today, track progress and cheer on friends.',width:2160,height:1500},
    tasks: {file:'tasks-demo.webp',alt:'Coursewise to-do lists arranged by class and personal responsibilities',text:'Organize coursework and personal responsibilities into lists, with sorting and drag-and-drop controls.',width:2160,height:1500},
    calendar: {file:'calendar-demo.webp',alt:'Coursewise monthly calendar with colored task and event indicators',text:'See deadlines and events across the month, with colored indicators for scheduled items.',width:2160,height:1500}
  };
  const image = document.querySelector('#cw-screenshot');
  if (!image) return;
  const buttons = [...document.querySelectorAll('[data-cw-screen]')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const screen = screens[button.dataset.cwScreen];
    if (!screen) return;
    image.src = 'coursewise-assets/' + screen.file;
    image.alt = screen.alt;
    image.width = screen.width;
    image.height = screen.height;
    document.querySelector('#cw-description').textContent = screen.text;
    document.querySelector('#cw-full').href = image.src;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
})();
