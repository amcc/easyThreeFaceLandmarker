# 🚀 MediaPipe easyThreeFaceLandmarker

[view a demo](https://lab.amcc.io/easyThreeFaceLandmarker/)

`easyThreeFaceLandmarker` lets you easily use [MediaPipe FaceLandmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) inside a simple beginner [Three.js](https://threejs.org/) project without worrying about async setup, coordinate conversions, or crashing when no face is in view. You can just have fun - then learn the deeper stuff later.

It automatically converts MediaPipe's landmarks into Three.js 3D world coordinates (`(0, 0, 0)` at the centre of the screen, `+y` up, `+z` toward the camera) and can be used in 2 ways:

1. **The simple way:** import individual variables for key parts of the face like `noseX`, `noseY`, `noseZ`, head rotation like `faceRotationX`, `faceRotationY`, `faceRotationZ`, and simple numbers from `0` to `1` for facial expressions like `jawOpen`, `mouthSmileLeft` or `eyeBlinkLeft`. No loops or `if` statements needed!
2. **The `face` object way:** import `face` and access everything through object notation - `face.nose.x`, `face.nose.y`, `face.nose.z`, `face.rotation.y`, or `face.categories.jawOpen`. This keeps your imports short and is a great stepping stone to working with real 3D & ML data structures.

To stop errors when no face is detected, all variables, all 478 landmarks and all 52 expression categories are pre-filled with safe default values right away. If you want to see how this works, open [easyFaceLandmarker.js](./easyFaceLandmarker.js).

## Quick examples

1. The simple way:

```js
import {
  startFaceLandmarker,
  noseX,
  noseY,
  noseZ,
  mouthX,
  mouthY,
  mouthZ,
  jawOpen,
} from "./easyFaceLandmarker.js";

// inside animate():
noseMesh.position.set(noseX, noseY, noseZ);
mouthMesh.position.set(mouthX, mouthY, mouthZ);
mouthMesh.scale.setScalar(jawOpen * 3);
```

2. Using the `face` object:

```js
import { startFaceLandmarker, face } from "./easyFaceLandmarker.js";

// inside animate():
noseMesh.position.set(face.nose.x, face.nose.y, face.nose.z);
mouthMesh.position.set(face.mouth.x, face.mouth.y, face.mouth.z);
mouthMesh.scale.setScalar(face.categories.jawOpen * 3);
```

## Running locally

Because this project uses ES modules and webcam access, open it through a local web server (not by double-clicking `index.html`):

- VS Code **Live Server** extension, or
- `python3 -m http.server` in this folder, then open `http://localhost:8000`

## Documentation

### Starting FaceLandmarker

Call `startFaceLandmarker()` in `sketch.js`:

```js
startFaceLandmarker({ flipped: true, showVideo: true, camera });
```

You can also call `startFaceLandmarker()` with no options at all (it will turn on the webcam, mirror it, and match the default `three-starter` camera automatically), pass in your own `<video>` or `<img>` element, or customise options:

```js
startFaceLandmarker({
  flipped: true, // mirror X coordinates like a mirror (default: true for webcam)
  showVideo: true, // true (behind canvas), "corner" (small preview), or false (hidden)
  camera, // optional Three.js camera so 3D landmarks match your camera view
  scale: 3, // optional manual world height in Three.js units (if not passing camera)
  numFaces: 2, // track more than one face (default is 1)
  onReady: () => console.log("Ready!"), // optional callback when model is loaded
  onResults: (faces) => {}, // optional callback on each frame (or pass as 3rd argument)
});
```

> Note: When using `showVideo: true`, pass `{ antialias: true, alpha: true }` to `new THREE.WebGLRenderer(...)` so the webcam shows behind your 3D scene. If you want an opaque Three.js background colour, use `showVideo: false` or `showVideo: "corner"`.

### Full list of `X`, `Y` and `Z` simple variables you can import

```
noseX, noseY, noseZ
noseBridgeX, noseBridgeY, noseBridgeZ
foreheadX, foreheadY, foreheadZ
chinX, chinY, chinZ
leftEyeX, leftEyeY, leftEyeZ
rightEyeX, rightEyeY, rightEyeZ
leftIrisX, leftIrisY, leftIrisZ
rightIrisX, rightIrisY, rightIrisZ
leftEyebrowX, leftEyebrowY, leftEyebrowZ
rightEyebrowX, rightEyebrowY, rightEyebrowZ
mouthX, mouthY, mouthZ
upperLipX, upperLipY, upperLipZ
lowerLipX, lowerLipY, lowerLipZ
mouthLeftX, mouthLeftY, mouthLeftZ
mouthRightX, mouthRightY, mouthRightZ
leftCheekX, leftCheekY, leftCheekZ
rightCheekX, rightCheekY, rightCheekZ
leftEarX, leftEarY, leftEarZ
rightEarX, rightEarY, rightEarZ
```

**Head rotation (in radians, ready for `mesh.rotation`)**

```
faceRotationX
faceRotationY
faceRotationZ
```

### Full list of simple expression (category) variables you can import

MediaPipe FaceLandmarker can detect 52 facial expressions (called blendshapes or categories). Each one gives you a number between `0` (relaxed) and `1` (full expression).

**Eyes & Gaze**

```
eyeBlinkLeft
eyeBlinkRight
eyeWideLeft
eyeWideRight
eyeSquintLeft
eyeSquintRight
eyeLookUpLeft
eyeLookUpRight
eyeLookDownLeft
eyeLookDownRight
eyeLookInLeft
eyeLookInRight
eyeLookOutLeft
eyeLookOutRight
```

**Eyebrows**

```
browInnerUp
browDownLeft
browDownRight
browOuterUpLeft
browOuterUpRight
```

**Mouth & Jaw**

```
jawOpen
jawForward
jawLeft
jawRight
mouthSmileLeft
mouthSmileRight
mouthFrownLeft
mouthFrownRight
mouthPucker
mouthFunnel
mouthClose
mouthLeft
mouthRight
mouthDimpleLeft
mouthDimpleRight
mouthPressLeft
mouthPressRight
mouthStretchLeft
mouthStretchRight
mouthLowerDownLeft
mouthLowerDownRight
mouthUpperUpLeft
mouthUpperUpRight
mouthRollLower
mouthRollUpper
mouthShrugLower
mouthShrugUpper
```

**Cheeks & Nose**

```
cheekPuff
cheekSquintLeft
cheekSquintRight
noseSneerLeft
noseSneerRight
```

_(MediaPipe's 52nd category, `_neutral`, is available on `face.categories._neutral` and inside `blendshapes`.)_

### Using the `face` object

Each named face part on `face` has an `x`, `y` and `z` value in Three.js world space (for example `face.nose.x`, `face.nose.y`, `face.nose.z`):

```
chin
forehead
leftCheek
leftEar
leftEye
leftEyebrow
leftIris
lowerLip
mouth
mouthLeft
mouthRight
nose
noseBridge
rightCheek
rightEar
rightEye
rightEyebrow
rightIris
upperLip
```

In addition, `face` has:

- `face.detected` (also exported as `faceDetected`) - `true` if a face can be seen on the camera, `false` if not.
- `face.rotation` - an `{ x, y, z }` object with head rotation in radians, ready to copy onto any Three.js mesh (`mesh.rotation.set(face.rotation.x, face.rotation.y, face.rotation.z)`).
- `face.box` - an object with `height`, `width`, `xMax`, `xMin`, `yMax` and `yMin` values in Three.js world units.
- `face.categories` (also exported as `categories`) - an object with all 52 expression scores by name, for instance `face.categories.jawOpen`.
- `face.landmarks` (also exported as `landmarks`) - an array of all 478 3D face points with `x`, `y` and `z` values.
- `face.blendshapes` (also exported as `blendshapes`) - an array of all 52 expression objects (`categoryName`, `score`, `index`).
- `face.matrix` - MediaPipe's column-major 4x4 facial transformation matrix (works directly with `new THREE.Matrix4().fromArray(face.matrix)`).

Other named exports you can import from `./easyFaceLandmarker.js`:

```
landmarks
categories
blendshapes
faceDetected
faceConnections
faceVideo
faces
faceResults
faceLandmarker
stopFaceLandmarker
```

`landmarks` is an array of all 478 points on the face, pre-filled with off-screen values so you can grab a single point without an `if` statement (`mesh.position.set(landmarks[10].x, landmarks[10].y, landmarks[10].z)`) or loop over all of them.

`faceConnections` holds MediaPipe's built-in point connections for drawing 3D outlines and meshes: `lips`, `leftEye`, `rightEye`, `leftEyebrow`, `rightEyebrow`, `leftIris`, `rightIris`, `faceOval`, `tesselation` and `contours`.

## Can I use this like the original MediaPipe FaceLandmarker?

Yes! To access all detected faces (for instance with `startFaceLandmarker({ numFaces: 2, camera })`), import `faces`. To access the raw unmodified MediaPipe output, import `faceResults` (which has `faceLandmarks`, `faceBlendshapes` and `facialTransformationMatrixes`), or `faceLandmarker` for the model itself. [See the original MediaPipe FaceLandmarker documentation](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js).

## Fun Three.js things to try next

### Rotate a 3D box with your head

Use `face.rotation` (or `faceRotationX`, `faceRotationY`, `faceRotationZ`) to turn a 3D shape as you nod, shake, and tilt your head:

```js
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js";
import { startFaceLandmarker, face } from "./easyFaceLandmarker.js";

// ... standard scene, camera, renderer setup ...
startFaceLandmarker({ flipped: true, showVideo: "corner", camera });

const shape = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshNormalMaterial()
);
scene.add(shape);

function animate() {
  shape.rotation.set(face.rotation.x, face.rotation.y, face.rotation.z);

  // grow the box when you smile!
  const smile = (face.categories.mouthSmileLeft + face.categories.mouthSmileRight) / 2;
  shape.scale.setScalar(1 + smile * 0.5);

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
```

### Only show a shape when a face is detected

```js
shape.visible = face.detected;
```

### Put your live webcam video onto a 3D cube

Import `faceVideo` and turn it into a `THREE.VideoTexture`:

```js
import { startFaceLandmarker, face, faceVideo } from "./easyFaceLandmarker.js";

startFaceLandmarker({ flipped: true, showVideo: false, camera });

const videoTexture = new THREE.VideoTexture(faceVideo);
videoTexture.colorSpace = THREE.SRGBColorSpace;

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ map: videoTexture })
);
scene.add(cube);
```

### Draw all 478 face points as a 3D point cloud

```js
import { startFaceLandmarker, landmarks } from "./easyFaceLandmarker.js";

startFaceLandmarker({ flipped: true, showVideo: false, camera });

const positions = new Float32Array(478 * 3);
const pointsGeo = new THREE.BufferGeometry();
pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const points = new THREE.Points(
  pointsGeo,
  new THREE.PointsMaterial({ color: 0x00ffbb, size: 0.03 })
);
scene.add(points);

function animate() {
  for (let i = 0; i < landmarks.length; i++) {
    positions[i * 3] = landmarks[i].x;
    positions[i * 3 + 1] = landmarks[i].y;
    positions[i * 3 + 2] = landmarks[i].z;
  }
  pointsGeo.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
```

### Draw the full 3D wireframe face mesh (`tesselation`)

Swap `faceConnections.tesselation` for `lips`, `leftEye`, `rightEye`, `leftEyebrow`, `rightEyebrow`, `faceOval`, or `contours` to outline a single feature:

```js
import { startFaceLandmarker, face, landmarks, faceConnections } from "./easyFaceLandmarker.js";

startFaceLandmarker({ flipped: true, showVideo: false, camera });

const lineGeo = new THREE.BufferGeometry();
const lineMat = new THREE.LineBasicMaterial({ color: 0x00ffbb });
const meshLines = new THREE.LineSegments(lineGeo, lineMat);
scene.add(meshLines);

function animate() {
  meshLines.visible = face.detected;

  if (face.detected && faceConnections.tesselation.length > 0) {
    const verts = [];
    for (const edge of faceConnections.tesselation) {
      const a = landmarks[edge.start];
      const b = landmarks[edge.end];
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
```

### Multiple faces

Pass `{ numFaces: 2 }` (or more) to `startFaceLandmarker()`, then loop over `faces`:

```js
import { startFaceLandmarker, faces } from "./easyFaceLandmarker.js";

startFaceLandmarker({ flipped: true, showVideo: true, camera, numFaces: 2 });

// inside animate():
faces.forEach((personFace, i) => {
  if (spheres[i]) {
    spheres[i].position.set(personFace.nose.x, personFace.nose.y, personFace.nose.z);
  }
});
```

## 🚀 Why did you make this and how does it work?

EasyFaceLandmarker was made because playing with face and expression detection is fun - it's a lovely way to see how easily we can connect code and 3D graphics to our own movement. Using MediaPipe FaceLandmarker directly with Three.js normally requires async model loading, webcam setup, coordinate-system conversions, arrays, objects, conditionals, and loops before anything even appears on screen.

With `easyThreeFaceLandmarker`, you can start with the exact same tiny `three-starter` template and immediately move, scale, and rotate 3D objects using variables like `leftEyeX`, `jawOpen`, or `face.rotation.y` - then grow into `landmarks`, `faceConnections`, `faces`, and `face.matrix` whenever you're ready.
