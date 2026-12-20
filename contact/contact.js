const ribbonCanvas = document.getElementById("ribbon-shader");

async function initializeRibbon() {
  try {
    const { createShader } = await import(
      "https://cdn.jsdelivr.net/npm/shaders@5/dist/js/bundle.js"
    );

    await createShader(ribbonCanvas, {
      components: [
        { type: "SolidColor", props: { color: "#141414" } },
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
  } catch (error) {
    console.error("[contact] ribbon shader failed:", error);
  }
}

initializeRibbon();