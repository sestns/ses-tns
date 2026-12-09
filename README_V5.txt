SES TNS V5 — development prototype, not approved for emergency navigation

UPDATE EXISTING GITHUB REPOSITORY
1. Extract the ZIP. Upload all five application files (index.html, app.js, gpu.js, style.css, sw.js) to the ROOT of your existing ses-tns repository, replacing old versions. Keep icon.png and manifest.webmanifest already in the repository. README_V5.txt is optional.
2. Commit changes and confirm the Pages workflow succeeds.
3. Open the app ONLINE in Chrome/Edge and press Ctrl+Shift+R. If the old version remains, close other app tabs, reopen online and refresh. Do NOT clear site data; that can remove your stored map.
4. Confirm the engine status says V5 • GPU vector rendering. If it says compatibility renderer, the GPU engine did not initialise; the old Canvas fallback remains available. Keep your original Overpass JSON as a backup.
5. In Official height clearance & structures, click Download official height clearances and Download official structures. If the browser cannot fetch the API, open the adjacent API/manual download link, save the GeoJSON and import it using the corresponding file button. Confirm nonzero record counts. No actual government records are bundled.
6. Teal H = imported height clearance record; teal S = imported government structure. Other symbols show OSM and older DTP CSV data. Clicking nearby records does NOT establish that they describe the selected road/bridge. Confirm direction and location.
7. Enter measured truck height, width, length, loaded mass and axle load. A reported positive difference is not clearance approval. Verify current posted restrictions, road conditions and approved operating margins.
8. On iPhone open the deployed site in Safari while online, add to home screen, then download/import local datasets on that device. Allow the app and the pinned MapLibre runtime to cache, reopen online, then test by closing/reopening in airplane mode. Browser storage can be evicted.

TECHNICAL NOTES
MapLibre GL JS 5.11.0 loads from jsDelivr at first online use and is cached by the service worker when available. GeoJSON is processed into internal vector tiles; no external basemap tiles are used. Existing IndexedDB map and DTP CSV keys are preserved. If MapLibre cannot load, Canvas fallback supports government marker display. No externally prebuilt vector tiles are included.
Government endpoints are based on the VicRoads published API documentation. Network and browser policy restrictions prevented fetching the real payload and conducting a live browser/GPU test in this environment. JavaScript syntax and selected parsing/unit conversion checks passed using synthetic data. Live endpoint/schema compatibility, GPU performance, offline persistence and iPhone behaviour require testing. This is a development prototype; no official SES endorsement or route certification. No truck route engine, comprehensive official weight/access dataset or verified Melway grid integration included.
