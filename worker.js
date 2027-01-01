import { forwardEmail } from "./email.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== "domhough.dev" || url.protocol !== "https:") {
      url.protocol = "https:";
      url.host = "domhough.dev";
      url.port = "";
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },

  async email(message, env) {
    await forwardEmail(message, env);
  }
};
