const canvas = document.getElementById("shader");
const page = document.querySelector(".lost");
const loadingCanvas = document.getElementById("loading-shader");
const loadingScreen = document.getElementById("loading-screen");
const loadingText = loadingScreen.querySelector(".loading-text");

const MIN_GYRO_TIME = 2000;   // how long the gyroscope stays up (ms)
const GIVE_UP_AFTER = 12000;  // never stay stuck longer than this (ms)

const loadingFrames = ["...", "..", ".", "..", "..."];
let loadingFrame = 0;

const loadingTimer = window.setInterval(() => {
  loadingFrame = (loadingFrame + 1) % loadingFrames.length;
  loadingText.textContent = `loading${loadingFrames[loadingFrame]}`;
}, 440);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let finished = false;
function finish(useFallback) {
  if (finished) return;
  finished = true;
  window.clearInterval(loadingTimer);
  if (useFallback) page.classList.add("is-fallback");
  loadingScreen.classList.add("is-hidden");
  loadingScreen.setAttribute("aria-hidden", "true");
}

// safety net: never leave the visitor on a blank screen
setTimeout(() => {
  if (!finished) {
    console.warn("[404] timed out, showing plain fallback");
    finish(true);
  }
}, GIVE_UP_AFTER);

async function initializeShader() {
  try {
    const { createShader } = await import(
      "https://cdn.jsdelivr.net/npm/shaders@5/dist/js/bundle.js"
    );

    // 1. Loading gyroscope (same as the home page)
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
        console.error("[404] gyroscope failed:", error);
        return false;
      });

    loadingScreen.classList.add("is-ready");
    const gyroShownAt = performance.now();

    await createShader(canvas, {
      components: [
        { type: "SolidColor", props: { color: "#141414" } },
        {
          type: "Text",
          props: {
            text: "404",
            fontFamily: "Inter",
            fontWeight: 800,
            fontSize: 0.42,
            letterSpacing: -0.06,
            color: "#edd8d8",
            center: { x: 0.5, y: 0.5 },
          },
        },
        {
          type: "PrismaticGlass",
          props: {
            center: { x: 0.5, y: 0.62 }, 
            scale: 1.3,
            shape: {
              type: "ribbon3D",
              width: 0.15,        
              thickness: 0.03,     
              length: 0.38,        
              wave: 0.1,          
              waveFrequency: 7,    
              twist: 140,          
              speed: 0.8,         
              rotX: 12,
              rotY: 18,
              rotZ: 0,
            },
            refraction: 1.9,
            dispersion: 0.9,
            backdrop: 0.5,
            edgeSoftness: 0.08,
            tintColor: "#1c2230",
            absorption: 1.4,
            reflections: 1.5,
            innerFire: 1.4,
            coating: 0.45,
            keyColor: "#fff0d8",
            rimColor: "#9ec2ff",
            lightAngle: 225,
            speed: 0.6,
          },
        },
        {
          type: "Engraving",
          props: {
            contrast: 1.14,
            opacity: 0.1,
            relief: 1.6,
            waviness: 0.99,
          },
        },
      ],
    });

    if (gyroReady) {
      const elapsed = performance.now() - gyroShownAt;
      if (elapsed < MIN_GYRO_TIME) await wait(MIN_GYRO_TIME - elapsed);
    }

    finish(false);
  } catch (error) {
    console.error("[404] 404 scene failed:", error);
    finish(true);
  }
}

initializeShader();