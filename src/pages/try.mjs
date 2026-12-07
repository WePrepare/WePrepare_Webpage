import { site } from "../../site.config.mjs";
import { link } from "../components.mjs";

// Only in a preview: a hosted copy of the site, before the app is online (see site.config.mjs).
export default site.preview ? [{
  path: "/try/",
  title: "The app isn’t online yet",
  description: "WePrepare isn't online yet, so there is nothing to sign in to from this page. Watch real sessions, or ask the founders to show it to you live.",
  noindex: true, bare: true,
  body: () => `<div class="wrap lost"><h1>“Please take a seat. We’ll call you in.”</h1><p class="lead">The app isn’t online yet. WePrepare runs on our own computers for now, so there is nothing to sign in to. Until then, watch four moments from real sessions, or ask us to show it to you live.</p><p class="pair"><a class="btn btn-main" href="/demo/">Watch it work</a> ${link("/contact/", "Write to the founders")}</p></div>`,
}] : [];
