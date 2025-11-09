<script setup lang="ts">
import { findIndex } from "lodash";
import { defineProps, cloneVNode, h } from "vue";

import type { VNode } from "vue";

const slots = defineSlots();

const props = defineProps({
  autoSortZIndex: {
    type: Boolean,
    default: true,
  },
});

const windows: Array<VNode> = [];

const _defaultSlot = slots.default();
_defaultSlot[0].children.forEach((slot: any) => {
  windows.push(
    cloneVNode(slot, {
      onInteracted: (id: string) => {
        onWindowInteracted(id);
      },
    }),
  );
});

const DefaultSlot = h("div", windows);

function onWindowInteracted(id: string) {
  const index = findIndex(windows, (_window: VNode) => {
    return _window.props?.id === id;
  });
  if (!props.autoSortZIndex || index == windows.length - 1) {
    return;
  }
  const movedComponent = windows.splice(index, 1);
  windows.push(movedComponent[0] as VNode);
  windows.forEach((_window: VNode, index) => {
    _window.component?.exposed?.setZIndex(index);
  });
}
</script>

<template>
  <div ref="windowManager" class="window-manager">
    <DefaultSlot />
  </div>
</template>

<style>
.window-manager {
  position: absolute;
  top: 0px;
  left: 0px;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  pointer-events: none;
}
</style>
