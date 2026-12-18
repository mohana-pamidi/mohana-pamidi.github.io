import "./style.css";
import { initTheme } from "./theme.js";
import { startSky } from "./sky3d.js";
import { loadPageContent } from "./content.js";
import { initNavigation } from "./nav.js";

initTheme();
startSky(document.getElementById("sky"));
initNavigation();
loadPageContent();
