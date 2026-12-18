import "./style.css";
import { startSky } from "./sky3d.js";
import { loadPageContent } from "./content.js";
import { initNavigation } from "./nav.js";

startSky(document.getElementById("sky"));
initNavigation();
loadPageContent();
