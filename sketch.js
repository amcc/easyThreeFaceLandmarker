// See README.md for all the landmarks, categories, and advanced options you can use.

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js";
import {
  startFaceLandmarker,
  leftEyeX,
  leftEyeY,
  leftEyeZ,
  rightEyeX,
  rightEyeY,
  rightEyeZ,
  faceRotationX,
  faceRotationY,
  faceRotationZ,
  mouthX,
  mouthY,
  mouthZ,
  jawOpen,
} from "./easyFaceLandmarker.js";

let width = window.innerWidth;
let height = window.innerHeight;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
camera.position.z = 2;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(width, height);
document.body.appendChild(renderer.domElement);

// turn on the webcam and start FaceLandmarker
startFaceLandmarker({ flipped: true, showVideo: false, camera }); // off
startFaceLandmarker({ flipped: true, showVideo: true, camera }); // full background
startFaceLandmarker({ flipped: true, showVideo: "corner", camera }); // small corner preview

// make two spheres for the eyes
const eyeGeometry = new THREE.BoxGeometry(0.25, 0.25, 0.25);
const eyeMaterial = new THREE.MeshNormalMaterial();
const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
scene.add(leftEye, rightEye);

// make a box for the mouth
const mouthGeometry = new THREE.BoxGeometry(0.25, 0.25, 0.25);
const mouthMaterial = new THREE.MeshNormalMaterial();
const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
scene.add(mouth);

// ---- ANIMATION LOOP ----

function animate() {
  // move the eyes using simple X, Y, Z landmark variables
  leftEye.position.set(leftEyeX, leftEyeY, leftEyeZ);
  rightEye.position.set(rightEyeX, rightEyeY, rightEyeZ);
  leftEye.rotation.set(faceRotationX, faceRotationY, faceRotationZ);
  rightEye.rotation.set(faceRotationX, faceRotationY, faceRotationZ);
  leftEye.scale.setScalar(face.box.width);
  rightEye.scale.setScalar(face.box.width);

  // move the mouth box and grow it as you open your jaw (0 to 1)
  mouth.position.set(mouthX, mouthY, mouthZ);
  const mouthSize = jawOpen * 3;
  mouth.scale.set(mouthSize, mouthSize, mouthSize);
  mouth.rotation.x += 0.01;
  mouth.rotation.y += 0.02;

  // render the scene, then schedule the next frame (~60fps)
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();

// listen for window resizes and update the camera and renderer accordingly
window.addEventListener("resize", () => {
  width = window.innerWidth;
  height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
});
