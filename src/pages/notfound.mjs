import { tryButton, link } from "../components.mjs";
export default {
  path: "/404.html",
  title: "That page isn’t here",
  description: "The page you asked for doesn't exist on the WePrepare site. Go to the home page, the list of rounds, or the contact page.",
  noindex: true, bare: true,
  body: () => `<div class="wrap lost"><h1>“Could you repeat the question?”</h1><p class="lead">There is no page at this address. It may have moved, or the link may have a typo.</p><p class="pair"><a class="btn btn-main" href="/">Go to the home page</a> ${link("/rounds/", "See the rounds")}</p></div>`,
};
