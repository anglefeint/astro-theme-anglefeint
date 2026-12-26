export function bindGuide(root: HTMLElement) {
  const groups = root.querySelectorAll<HTMLElement>('.station-guide');
  for (const group of groups) {
    const tabs = Array.from(group.querySelectorAll('button'));
    const panels = group.querySelectorAll('p');
    function select(index: number) {
      tabs.forEach((tab, i) => {
        tab.ariaSelected = String(i === index);
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].ariaHidden = String(i !== index);
      });
    }

    tabs.forEach((tab, index) => {
      tab.onpointerenter = (event) => {
        if (event.pointerType === 'mouse') select(index);
      };
      tab.onclick = () => select(index);
      tab.onkeydown = (event) => {
        let next;
        switch (event.key) {
          case 'ArrowLeft':
            next = (index + tabs.length - 1) % tabs.length;
            break;
          case 'ArrowRight':
            next = (index + 1) % tabs.length;
            break;
          case 'Home':
            next = 0;
            break;
          case 'End':
            next = tabs.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        select(next);
        tabs[next].focus();
      };
    });
  }
  let current = groups[0];
  function showStation(index: number) {
    current.hidden = true;
    current = groups[index];
    current.hidden = false;
  }
  const hover = matchMedia('(hover: hover)');
  function reading() {
    return (hover.matches && current.matches(':hover')) || current.matches(':has(:focus-visible)');
  }
  return { showStation, reading };
}
