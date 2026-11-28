<script setup>
defineProps({ name: { type: String, default: "bag" } });
const paths = {
  bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  menu:'M4 6h16M4 12h16M4 18h16',
  close:'m6 6 12 12M18 6 6 18',
  'chevron-down':'m7 10 5 5 5-5',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  edit:'m15 4 5 5M3 21l2-7L17 2l5 5L10 19l-7 2Z',
  info:'M12 11v6M12 7h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  clock:'M12 6v6h5M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6',

  bag: "M6 7h12l1 14H5L6 7Zm3 0V5a3 3 0 0 1 6 0v2",
  cart: "M2 3h3l3 12h11l3-9H6M9 20h.01M18 20h.01",
  user: "M20 21a8 8 0 0 0-16 0M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  search: "m21 21-5-5M18 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0",
  message: "M4 3h16v14H9l-5 4V3Z",
  heart: "M20 4c-3-3-6-1-8 1-2-2-5-4-8-1-6 6 8 16 8 16S26 10 20 4Z",
  box: "m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10",
  ticket: "M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V6ZM15 6v12",
  headset:
    "M4 13v-2a8 8 0 0 1 16 0v2M4 12H2v7h4v-7H4Zm16 0h2v7h-4v-7h2ZM18 20c0 2-3 2-5 2",
  shield: "M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6l-9-4Zm-4 9 3 3 5-6",
  truck:
    "M2 5h12v12H2V5Zm12 5h5l3 4v3h-8M5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm13 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  refresh:
    "M21 11a9 9 0 0 0-16-6L2 8m0-6v6h6M3 13a9 9 0 0 0 16 6l3-3m0 6v-6h-6",
  arrow: "m9 5 7 7-7 7",
  grid: "M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7",
  spark: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7",
};
</script>
<template>
  <svg
    class="store-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name] || paths.bag" />
  </svg>
</template>
