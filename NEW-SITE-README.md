# New site: what to fill in

Plain HTML/CSS/JS, no build step. Copy everything here into the repo root on a new branch.

Files:
- index.html                 home page (hero coral, about, experience, projects, jams, toolkit)
- devlog/index.html          devlog index (cards + Games/Systems filter)
- devlog/_template.html      copy this to make a post (instructions inside)
- assets/css/site.css        the one stylesheet
- assets/js/coral.js         hero animation
- assets/js/site.js          filter chips + post contents highlighting

Replace these placeholders (search for "{{"):
- {{RESUME}}        path to your résumé PDF (nav button, hero button, footer)
- {{LINKEDIN}}      your LinkedIn URL
- {{MG_STEAM}}      Mystic Garden Steam page
- {{FNF_GITHUB}} {{CACHI_GITHUB}} {{HUFF_GITHUB}}   project repos
- {{MG_DEVLOG}} {{FNF_DEVLOG}} {{CACHI_DEVLOG}} {{HUFF_DEVLOG}}   devlog post URLs
  (in index.html use devlog/<post>.html; in devlog/index.html use <post>.html)

Images:
- index.html expects images/profile/tristan.jpg and images/profile/GDC2026.jpg (already on your live site).
- Project and jam art are placeholders: swap each <div class="... ph">[name]</div>
  for <img src="images/..." alt="..."> inside the same element.
- Also fill in the [DATES] and the one-line description on the EECS 298 Grader role.
