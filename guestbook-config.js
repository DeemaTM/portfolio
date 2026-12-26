"use strict";
// Where guestbook notes are delivered.
// Empty: notes stay in the visitor's own browser, and the page says so and
// offers to send them by email. To receive notes directly, put the HTTPS address
// of a form or database service here. Each note is sent as a JSON POST:
//   { name, topic, message, lang, at }
// Use only a public submission address. Never put a secret key in this file:
// everyone can read it.
window.guestbookEndpoint = "";
