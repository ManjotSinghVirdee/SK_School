const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-navigation");
const eventsTrigger = document.querySelector(".nav-events-trigger");
const eventsMenuItem = document.querySelector(".nav-events");
const hoverableEvents = window.matchMedia("(min-width: 760px) and (hover: hover) and (pointer: fine)");
let eventsCloseTimer;
let eventsOpenedByHover = false;
const isLocalSpeechPageAvailable = location.hostname === "localhost"
  || location.hostname === "127.0.0.1"
  || location.protocol === "file:";

document.querySelectorAll(".local-speech-link").forEach((link) => {
  link.hidden = !isLocalSpeechPageAvailable;
});

const setEventsDropdown = (open) => {
  if (!eventsTrigger || !eventsMenuItem) return;
  window.clearTimeout(eventsCloseTimer);
  if (!open) eventsOpenedByHover = false;
  eventsTrigger.setAttribute("aria-expanded", String(open));
  eventsMenuItem.classList.toggle("is-open", open);
};

if (eventsTrigger && eventsMenuItem) {
  eventsTrigger.addEventListener("click", () => {
    if (eventsOpenedByHover) {
      eventsOpenedByHover = false;
      setEventsDropdown(true);
      return;
    }
    setEventsDropdown(eventsTrigger.getAttribute("aria-expanded") !== "true");
  });

  eventsMenuItem.addEventListener("mouseenter", () => {
    if (hoverableEvents.matches) {
      eventsOpenedByHover = eventsTrigger.getAttribute("aria-expanded") !== "true";
      setEventsDropdown(true);
    }
  });

  eventsMenuItem.addEventListener("mouseleave", () => {
    if (hoverableEvents.matches) {
      eventsOpenedByHover = false;
      eventsCloseTimer = window.setTimeout(() => {
        if (!eventsMenuItem.contains(document.activeElement)) {
          setEventsDropdown(false);
        }
      }, 150);
    }
  });

  eventsMenuItem.addEventListener("focusout", (event) => {
    if (!eventsMenuItem.contains(event.relatedTarget)) {
      setEventsDropdown(false);
    }
  });
}

if (menuButton && navigation) {
  const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";

  const setMenu = (open) => {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    navigation.classList.toggle("is-open", open);
  };

  menuButton.addEventListener("click", () => setMenu(!isOpen()));

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setEventsDropdown(false);
      setMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (eventsTrigger?.getAttribute("aria-expanded") === "true") {
        setEventsDropdown(false);
        eventsTrigger.focus();
      } else if (isOpen()) {
        setMenu(false);
        menuButton.focus();
      }
    }
  });

  document.addEventListener("click", (event) => {
    if (
      eventsTrigger
      && eventsMenuItem
      && eventsTrigger.getAttribute("aria-expanded") === "true"
      && !eventsMenuItem.contains(event.target)
    ) {
      setEventsDropdown(false);
    }
    if (isOpen() && !navigation.contains(event.target) && !menuButton.contains(event.target)) {
      setEventsDropdown(false);
      setMenu(false);
    }
  });

  const desktopNavigation = window.matchMedia("(min-width: 1000px)");
  const handleDesktopNavigationChange = (e) => {
    if (e.matches) {
      setEventsDropdown(false);
      setMenu(false);
    }
  };
  if (desktopNavigation.addEventListener) {
    desktopNavigation.addEventListener("change", handleDesktopNavigationChange);
  } else {
    desktopNavigation.addListener(handleDesktopNavigationChange);
  }
}

document.querySelectorAll("[data-unavailable-link]").forEach((link) => {
  link.addEventListener("click", (event) => event.preventDefault());
});

const eventCarousel = document.querySelector("[data-event-carousel]");

if (eventCarousel) {
  const track = eventCarousel.querySelector(".event-carousel-track");
  const slides = Array.from(track.querySelectorAll(".event-carousel-slide"));
  const stepItems = Array.from(eventCarousel.querySelectorAll(".event-carousel-step-item"));
  const stepButtons = stepItems.map((item) => item.querySelector(".event-carousel-step-button"));
  const staticSteps = stepItems.map((item) => item.querySelector(".event-carousel-step-static"));
  const previousButton = eventCarousel.querySelector(".event-carousel-previous");
  const nextButton = eventCarousel.querySelector(".event-carousel-next");
  const liveRegion = eventCarousel.querySelector(".event-carousel-live");

  if (slides.length > 0 && slides.length === stepButtons.length) {
    const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let currentIndex = -1;
    let scrollTimer;
    let animationFrame = 0;
    let previousScrollSnap = "";
    let previousScrollBehavior = "";

    const setCurrent = (index, announce) => {
      currentIndex = index;
      slides.forEach((slide, slideIndex) => {
        const isCurrent = slideIndex === index;
        slide.toggleAttribute("inert", !isCurrent);
        if (isCurrent) {
          slide.removeAttribute("aria-hidden");
        } else {
          slide.setAttribute("aria-hidden", "true");
        }
      });

      stepButtons.forEach((button, buttonIndex) => {
        if (buttonIndex === index) {
          button.setAttribute("aria-current", "step");
        } else {
          button.removeAttribute("aria-current");
        }
      });

      previousButton.setAttribute("aria-disabled", String(index === 0));
      nextButton.setAttribute("aria-disabled", String(index === slides.length - 1));

      if (announce) {
        const title = slides[index].querySelector("h3").textContent.trim();
        liveRegion.textContent = `Event ${index + 1} of ${slides.length}: ${title}`;
      }
    };

    const getScrollPosition = (index) => {
      const trackLeft = track.getBoundingClientRect().left;
      const slideLeft = slides[index].getBoundingClientRect().left;
      return track.scrollLeft + slideLeft - trackLeft;
    };

    const restoreTrackStyles = () => {
      track.style.scrollSnapType = previousScrollSnap;
      track.style.scrollBehavior = previousScrollBehavior;
      previousScrollSnap = "";
      previousScrollBehavior = "";
    };

    const cancelSlideAnimation = () => {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
      restoreTrackStyles();
    };

    const scrollToSlide = (index, smooth) => {
      cancelSlideAnimation();
      const position = getScrollPosition(index);
      if (!smooth) {
        track.scrollLeft = position;
        return;
      }

      const start = track.scrollLeft;
      const distance = position - start;
      const startTime = performance.now();
      previousScrollSnap = track.style.scrollSnapType;
      previousScrollBehavior = track.style.scrollBehavior;
      track.style.scrollSnapType = "none";
      track.style.scrollBehavior = "auto";
      const animate = (time) => {
        const progress = Math.min((time - startTime) / 300, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        track.scrollLeft = start + distance * easedProgress;

        if (progress < 1) {
          animationFrame = window.requestAnimationFrame(animate);
        } else {
          track.scrollLeft = position;
          animationFrame = 0;
          restoreTrackStyles();
        }
      };

      animationFrame = window.requestAnimationFrame(animate);
    };

    const navigateTo = (index) => {
      if (index < 0 || index >= slides.length || index === currentIndex) return;
      setCurrent(index, true);
      scrollToSlide(index, !prefersReducedMotion());
    };

    const defaultIndex = Math.max(0, slides.findIndex((slide) => slide.hasAttribute("data-default-open")));
    setCurrent(defaultIndex, false);
    scrollToSlide(defaultIndex, false);

    staticSteps.forEach((step) => {
      step.hidden = true;
    });
    stepButtons.forEach((button, index) => {
      button.hidden = false;
      button.addEventListener("click", () => navigateTo(index));
    });
    previousButton.hidden = false;
    nextButton.hidden = false;

    previousButton.addEventListener("click", () => {
      if (previousButton.getAttribute("aria-disabled") !== "true") {
        navigateTo(currentIndex - 1);
      }
    });
    nextButton.addEventListener("click", () => {
      if (nextButton.getAttribute("aria-disabled") !== "true") {
        navigateTo(currentIndex + 1);
      }
    });

    eventCarousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        navigateTo(currentIndex + (event.key === "ArrowRight" ? 1 : -1));
      }
    });

    track.addEventListener("scroll", () => {
      if (animationFrame) {
        window.clearTimeout(scrollTimer);
        return;
      }

      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (animationFrame) return;

        const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
        const nearestIndex = slides.reduce((nearest, slide, index) => {
          const bounds = slide.getBoundingClientRect();
          const distance = Math.abs(bounds.left + bounds.width / 2 - trackCenter);
          const nearestBounds = slides[nearest].getBoundingClientRect();
          const nearestDistance = Math.abs(nearestBounds.left + nearestBounds.width / 2 - trackCenter);
          return distance < nearestDistance ? index : nearest;
        }, 0);

        if (nearestIndex !== currentIndex) {
          setCurrent(nearestIndex, true);
        }
      }, 100);
    }, { passive: true });
    track.addEventListener("pointerdown", cancelSlideAnimation, { passive: true });
    track.addEventListener("touchstart", cancelSlideAnimation, { passive: true });
    track.addEventListener("wheel", cancelSlideAnimation, { passive: true });
  }
}
