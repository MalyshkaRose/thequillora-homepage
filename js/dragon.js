import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

const container = document.getElementById("dragon-layer");

if (!container) {
    console.error("Dragon layer not found.");
} else {

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        40,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    container.style.position = "fixed";
    container.style.inset = "0";
    container.style.pointerEvents = "none";
    container.style.zIndex = "20";

    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 2));

    const mainLight = new THREE.DirectionalLight(0xffffff, 3);
    mainLight.position.set(5, 8, 10);
    scene.add(mainLight);

    const purpleLight = new THREE.PointLight(0x9b4dff, 4, 30);
    purpleLight.position.set(-4, 3, 5);
    scene.add(purpleLight);

    const loader = new GLTFLoader();

    let flightGroup = null;
    let mixer = null;

    let flapAction = null;
    let glideAction = null;
    let currentAction = null;

    let animationTimer = 0;

    loader.load(
        new URL("../images/quillora-animated-dragon.glb", import.meta.url).href,

        (gltf) => {

            const dragon = gltf.scene;

            const box = new THREE.Box3().setFromObject(dragon);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            const maxDimension = Math.max(size.x, size.y, size.z);

            // Smaller dragon
            dragon.scale.setScalar(1.4 / maxDimension);

            dragon.position.set(
                -center.x,
                -center.y,
                -center.z
            );

            flightGroup = new THREE.Group();
            flightGroup.add(dragon);
            scene.add(flightGroup);

            // Animation setup
            mixer = new THREE.AnimationMixer(dragon);

            console.log(
                "Available dragon animations:",
                gltf.animations.map(clip => clip.name)
            );

            const findAnimation = (keyword) => {
                return gltf.animations.find(clip =>
                    clip.name.toLowerCase().includes(keyword.toLowerCase())
                );
            };

            const flapClip = findAnimation("fly flap");
            const glideClip = findAnimation("fly glide");

            if (flapClip) {
                flapAction = mixer.clipAction(flapClip);
            }

            if (glideClip) {
                glideAction = mixer.clipAction(glideClip);
            }

            // Start with flying animation
            if (flapAction) {
                currentAction = flapAction;
                flapAction.play();
            } else if (glideAction) {
                currentAction = glideAction;
                glideAction.play();
            } else if (gltf.animations.length) {
                currentAction = mixer.clipAction(gltf.animations[0]);
                currentAction.play();
            }

            console.log("Quillora animated dragon loaded!");
        },

        undefined,

        (error) => {
            console.error("Dragon loading failed:", error);
        }
    );

    const clock = new THREE.Clock();

    function animate() {

        requestAnimationFrame(animate);

        const delta = clock.getDelta();
        const time = clock.elapsedTime;

        if (mixer) {
            mixer.update(delta);
        }

        if (flightGroup) {

            // Smooth flight across the upper part of the page
            const progress = (time % 24) / 24;

            const width = Math.min(5.5, window.innerWidth / 180);

            flightGroup.position.x =
                -width + progress * width * 2;

            flightGroup.position.y =
                2.5 + Math.sin(progress * Math.PI * 2) * 0.55;

            flightGroup.position.z = 0;

            flightGroup.rotation.z =
                Math.sin(progress * Math.PI * 2) * 0.08;

            flightGroup.rotation.y =
                Math.sin(progress * Math.PI * 2) * 0.12;

            // Alternate between flap and glide
            animationTimer += delta;

            if (animationTimer > 5) {

                animationTimer = 0;

                if (flapAction && glideAction) {

                    const nextAction =
                        currentAction === flapAction
                            ? glideAction
                            : flapAction;

                    nextAction.reset();
                    nextAction.play();

                    currentAction.crossFadeTo(nextAction, 1, false);

                    currentAction = nextAction;
                }
            }
        }

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener("resize", () => {

        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
