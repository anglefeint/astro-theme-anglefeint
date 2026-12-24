export class HarborTagStrip extends HTMLElement {
  private observer?: ResizeObserver;

  private updateEdges = () => {
    this.toggleAttribute('data-before', this.scrollLeft > 1);
    this.toggleAttribute('data-after', this.scrollWidth - this.clientWidth - this.scrollLeft > 1);
  };

  disconnectedCallback() {
    this.observer?.disconnect();
    this.onscroll = null;
  }

  connectedCallback() {
    this.onscroll = this.updateEdges;
    this.observer = new ResizeObserver(this.updateEdges);
    this.observer.observe(this);
    if (this.lastElementChild) this.observer.observe(this.lastElementChild);
    let startX = 0;
    let left = 0;
    let pointer: number | undefined;
    let dragged = false;

    this.onpointerdown = (event) => {
      dragged = false;
      // Touch and trackpad scrolling stay native, including momentum.
      if (
        event.pointerType !== 'mouse' ||
        event.button !== 0 ||
        this.scrollWidth <= this.clientWidth
      )
        return;
      pointer = event.pointerId;
      startX = event.clientX;
      left = this.scrollLeft;
      // Capture on the button so stationary clicks still select a tag.
      if (event.target instanceof Element) event.target.setPointerCapture(pointer);
    };
    this.onpointermove = (event) => {
      if (event.pointerId !== pointer) return;
      const delta = event.clientX - startX;
      if (!dragged) {
        if (Math.abs(delta) < 5) return;
        dragged = true;
        this.setAttribute('data-dragging', '');
      }
      this.scrollLeft = left - delta;
    };
    this.onlostpointercapture = (event) => {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      this.removeAttribute('data-dragging');
    };
    this.onclick = (event) => {
      if (dragged && event.detail > 0) event.preventDefault();
    };
  }
}
