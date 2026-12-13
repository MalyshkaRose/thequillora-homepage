import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

const container = document.getElementById("dragon-layer");

if (!container) {
    console.error("Dragon layer not found!");
} else {

    // SCENE
    const scene = new THREE.Scene();

    // CAMERA
    const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 0, 12);

    // RENDERER
    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    container.style.position = "fixed";
    container.style.inset = "0";
    container.style.width = "100%";
    container.style.height = "100%";
    container.style.pointerEvents = "none";
    container.style.zIndex = "20";

    container.appendChild(renderer.domElement);

    // LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 2);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 3);
    mainLight.position.set(5, 8, 10);
    scene.add(mainLight);

    const purpleLight = new THREE.PointLight(0x9b4dff, 8, 20);
    purpleLight.position.set(-4, 3, 5);
    scene.add(purpleLight);

    // LOAD DRAGON
    const loader = new GLTFLoader();

    let dragon = null;
    let mixer = null;

    loader.load(
        new URL("../images/quillora-guardian.glb", import.meta.url).href,

        function (gltf) {

            dragon = gltf.scene;

            // NORMALISE MODEL SIZE
            const box = new THREE.Box3().setFromObject(dragon);
            const size = box.getSize(new THREE.Vector3());

            const maxDimension = Math.max(size.x, size.y, size.z);

            dragon.scale.setScalar(3 / maxDimension);

            // CENTRE MODEL
            const centre = box.getCenter(new THREE.Vector3());

            dragon.position.sub(centre);

            scene.add(dragon);

            // MODEL ANIMATIONS, IF AVAILABLE
            if (gltf.animations.length > 0) {

                mixer = new THREE.AnimationMixer(dragon);

                gltf.animations.forEach((clip) => {
                    mixer.clipAction(clip).play();
                });

            }

            console.log("Quillora Guardian loaded!");

        },

        undefined,

        function (error) {
            console.error("Dragon loading error:", error);
        }
    );

    // FLIGHT ANIMATION
    const clock = new THREE.Clock();

    function animate() {

        requestAnimationFrame(animate);

        const delta = clock.getDelta();
        const time = clock.elapsedTime;

        if (mixer) {
            mixer.update(delta);
        }

        if (dragon) {

            const progress = (time % 18) / 18;

            // FLIGHT PATH
            dragon.position.x = -7 + progress * 14;

            dragon.position.y =
                Math.sin(progress * Math.PI * 2) * 1.2;

            dragon.position.z =
                Math.sin(progress * Math.PI) * 1.5;

            // FLIGHT MOVEMENT
            dragon.rotation.z =
                Math.sin(progress * Math.PI * 2) * 0.12;

            dragon.rotation.y =
                Math.sin(progress * Math.PI * 2) * 0.18;

        }

        renderer.render(scene, camera);
    }

    animate();

    // RESPONSIVE SCREEN
    window.addEventListener("resize", () => {

        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(window.innerWidth, window.innerHeight);

    });

}
