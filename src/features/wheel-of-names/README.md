# Wheel of Names

The React feature preserves the URL-driven name list, 0–30 second spin duration, optional winner removal, shuffle and sort actions, sample list, sound toggle, winner dialog and recent-pick history. The active app is client-side and does not use a server or persist application state between visits.

The original page is retained in `tests/fixtures/wheel-of-names.html` for regression checks. The published theme stylesheet URL remains available. The shared interface uses the Technical Console shell; the wheel keeps its original multicolour segments. The duration slider now exposes the full 0–30 second range already accepted by the URL parser.

Browser and unit checks compare winner indexing and URL state with the original behavior. They do not establish cryptographic randomness, physical-device audio behavior or assistive-technology certification.
