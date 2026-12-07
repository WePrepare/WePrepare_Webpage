import { site, enquiryEmails } from "../../site.config.mjs";

const HEARD = ["An AI assistant such as ChatGPT", "A search engine", "Another college", "A student", "WhatsApp or social media", "An event"];

export default {
  path: "/contact/",
  title: "Write to the founders of WePrepare",
  section: "Write to us",
  description: "Ask about a college pilot, report a mistake, or ask for your data to be removed. Your message goes to the founders of WePrepare by email.",
  crumbs: [["/", "Home"], ["/contact/", "Write to us"]],
  schema: "ContactPage",
  body: () => `<div class="wrap contact"><div><h1>Write to us</h1>
<p class="lead">It goes straight to the founders. For a college, tell us when the drive is, roughly how many students, and what you did last year.</p>
<p>You can also email ${site.founders.filter((f) => f.email).map((f) => `<a href="mailto:${f.email}">${f.name}</a>`).join(" or ")} directly.</p></div>
<form action="mailto:${enquiryEmails.join(",")}" method="post" enctype="text/plain" data-enquiry>
<label>Your name<input name="Name" autocomplete="name" required></label>
<label>I am<select name="I am" required><option>From a college placement cell</option><option>A teacher</option><option>A student</option><option>Someone else</option></select></label>
<label>College or organisation <span>(optional)</span><input name="College" autocomplete="organization"></label>
<label>Your message<textarea name="Message" rows="6" required></textarea></label>
<label>How did you first hear about us? <span>(optional)</span><select name="Heard from" data-shuffle><option value="">Choose one</option>${HEARD.map((h) => `<option>${h}</option>`).join("")}<option data-last>Somewhere else</option></select></label>
<button class="btn btn-main" type="submit">Open it in my email</button>
<p class="form-note">This opens your own email program with the message filled in. You press send there, and this site keeps no copy. The message also says which page you first opened here and which site sent you, so we know what brought you. You can delete those lines before sending.</p>
</form></div>`,
};
