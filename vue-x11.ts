import { XWindow, XWindowManager } from "./src";

import type { App } from "vue";

const vueX11 = {
  install(app: App) {
    app.component("XWindow", XWindow);
    app.component("XWindowManager", XWindowManager);
  },
};

export default vueX11;
