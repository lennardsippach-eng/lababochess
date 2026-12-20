"use strict";
/* Start */
leagueEnsure();
renderNav();
render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
