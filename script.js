const canvas = document.getElementById("shader");
const loadingCanvas = document.getElementById("loading-shader");
const loadingScreen = document.getElementById("loading-screen");
const loadingText = loadingScreen.querySelector(".loading-text");

function setupNav() {
  const nav = document.querySelector(".nav");
  const links = [...nav.querySelectorAll("a")];

  function resetNav() {
    links.forEach((link) => {
      link.classList.remove("is-active", "sibling-close", "sibling-far");
      link.style.removeProperty("--arc-y");
    });
  }

  function activateLink(activeIndex) {
    links.forEach((link, index) => {
      const offset = index - activeIndex;
      link.classList.toggle("is-active", offset === 0);
      link.classList.toggle("sibling-close", Math.abs(offset) === 1);
      link.classList.toggle("sibling-far", Math.abs(offset) === 2);
      link.style.setProperty("--arc-y", `${offset * 2}px`);
    });
  }

  links.forEach((link, index) => {
    link.addEventListener("mouseenter", () => activateLink(index));
    link.addEventListener("focus", () => activateLink(index));
  });

  nav.addEventListener("pointerleave", resetNav);
  nav.addEventListener("focusout", (event) => {
    if (!nav.contains(event.relatedTarget)) resetNav();
  });
}

setupNav();

const MIN_GYRO_TIME = 2000;

const loadingFrames = ["...", "..", ".", "..", "..."];
let loadingFrame = 0;

const loadingTimer = window.setInterval(() => {
  loadingFrame = (loadingFrame + 1) % loadingFrames.length;
  loadingText.textContent = `loading${loadingFrames[loadingFrame]}`;
}, 440);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function initializeShader() {
  try {
    const { createShader } = await import(
      "https://cdn.jsdelivr.net/npm/shaders@5/dist/js/bundle.js"
    );

    const gyroReady = await createShader(loadingCanvas, {
      components: [

        { type: "SolidColor", props: { color: "#000000" } },
        {
          type: "PrismaticGlass",
          props: {
            scale: 0.75,
            shape: {
              type: "gyroscope3D",
              radius: 0.35,
              width: 0.1,
              thickness: 0.028,
              rounding: 0.006,
              core: 0.14,
              speed: 1,
              rotX: 15,
              rotY: 0,
              rotZ: 0,
            },
            refraction: 1.9,
            dispersion: 1,
            backdrop: 0.42,
            bevel: 0.18,
            edgeSoftness: 0.1,
            tintColor: "#d7f4ff",
            absorption: 0.2,
            reflections: 1.6,
            innerFire: 2,
            coating: 0.5,
            keyColor: "#fff0d8",
            rimColor: "#9ec2ff",
            lightAngle: 225,
            speed: 0.8,
          },
        },
      ],
    })
      .then(() => true)
      .catch((error) => {
        console.error("Failed to initialize loading shader:", error);
        return false;
      });

    loadingScreen.classList.add("is-ready");
    const gyroShownAt = performance.now();

    const backgroundComponents = [
      { type: "SolidColor", props: { color: "#141414" } },
      { type: "FlowingGradient", props: { colorD: "#c9552a", opacity: 0 } },
      {
        type: "Engraving",
        props: { contrast: 1.14, opacity: 0.1, relief: 1.6, waviness: 0.99 },
      },
    ];

    if (!document.documentElement.hasAttribute("data-no-blob")) {
      backgroundComponents.push({
        type: "Blob",
        props: {
          center: { x: 0.54, y: 1 },
          seed: 21,
          softness: 1,
          speed: 1.2,
          stops: [
            { color: "#ff6b35", position: 0 },
            { color: "#e91e63", position: 1 },
          ],
        },
      });
    }

    backgroundComponents.push({
      type: "CursorRipples",
      props: { edges: "transparent", intensity: 0.4 },
    });

    await createShader(canvas, {
      components: backgroundComponents,
    });

    if (gyroReady) {
      const elapsed = performance.now() - gyroShownAt;
      if (elapsed < MIN_GYRO_TIME) await wait(MIN_GYRO_TIME - elapsed);
    }

    window.clearInterval(loadingTimer);
    loadingScreen.classList.add("is-hidden");
    loadingScreen.setAttribute("aria-hidden", "true");
  } catch (error) {
    window.clearInterval(loadingTimer);
    loadingScreen.classList.add("is-ready", "is-error");
    loadingText.textContent = "couldn't load the shader";
    console.error("Failed to initialize shader:", error);
  }
}

initializeShader();