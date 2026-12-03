const typedName = document.querySelector("#typed-name");
const fullName = "Phath Sopheakmeangkuol";
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);
const networkGraphic = document.querySelector(".network-graphic");

const syncNetworkMotion = () => {
  if (!(networkGraphic instanceof SVGSVGElement)) {
    return;
  }

  if (prefersReducedMotion.matches) {
    networkGraphic.pauseAnimations();
  } else {
    networkGraphic.unpauseAnimations();
  }
};

syncNetworkMotion();
prefersReducedMotion.addEventListener("change", syncNetworkMotion);

if (typedName && !prefersReducedMotion.matches) {
  let visibleCharacters = fullName.length;
  let deleting = true;

  const typeNextCharacter = () => {
    if (deleting) {
      visibleCharacters -= 1;
    } else {
      visibleCharacters += 1;
    }

    typedName.textContent = fullName.slice(0, visibleCharacters);

    if (visibleCharacters === fullName.length) {
      deleting = true;
      window.setTimeout(typeNextCharacter, 1600);
      return;
    }

    if (visibleCharacters === 0) {
      deleting = false;
      window.setTimeout(typeNextCharacter, 450);
      return;
    }

    window.setTimeout(typeNextCharacter, deleting ? 55 : 105);
  };

  window.setTimeout(typeNextCharacter, 1600);
}
