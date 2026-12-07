export const MODE_KEY = "bento-mode";

/**
 * Runs before first paint (inline, above the page) so a stored choice never flashes.
 * With nothing stored, the OS preference decides through the CSS media query.
 */
export const modeScript = `try{var m=localStorage.getItem("${MODE_KEY}");if(m==="dark"||m==="light")document.documentElement.dataset.mode=m}catch(e){}`;
