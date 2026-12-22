import { site } from "../../site.config.mjs";
import { link } from "../components.mjs";

// Where the main button goes in a hosted copy while the app isn't online: a student asks for early access.
// It is an email draft, like /contact/: opening one can't tell us it was sent, so the page never says it was.
// Once APP_SIGNIN_URL is set, /try/ only forwards old links to the sign-in page (see `redirect` in build.mjs).
const early = {
  path: "/try/",
  title: "Ask for early access",
  section: "Early access",
  description: "WePrepare is still being tested, so it isn’t open to everyone yet. Ask for early access, and the founders will write to you when there is a place.",
  noindex: true,
  body: () => `<div class="wrap contact"><div><h1>Ask for early access</h1>
<p class="lead">WePrepare is still being tested, so it isn’t open to everyone yet. Tell us who you are, and we’ll write to you when there’s a place.</p>
<p><b>What happens next.</b> The three founders read every request themselves. When there’s a place for you, we reply from ${site.teamEmail} with how to sign in.</p>
<p>Until then, ${link("/demo/", "watch four moments from real sessions")}.</p></div>
<form action="mailto:${site.teamEmail}" method="post" enctype="text/plain" data-enquiry data-subject="WePrepare: early access">
<label>Your name<input name="Name" autocomplete="name" required></label>
<label>Your college <span>(optional)</span><input name="College" autocomplete="organization"></label>
<label>When is your next placement drive? <span>(optional, a month is enough)</span><input name="Next drive"></label>
<button class="btn btn-main" type="submit">Open email draft</button>
<p class="form-copy">No email program on this computer? Write to <a href="mailto:${site.teamEmail}">${site.teamEmail}</a> from any email. <button class="btn-copy" type="button" data-copy="${site.teamEmail}" hidden>Copy address</button></p>
<p class="form-note">The button opens your own email program with the request filled in. Nothing is sent until you press send there, so this page can’t tell whether it arrived. The draft also says which page you first opened here, which site sent you and any campaign tag. You can delete those lines before sending.</p>
</form></div>`,
};

// After launch, every old link to /try/ still lands on the sign-in page.
const forward = { path: "/try/", redirect: site.signIn };

export default site.appOnline ? [forward] : [early];
