(() => {
  const navigation = document.querySelector('.section-nav');
  const groups = Array.from(document.querySelectorAll('.publication-group'));
  if (!navigation || !groups.length) return;

  const links = Array.from(navigation.querySelectorAll('a[href^="#"]'));
  const periods = document.querySelector('#conference .conference-periods');
  const tabs = periods ? Array.from(periods.querySelectorAll('[role="tab"]')) : [];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  let selectedGroup = 'journal';

  function selectPeriod(index) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
  }

  if (periods) {
    tabs.forEach((tab, index) => {
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].tabIndex = 0;
      tab.addEventListener('click', () => selectPeriod(index));
      tab.addEventListener('keydown', event => {
        const destinations = {
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        };
        if (!Object.hasOwn(destinations, event.key)) return;
        event.preventDefault();
        const destination = destinations[event.key];
        selectPeriod(destination);
        tabs[destination].focus();
      });
    });
    selectPeriod(0);
    periods.hidden = false;
  }

  function hashTarget() {
    try {
      return document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
      return null;
    }
  }

  function selectGroup(id) {
    selectedGroup = id;
    groups.forEach(group => { group.hidden = group.id !== id; });
    links.forEach(link => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function followHash() {
    const target = hashTarget();
    const group = target && target.closest('.publication-group');
    selectGroup(group ? group.id : (location.hash ? selectedGroup : 'journal'));
    if (group?.id === 'conference') {
      const index = panels.findIndex(panel => panel.contains(target));
      selectPeriod(Math.max(index, 0));
    }
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  }

  navigation.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !navigation.contains(link) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const id = link.hash.slice(1);
    if (!groups.some(group => group.id === id)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    selectGroup(id);
    if (id === 'conference') selectPeriod(0);
  });

  window.addEventListener('hashchange', followHash);
  followHash();
})();
