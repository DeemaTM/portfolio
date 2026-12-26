"use strict";
// The shared guestbook and the private visit statistics live in a Supabase project.
// Both values below are public by design: what they can reach is decided by the
// rules inside the database. While they are empty, the guestbook keeps notes in
// the visitor's own browser and nothing is counted.
//   url: Project URL, https://xxxx.supabase.co
//   key: the PUBLISHABLE key, sb_publishable_...
// Never put a secret key (sb_secret_... or service_role) here. Everyone can read this file.
window.cloudConfig ??= { url: "https://eaqfthlvduiscxgojyid.supabase.co", key: "sb_publishable_lZQxAFTT74GX09e-RieYIQ_g41EwLIA" };
