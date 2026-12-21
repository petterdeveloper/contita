// Carrusel continuo de servicios: muestra siempre las cinco tarjetas
// y permite avanzar en ambas direcciones.
document.addEventListener("DOMContentLoaded", () => {
  const carousel = document.querySelector("#carouselExampleControls.services-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".carousel-inner");
  const previous = carousel.querySelector(".carousel-control-prev");
  const next = carousel.querySelector(".carousel-control-next");
  let moving = false;

  const stepSize = () => {
    const item = track.querySelector(".carousel-item");
    return item ? item.getBoundingClientRect().width : 0;
  };

  const animateTo = (distance, complete) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      track.style.transition = "none";
      track.style.transform = `translate3d(${distance}px, 0, 0)`;
      complete();
      moving = false;
      return;
    }

    const onEnd = event => {
      // Ignore bubbled transitions from cards; only the track motion ends a step.
      if (event.target !== track || event.propertyName !== "transform") return;
      track.removeEventListener("transitionend", onEnd);
      complete();
      moving = false;
    };
    track.addEventListener("transitionend", onEnd);
    track.style.transition = "transform 560ms cubic-bezier(.22,.61,.36,1)";
    track.style.transform = `translate3d(${distance}px, 0, 0)`;
  };

  const advance = () => {
    if (moving || track.children.length < 2) return;
    moving = true;
    animateTo(-stepSize(), () => {
      track.append(track.firstElementChild);
      track.style.transition = "none";
      track.style.transform = "translate3d(0, 0, 0)";
    });
  };

  const retreat = () => {
    if (moving || track.children.length < 2) return;
    moving = true;
    track.style.transition = "none";
    track.prepend(track.lastElementChild);
    track.style.transform = `translate3d(${-stepSize()}px, 0, 0)`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      animateTo(0, () => {});
    }));
  };

  next.addEventListener("click", advance);
  previous.addEventListener("click", retreat);

  // Permite recorrer las tarjetas con gesto horizontal en pantallas táctiles.
  let touchStartX = null;
  track.addEventListener("touchstart", event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", event => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 40) (distance < 0 ? advance : retreat)();
    touchStartX = null;
  }, { passive: true });
});
