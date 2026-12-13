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

    const purpleLight = new THREE.PointLight(0x9b4dff, 5, 30);
    purpleLight.position.set(-4, 3, 5);
    scene.add(purpleLight);

    const loader = new GLTFLoader();

    let dragon = null;
    let mixer = null;

    loader.load(
        new URL("../images/quillora-animated-dragon.glb", import.meta.url).href,

        (gltf) => {

            dragon = gltf.scene;

            const box = new THREE.Box3().setFromObject(dragon);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            const maxDimension = Math.max(size.x, size.y, size.z);

            dragon.scale.setScalar(3 / maxDimension);
            dragon.position.sub(center);

            scene.add(dragon);

            if (gltf.animations.length) {
                mixer = new THREE.AnimationMixer(dragon);

                gltf.animations.forEach((clip) => {
                    mixer.clipAction(clip).play();
                });
            }

            console.log("Quillora Guardian loaded successfully!");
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

        if (dragon) {

            const progress = (time % 20) / 20;

            dragon.position.x = -7 + progress * 14;

            dragon.position.y =
                Math.sin(progress * Math.PI * 2) * 1.5;

            dragon.rotation.z =
                Math.sin(progress * Math.PI * 2) * 0.12;

            dragon.rotation.y =
                Math.sin(progress * Math.PI * 2) * 0.15;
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
