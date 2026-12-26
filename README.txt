SHAHZAIB JAHAN    /    RESTORED PORTFOLIO

1. Is ZIP ko ek naye folder mein poora extract karein. Apne purane folder ko backup rehne dein.
2. Naye folder ki index.html kholein. Ye Home se start hogi. Antigravity mein isi naye folder ko Open Folder se kholein. Koi footer prompt dobara paste karne ki zaroorat nahi hai.
3. Work mein pehle Shopify results khulte hain. Kisi bhi report tak jaane ke liye arrows, dots ya swipe istemal karein. Beech wale card se full report khulti hai. Storefronts par website previews milenge.
4. Header mein Let’s talk se Contact khulega. Back to top se aap Home par wapas aa sakte hain.

Editing and deployment

Keep index.html, css/, js/, fonts/, assets/ and the CV together. Use this directory as the static site root. There is no build step. The additional contact.html is a standalone test page. The Contact section is already part of index.html. Do not paste a second page into it.

The portfolio respects reduced motion. While you are reading a report it stays still. The storefront slider pauses while the pointer is over a card or a keyboard user is navigating the deck. For less motion, enable Reduce Motion in the operating system.

The contact form validates the fields and opens a draft in the visitor’s email app. The visitor reviews and sends the email from there. The form does not transmit or save personal information.

Editing the footer

The section lives in #contact.sjc. Keep one contact.css link in the head and one contact.js script at the end of the body. The small fallback in the head keeps the layout readable if the stylesheet fails. The envelope texture is assets/contact/envelope.webp. All other scripts run independently.

Content check before publishing

Report 1 keeps the supplied caption and chart year of 2026. Its original Shopify date selector shows 2025. Confirm the intended year before publishing. Sales amounts cover all channels, and reporting windows overlap. The included CV and original dashboards remain unchanged.

The DM Sans license is in fonts/. Existing source credits are retained.

Animated About section

About link se career timeline khulegi.
Sirf is section ka preview dekhne ke liye about.html kholein. Ye section index.html mein pehle se shamil hai.

The biography and timeline are editable text inside #about in index.html. The optional about.html demo holds a second copy for isolated review. Keep the same text in both. Both use css/about.css, js/about.js and assets/about-art.webp. Its three illustrations are displayed through separate SVG clipping paths. The rest of the site does not depend on this section. The existing CV remains accessible from both Home and About.

Mobile platforms

At 760px and below, the six logos sit on two glass shelves in .sjg-tray. The mobile styles are at the end of css/platforms.css. Five logos share the SVG resources in #expertise, including assets/expertise-art.webp. Keep those definitions if you move the section. Snapchat uses the local vector artwork. The entrance and tap effects in js/brand-motion.js are optional and the text stays visible without JavaScript.
