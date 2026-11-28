import { onMounted, onBeforeUnmount } from 'vue';

// Use the document position, so scrolling chat or the page never resizes it.
export function useViewportPanel(element) {
  let observer, frame;
  function measure() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const node = element.value;
      if (!node) return;
      const top = node.getBoundingClientRect().top + window.scrollY;
      const viewport = document.documentElement.clientHeight;
      const sidebar = node.querySelector('.account-sidebar');
      const style = sidebar && getComputedStyle(sidebar);
      const number = value => parseFloat(value) || 0;
      // Measure the links, not the stretched sidebar, to avoid a resize feedback loop.
      const minimum = sidebar ? [...sidebar.children].reduce((sum, child) => sum + child.getBoundingClientRect().height, 0)
        + number(style.rowGap) * Math.max(0, sidebar.children.length - 1)
        + number(style.paddingTop) + number(style.paddingBottom)
        + number(style.borderTopWidth) + number(style.borderBottomWidth) : 0;
      const height = Math.ceil(Math.max(minimum, viewport - top - 24));
      node.style.setProperty('--store-workspace-height', `${height}px`);
    });
  }
  onMounted(() => {
    observer = new ResizeObserver(measure);
    const shell = element.value?.closest('.pc-store');
    for (const node of [element.value, element.value?.querySelector('.account-sidebar'), ...shell?.querySelectorAll('.store-site-header, .store-page-trail, .store-page-heading') || []]) {
      if (node) observer.observe(node);
    }
    window.addEventListener('resize', measure);
    measure();
  });
  onBeforeUnmount(() => {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', measure);
  });
}
