# Intake and Consent Vault

For appointment-based businesses (beauty, tattoo, massage, clinics) the booking is handled, but intake, consent, signatures, allergies and waivers end up scattered across paper, PDFs, DMs and email.

Problem source: a comment by u/Alternative_Roll_987 in r/smallbusiness, "Business owners: What software do you wish existed for your business?" (https://www.reddit.com/r/smallbusiness/comments/1v2g9es/business_owners_what_software_do_you_wish_existed/).

- Mobile-friendly intake form: contact, allergies, medical notes, service, two consent checkboxes, and a drawn signature.
- Every submission is stored in one record per client (matched by phone number), with visit history.
- Search by name, phone, allergy, medication or service. Allergies are flagged at the top of the record for quick check-in.
- Print a signed consent record, delete a record, or export everything as JSON.
- Runs in the browser, data in `localStorage`, no signup.

Pure HTML, CSS and JavaScript. Open `index.html`.

Limits: data lives only in this browser, so export backups; there is no sending the form to a client by link (that needs a backend); a drawn signature is not a certified e-signature, and this is not legal or medical advice. A portfolio/demo project.
