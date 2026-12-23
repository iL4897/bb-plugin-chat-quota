import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { Quota } from "./quota";
import { CSS } from "./style";

export default definePluginApp((app) => {
  app.contentScripts.register({
    id: "style",
    mount() {
      const style = document.createElement("style");
      style.textContent = CSS;
      document.head.append(style);
      return () => style.remove();
    },
  });
  app.composer.customize({
    id: "quota",
    scopes: ["thread", "new-thread"],
    actions: [{ id: "quota", component: Quota }],
  });
});
