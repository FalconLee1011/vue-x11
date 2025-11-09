<script setup lang="ts">
import { computed, defineProps, onMounted, ref, defineEmits } from "vue";

const props = defineProps({
  id: {
    type: String,
    default: 0,
    required: true,
  },
  visibilityTransition: {
    type: String,
    default: "fade",
  },
  minimizeTransition: {
    type: String,
    default: "fade",
  },
  allowOutOfBound: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "Window",
  },
  hideDefaultHeader: {
    type: Boolean,
    default: false,
  },
  showCloseButton: {
    type: Boolean,
    default: true,
  },
  closeButtonAction: {
    type: String,
    default: "close",
    validator(v: string) {
      return ["close", "minize"].includes(v);
    },
  },
  headerColor: {
    type: String,
    default: null,
  },
  headerBackground: {
    type: String,
    default: "#00000090",
  },
  headerBorderRadius: {
    type: String,
    default: "0.25em",
  },
  windowBackground: {
    type: String,
    default: "#00000010",
  },
  windowBorderRadius: {
    type: String,
    default: "0.25em",
  },
  windowBackdropBlur: {
    type: String,
    default: "5px",
  },
  defaultY: {
    type: String,
    default: null,
  },
  defaultX: {
    type: String,
    default: null,
  },
  minWidth: {
    type: String,
    default: null,
  },
  minHeight: {
    type: String,
    default: null,
  },
  width: {
    type: String,
    default: "fit-content",
  },
  height: {
    type: String,
    default: "fit-content",
  },
  maxWidth: {
    type: String,
    default: null,
  },
  maxHeight: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(["interacted"]);

const headerRef = ref();
const windowRef = ref();

const zIndex = ref(null as null | number);
const visibility = ref(true);
const contentVisibility = ref(true);

const windowStyle = computed(() => {
  return `
    min-width: ${props.minWidth};
    min-height: ${contentVisibility.value ? props.minHeight : "0px"};
    width: ${props.width};
    height: ${contentVisibility.value ? props.height : "0px"};
    max-width: ${props.maxWidth};
    max-height: ${contentVisibility.value ? props.maxHeight : "0px"};
    z-index: ${zIndex.value};
    background-color: ${props.windowBackground};
    backdrop-filter: blur(${props.windowBackdropBlur});
    border-radius: 0 0 ${props.windowBorderRadius} ${props.windowBorderRadius};
  `;
});
const headerStyle = computed(() => {
  return `
    color: ${props.headerColor};
    background-color: ${props.headerBackground};
    border-radius: ${props.windowBorderRadius} ${props.windowBorderRadius} 0 0;
  `;
});

function setZIndex(index: number) {
  zIndex.value = index;
}
function interacted() {
  emit("interacted", props.id);
}
function toggleMinimize() {
  contentVisibility.value = !contentVisibility.value;
}
function toggleVisibility() {
  visibility.value = !visibility.value;
}
function registerDragAction() {
  const handleEl = headerRef.value as any;
  const targetEl = windowRef.value as any;

  if (!handleEl || !targetEl) {
    return;
  }

  let clientX = 0;
  let clientY = 0;

  handleEl.onmousedown = onDragStart;

  function onDragStart(e: DragEvent) {
    clientX = e.clientX;
    clientY = e.clientY;
    document.onmouseup = onDrop;
    // @ts-expect-error
    document.onmousemove = onDrag;
    interacted();
  }

  function onDrag(e: DragEvent) {
    e.preventDefault();
    const x = clientX - e.clientX;
    const y = clientY - e.clientY;
    clientX = e.clientX;
    clientY = e.clientY;
    let newX = targetEl.offsetTop - y;
    let newY = targetEl.offsetLeft - x;

    // OOB protection
    if (!props.allowOutOfBound) {
      if (newX < 0) newX = 0;
      if (newY < 0) newY = 0;
      if (newX + targetEl.clientHeight > window.innerHeight)
        newX = window.innerHeight - targetEl.clientHeight;
      if (newY + targetEl.clientWidth > window.innerWidth)
        newY = window.innerWidth - targetEl.clientWidth;
    }

    targetEl.style.top = `${newX}px`;
    targetEl.style.left = `${newY}px`;
    targetEl.style.position = "absolute";
  }

  function onDrop() {
    document.onmousemove = null;
    document.onmouseup = null;
  }
}

defineExpose({
  setZIndex,
  toggleMinimize,
  toggleVisibility,
  zIndex,
});

onMounted(() => {
  registerDragAction();

  (windowRef.value.style as CSSStyleDeclaration).setProperty("top", props.defaultY);
  (windowRef.value.style as CSSStyleDeclaration).setProperty("left", props.defaultX);
});
</script>

<template>
  <transition :name="props.visibilityTransition" mode="out-in">
    <div v-if="visibility" @click="interacted" ref="windowRef" class="window" :style="windowStyle">
      <div ref="headerRef">
        <div v-if="!props.hideDefaultHeader" class="header" :style="headerStyle">
          {{ title }}
        </div>
        <slot v-else name="header"></slot>
      </div>
      <transition :name="props.minimizeTransition" mode="out-in">
        <div v-if="contentVisibility" class="content">
          <slot></slot>
        </div>
      </transition>
    </div>
  </transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: 0.2s;
}
.fade-enter {
  opacity: 0;
  /* transform: translateX(-20vh); */
  transform: scale(0.95);
}
.fade-leave-to {
  opacity: 0;
  /* transform: translateX(20vh); */
  transform: scale(0.95);
}

.window {
  width: fit-content;
  height: fit-content;
  position: absolute;
  box-sizing: border-box;
  pointer-events: all;
}
.window .header {
  padding: 0.25rem 0.5rem;
  cursor: grab;
  width: 100%;
  box-sizing: border-box;
}
.window .content {
  padding: 0.5rem 0.5rem;
  box-sizing: border-box;
  transition: 0.2s;
}
.close-button {
  /* position: absolute;  */
  right: 0.5rem;
  transform: translateY(0.5rem);
  display: block;
  float: right;
  box-sizing: border-box;
  margin-left: 0.5rem;
}
.close-button:hover {
  cursor: pointer;
  filter: brightness(1.5);
}
.close-button::after,
.close-button::before {
  content: "";
  display: block;
  transform-origin: center;
  width: 1rem;
  height: 0.1rem;
  background: #ddd;
}
.close-button::after {
  transform: rotateZ(45deg) translateX(-0.085rem);
}
.close-button::before {
  transform: rotateZ(-45deg) translateX(-0.085rem);
}
</style>
