const socialCards = document.querySelectorAll(".social-card");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (finePointer.matches && !reducedMotion.matches) {
  socialCards.forEach((card) => {
    const resetTilt = () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    };

    card.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") {
        return;
      }

      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;

      card.style.setProperty("--tilt-x", `${-y * 8}deg`);
      card.style.setProperty("--tilt-y", `${x * 10}deg`);
    });

    card.addEventListener("pointerleave", resetTilt);
    card.addEventListener("pointercancel", resetTilt);
  });
}

const scrollDepthElements = document.querySelectorAll("[data-scroll-depth]");

if (!reducedMotion.matches && scrollDepthElements.length > 0) {
  let scrollFramePending = false;
  let scrollEndTimeout;

  const updateScrollDepth = () => {
    scrollFramePending = false;

    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    scrollDepthElements.forEach((element) => {
      const bounds = element.getBoundingClientRect();
      const centerY = bounds.top + bounds.height / 2;
      const progress = Math.max(-1, Math.min(1, (viewportHeight * 0.52 - centerY) / (viewportHeight * 0.8)));
      const depth = Number(element.dataset.scrollDepth);
      const centerWeight = 1 - Math.abs(progress);

      element.style.setProperty("--scroll-y", `${(progress * depth).toFixed(2)}px`);
      element.style.setProperty("--scroll-z", `${(8 + centerWeight * 54).toFixed(2)}px`);

      if (element.hasAttribute("data-scroll-tilt")) {
        const centerX = bounds.left + bounds.width / 2;
        const horizontalProgress = Math.max(-1, Math.min(1, (centerX - viewportWidth / 2) / Math.max(viewportWidth / 2, 1)));
        const rotateY = Math.max(-26, Math.min(26, horizontalProgress * 20 + progress * 8));
        const scale = 0.94 + centerWeight * 0.1;

        element.style.setProperty("--scroll-rotate-x", `${(progress * 24).toFixed(2)}deg`);
        element.style.setProperty("--scroll-rotate-y", `${rotateY.toFixed(2)}deg`);
        element.style.setProperty("--scroll-scale", scale.toFixed(3));
      }

      if (element.matches(".social-card")) {
        const shadowY = 12 + centerWeight * 30;
        const shadowBlur = 28 + centerWeight * 52;
        const shadowOpacity = 0.08 + centerWeight * 0.1;

        element.style.setProperty("--scroll-shadow", `0 ${shadowY.toFixed(0)}px ${shadowBlur.toFixed(0)}px rgb(81 20 30 / ${shadowOpacity.toFixed(2)})`);
      }
    });
  };

  const scheduleScrollDepthUpdate = () => {
    document.documentElement.classList.add("is-scrolling");

    if (!scrollFramePending) {
      window.requestAnimationFrame(updateScrollDepth);
      scrollFramePending = true;
    }

    window.clearTimeout(scrollEndTimeout);
    scrollEndTimeout = window.setTimeout(() => {
      document.documentElement.classList.remove("is-scrolling");
    }, 120);
  };

  window.addEventListener("scroll", scheduleScrollDepthUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollDepthUpdate);
  scheduleScrollDepthUpdate();
}
