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

const revealTargets = document.querySelectorAll(
  ".content-section .section-heading, " +
    ".content-section .portrait-frame, " +
    ".content-section .about-copy, " +
    ".content-section .education-title, " +
    ".content-section .education-card, " +
    ".content-section .skill-group, " +
    ".content-section .project-grid > .project-card, " +
    ".content-section .certificate-card, " +
    ".content-section .contact-content, " +
    ".site-footer",
);
const staggeredGrids = document.querySelectorAll(
  ".education-grid, .skill-grid, .project-grid, .certificate-grid",
);
let revealObserver = null;

const syncScrollReveals = () => {
  revealObserver?.disconnect();
  revealObserver = null;

  if (prefersReducedMotion.matches) {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  if (!("IntersectionObserver" in window)) {
    return;
  }

  staggeredGrids.forEach((grid) => {
    Array.from(grid.children).forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${index * 90}ms`);
    });
  });
  revealTargets.forEach((element) => element.classList.add("reveal"));

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else {
          entry.target.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
  );

  revealTargets.forEach((element) => {
    revealObserver.observe(element);
  });
};

syncScrollReveals();
prefersReducedMotion.addEventListener("change", syncScrollReveals);

const hero = document.querySelector(".hero");
const heroBackground = document.querySelector(".hero-background");
let heroParallaxFrame = 0;

const updateHeroParallax = () => {
  if (!(hero instanceof HTMLElement) || !(heroBackground instanceof HTMLElement)) {
    return;
  }

  const progress = prefersReducedMotion.matches
    ? 0
    : Math.min(window.scrollY / Math.max(hero.offsetHeight, 1), 1);
  heroBackground.style.setProperty(
    "--hero-parallax-y",
    `${progress * 8}px`,
  );
};

const scheduleHeroParallax = () => {
  if (prefersReducedMotion.matches || heroParallaxFrame) {
    return;
  }

  heroParallaxFrame = window.requestAnimationFrame(() => {
    heroParallaxFrame = 0;
    updateHeroParallax();
  });
};

if (hero instanceof HTMLElement && heroBackground instanceof HTMLElement) {
  window.addEventListener("scroll", scheduleHeroParallax, { passive: true });
  window.addEventListener("resize", scheduleHeroParallax);
  prefersReducedMotion.addEventListener("change", () => {
    if (prefersReducedMotion.matches) {
      window.cancelAnimationFrame(heroParallaxFrame);
      heroParallaxFrame = 0;
    }
    updateHeroParallax();
  });
  updateHeroParallax();
}

const heroAtmosphere = document.querySelector(".hero-atmosphere");

if (heroAtmosphere instanceof HTMLCanvasElement) {
  const context = heroAtmosphere.getContext("2d");

  if (context) {
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let lastTimestamp = 0;
    let particles = [];
    let windWisps = [];

    const drawAtmosphere = (timestamp) => {
      const delta = lastTimestamp
        ? Math.min((timestamp - lastTimestamp) / 1000, 0.05)
        : 0;
      lastTimestamp = timestamp;
      context.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.x += particle.speed * delta;
        if (particle.x > width + particle.radius) {
          particle.x = -particle.radius;
        }

        const y =
          particle.y +
          Math.sin(timestamp * particle.frequency + particle.phase) *
            particle.amplitude;
        context.beginPath();
        context.arc(particle.x, y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(231, 183, 122, ${particle.opacity})`;
        context.shadowBlur = particle.radius * 5;
        context.shadowColor = "rgba(231, 183, 122, 0.65)";
        context.fill();
      });

      context.shadowBlur = 0;
      windWisps.forEach((wisp) => {
        wisp.x += wisp.speed * delta;
        if (wisp.x > width + wisp.length) {
          wisp.x = -wisp.length;
        }

        const y =
          wisp.y * height +
          Math.sin(timestamp * wisp.frequency + wisp.phase) * 8;
        const gradient = context.createLinearGradient(
          wisp.x,
          y,
          wisp.x + wisp.length,
          y,
        );
        gradient.addColorStop(0, "rgba(202, 216, 224, 0)");
        gradient.addColorStop(0.5, `rgba(202, 216, 224, ${wisp.opacity})`);
        gradient.addColorStop(1, "rgba(202, 216, 224, 0)");

        context.beginPath();
        context.moveTo(wisp.x, y);
        context.bezierCurveTo(
          wisp.x + wisp.length * 0.3,
          y - wisp.curve,
          wisp.x + wisp.length * 0.65,
          y + wisp.curve,
          wisp.x + wisp.length,
          y,
        );
        context.strokeStyle = gradient;
        context.lineWidth = wisp.width;
        context.stroke();
      });
    };

    const animateAtmosphere = (timestamp) => {
      drawAtmosphere(timestamp);
      if (!prefersReducedMotion.matches) {
        animationFrame = window.requestAnimationFrame(animateAtmosphere);
      }
    };

    const syncAtmosphereMotion = () => {
      window.cancelAnimationFrame(animationFrame);
      lastTimestamp = 0;
      drawAtmosphere(performance.now());
      if (!prefersReducedMotion.matches) {
        animationFrame = window.requestAnimationFrame(animateAtmosphere);
      }
    };

    const resizeAtmosphere = () => {
      const bounds = heroAtmosphere.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      heroAtmosphere.width = Math.round(width * pixelRatio);
      heroAtmosphere.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      particles = Array.from({ length: 26 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.6 + Math.random() * 1.5,
        speed: 5 + Math.random() * 15,
        opacity: 0.18 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        frequency: 0.0005 + Math.random() * 0.0008,
        amplitude: 2 + Math.random() * 8,
      }));
      windWisps = Array.from({ length: 4 }, () => ({
        x: Math.random() * width,
        y: Math.random(),
        length: 120 + Math.random() * 220,
        speed: 7 + Math.random() * 15,
        width: 10 + Math.random() * 18,
        opacity: 0.025 + Math.random() * 0.045,
        phase: Math.random() * Math.PI * 2,
        frequency: 0.0003 + Math.random() * 0.0005,
        curve: 8 + Math.random() * 18,
      }));

      syncAtmosphereMotion();
    };

    window.addEventListener("resize", resizeAtmosphere);
    prefersReducedMotion.addEventListener("change", syncAtmosphereMotion);
    resizeAtmosphere();
  }
}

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

