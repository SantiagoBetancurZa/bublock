// ui/nueva/puntero.js · Headache Ball · lo que hace de puntero con el dedo (ui/nueva/puntero.css): cada toque (o clic) fuera del
// lienzo de la partida deja un aro de obra que se abre y se apaga. Los cursores del ratón son solo CSS. Sin movimiento, nada.
(function () {
  "use strict";
  const quieto = () => {
    const ui = document.getElementById("ui");
    if (ui && ui.classList.contains("acc-sin-movimiento")) return true;
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  };
  let vivos = 0;
  addEventListener("pointerdown", (e) => {
    if (window.DESNUDO || quieto() || vivos > 5) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // en la partida, los toques sobre el lienzo son el juego: ahí no se pinta nada encima
    const t = e.target;
    if (t && t.id === "juego" && document.documentElement.classList.contains("mo-partida")) return;
    const aro = document.createElement("span");
    aro.className = "nv-toque";
    aro.setAttribute("aria-hidden", "true");
    aro.style.transform = "";
    aro.style.left = e.clientX + "px";
    aro.style.top = e.clientY + "px";
    document.body.appendChild(aro);
    vivos++;
    const quitar = () => { if (aro.isConnected) { aro.remove(); vivos--; } };
    aro.addEventListener("animationend", quitar);
    setTimeout(quitar, 600);
  }, { capture: true, passive: true });
})();
