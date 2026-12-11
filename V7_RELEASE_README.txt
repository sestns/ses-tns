SES TNS V7.0 release candidate — 11 December 2026

PURPOSE: Unofficial development prototype for stationary training and evaluation. Not approved for emergency navigation, vehicle clearance or route certification.

INSTALL: Back up the current repository (or record the last working commit). Extract the ZIP into Documents\GitHub\ses-tns, replacing files. Do not delete .git or existing legacy files. In GitHub Desktop commit and push; verify Pages deployment. Open main URL in a new private desktop window. On iPhone use main URL in Safari; confirm V7.0. If old cache persists, open https://sestns.github.io/ses-tns/index.html?repair698=1 while online (bypasses V6.9.8 worker). Then Prepare / Repair Offline Files; reload and verify active V7.0 controller. Test offline from the installed Home Screen app itself, not only Safari.

This package assembles the latest V6.8 through V6.9.8 patches and includes all 68 manifest resources. Routing, terrain, symbols, voice and address data are unchanged from those patches. No extra geographic downloads required. Previous caches retained; storage can be evicted. Cache verification checks responses, not cryptographic content.

DATA LIMITATIONS: Expanded pilot rectangle, not full 20 km buffer. Knox Council boundary is not an operational VICSES boundary. Road/turn/access records incomplete; 49 unmatched simple turn restrictions noted in source README. Official load limits unavailable; missing limits do not establish access. Terrain estimated from DEM, not measured road grade; bridge/tunnel gradients excluded. Traffic signal groups are proximity estimates, not live signal status. Emergency marker coverage incomplete; no live closures/traffic.

ACCEPTANCE: See V7_ACCEPTANCE_CHECKLIST.txt. Approval requires independent data verification, authorised operational review and field validation.
