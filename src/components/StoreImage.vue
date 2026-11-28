<script setup>
import { computed, ref, watch } from "vue";
import { ElImage } from "element-plus";
import { mediaUrl } from "@/utils/media";
defineOptions({ inheritAttrs: false });
const props = defineProps({
  src: { type: String, default: "" },
  alt: { type: String, default: "" },
  fit: { type: String, default: "cover" },
  compact: { type: Boolean, default: false },
});
const emit = defineEmits(["load", "error"]);
const provided = computed(() => Boolean(props.src?.trim()));
const source = computed(() => mediaUrl(props.src)),
  state = ref(source.value ? "loading" : provided.value ? "error" : "empty"),
  attempt = ref(0);
watch(source, () => {
  state.value = source.value ? "loading" : provided.value ? "error" : "empty";
  attempt.value++;
});
function retry(event) {
  event.preventDefault();
  event.stopPropagation();
  state.value = "loading";
  attempt.value++;
}
function loaded(event) {
  state.value = "loaded";
  emit("load", event);
}
function failed(event) {
  state.value = provided.value ? "error" : "empty";
  emit("error", event);
}
</script>
<template>
  <ElImage
    :key="attempt"
    v-bind="$attrs"
    class="store-media"
    :class="{ 'store-media--compact': compact }"
    :src="source"
    :alt="alt"
    :fit="fit"
    :data-media-state="state"
    @load="loaded"
    @error="failed"
    ><template #placeholder
      ><span class="store-media-feedback" data-media-placeholder="loading">{{
        compact ? "加载中" : "图片加载中…"
      }}</span></template
    ><template #error
      ><span
        class="store-media-feedback"
        :data-media-placeholder="provided ? 'error' : 'empty'"
        ><svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path d="M3 3h18v18H3zM3 17l5-6 4 4 3-3 6 7" />
          <circle cx="16" cy="7" r="1.3" /></svg
        ><span>{{
          provided
            ? compact
              ? "加载失败"
              : "商品图片加载失败"
            : compact
              ? "未上传"
              : "商家暂未上传图片"
        }}</span
        ><button v-if="source" type="button" @click="retry">重试</button></span
      ></template
    ></ElImage
  >
</template>
