// Import startFaceLandmarker() in sketch.js to load the model and start detection.

const EASY_FACE_OFFSCREEN = -10000;
const EASY_FACE_LANDMARK_COUNT = 478;
const EASY_FACE_VISION_VERSION = "0.10.14";
const EASY_FACE_MODULE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${EASY_FACE_VISION_VERSION}`;
const EASY_FACE_WASM_URL = `${EASY_FACE_MODULE_URL}/wasm`;
const EASY_FACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// Default world height matches three-starter's camera (PerspectiveCamera(75, aspect, 0.1, 1000) at z = 2)
const EASY_FACE_DEFAULT_CAMERA_Z = 2;
const EASY_FACE_DEFAULT_FOV = 75;
const EASY_FACE_DEFAULT_SCALE =
  2 * EASY_FACE_DEFAULT_CAMERA_Z * Math.tan((EASY_FACE_DEFAULT_FOV * Math.PI) / 360);

// All 52 MediaPipe FaceLandmarker blendshape categories (in model output order)
const EASY_FACE_CATEGORIES = [
  "_neutral", "browDownLeft", "browDownRight", "browInnerUp", "browOuterUpLeft", "browOuterUpRight",
  "cheekPuff", "cheekSquintLeft", "cheekSquintRight", "eyeBlinkLeft", "eyeBlinkRight",
  "eyeLookDownLeft", "eyeLookDownRight", "eyeLookInLeft", "eyeLookInRight", "eyeLookOutLeft",
  "eyeLookOutRight", "eyeLookUpLeft", "eyeLookUpRight", "eyeSquintLeft", "eyeSquintRight",
  "eyeWideLeft", "eyeWideRight", "jawForward", "jawLeft", "jawOpen", "jawRight", "mouthClose",
  "mouthDimpleLeft", "mouthDimpleRight", "mouthFrownLeft", "mouthFrownRight", "mouthFunnel",
  "mouthLeft", "mouthLowerDownLeft", "mouthLowerDownRight", "mouthPressLeft", "mouthPressRight",
  "mouthPucker", "mouthRight", "mouthRollLower", "mouthRollUpper", "mouthShrugLower",
  "mouthShrugUpper", "mouthSmileLeft", "mouthSmileRight", "mouthStretchLeft", "mouthStretchRight",
  "mouthUpperUpLeft", "mouthUpperUpRight", "noseSneerLeft", "noseSneerRight",
];

// Named facial landmarks mapped to MediaPipe's 478-point face mesh (array = midpoint average)
const EASY_FACE_PARTS = {
  nose: 4,
  noseBridge: 168,
  forehead: 10,
  chin: 152,
  leftEye: [362, 263, 386, 374],
  rightEye: [33, 133, 159, 145],
  leftIris: 473,
  rightIris: 468,
  leftEyebrow: 334,
  rightEyebrow: 105,
  mouth: [13, 14],
  upperLip: 13,
  lowerLip: 14,
  mouthLeft: 291,
  mouthRight: 61,
  leftCheek: 280,
  rightCheek: 50,
  leftEar: 454,
  rightEar: 234,
};

const _emptyPoint = () => ({ x: EASY_FACE_OFFSCREEN, y: EASY_FACE_OFFSCREEN, z: 0 });
const _emptyRotation = () => ({ x: 0, y: 0, z: 0 });
const _emptyBox = () => ({ xMin: 0, xMax: 0, yMin: 0, yMax: 0, width: 0, height: 0 });

function _createEmptyFace() {
  const emptyFace = {
    detected: false,
    box: _emptyBox(),
    rotation: _emptyRotation(),
    landmarks: Array.from({ length: EASY_FACE_LANDMARK_COUNT }, _emptyPoint),
    categories: Object.fromEntries(EASY_FACE_CATEGORIES.map((name) => [name, 0])),
    blendshapes: EASY_FACE_CATEGORIES.map((categoryName, index) => ({
      index,
      score: 0,
      categoryName,
      displayName: "",
    })),
    matrix: null,
  };
  for (const part in EASY_FACE_PARTS) emptyFace[part] = _emptyPoint();
  return emptyFace;
}

// Public ES module live bindings (all pre-initialized so animate() never crashes)
export let faceDetected = false;
export const face = _createEmptyFace();
export let landmarks = face.landmarks;
export let categories = face.categories;
export let blendshapes = face.blendshapes;
export let faces = [];
export let faceResults = { faceLandmarks: [], faceBlendshapes: [], facialTransformationMatrixes: [] };
export let faceLandmarker = null;
export let faceVideo = null;
export const faceConnections = {
  lips: [], leftEye: [], rightEye: [], leftEyebrow: [], rightEyebrow: [],
  leftIris: [], rightIris: [], faceOval: [], tesselation: [], contours: [],
};

// Simple X, Y, Z landmark exports (live bindings)
export let noseX = EASY_FACE_OFFSCREEN, noseY = EASY_FACE_OFFSCREEN, noseZ = 0;
export let noseBridgeX = EASY_FACE_OFFSCREEN, noseBridgeY = EASY_FACE_OFFSCREEN, noseBridgeZ = 0;
export let foreheadX = EASY_FACE_OFFSCREEN, foreheadY = EASY_FACE_OFFSCREEN, foreheadZ = 0;
export let chinX = EASY_FACE_OFFSCREEN, chinY = EASY_FACE_OFFSCREEN, chinZ = 0;
export let leftEyeX = EASY_FACE_OFFSCREEN, leftEyeY = EASY_FACE_OFFSCREEN, leftEyeZ = 0;
export let rightEyeX = EASY_FACE_OFFSCREEN, rightEyeY = EASY_FACE_OFFSCREEN, rightEyeZ = 0;
export let leftIrisX = EASY_FACE_OFFSCREEN, leftIrisY = EASY_FACE_OFFSCREEN, leftIrisZ = 0;
export let rightIrisX = EASY_FACE_OFFSCREEN, rightIrisY = EASY_FACE_OFFSCREEN, rightIrisZ = 0;
export let leftEyebrowX = EASY_FACE_OFFSCREEN, leftEyebrowY = EASY_FACE_OFFSCREEN, leftEyebrowZ = 0;
export let rightEyebrowX = EASY_FACE_OFFSCREEN, rightEyebrowY = EASY_FACE_OFFSCREEN, rightEyebrowZ = 0;
export let mouthX = EASY_FACE_OFFSCREEN, mouthY = EASY_FACE_OFFSCREEN, mouthZ = 0;
export let upperLipX = EASY_FACE_OFFSCREEN, upperLipY = EASY_FACE_OFFSCREEN, upperLipZ = 0;
export let lowerLipX = EASY_FACE_OFFSCREEN, lowerLipY = EASY_FACE_OFFSCREEN, lowerLipZ = 0;
export let mouthLeftX = EASY_FACE_OFFSCREEN, mouthLeftY = EASY_FACE_OFFSCREEN, mouthLeftZ = 0;
export let mouthRightX = EASY_FACE_OFFSCREEN, mouthRightY = EASY_FACE_OFFSCREEN, mouthRightZ = 0;
export let leftCheekX = EASY_FACE_OFFSCREEN, leftCheekY = EASY_FACE_OFFSCREEN, leftCheekZ = 0;
export let rightCheekX = EASY_FACE_OFFSCREEN, rightCheekY = EASY_FACE_OFFSCREEN, rightCheekZ = 0;
export let leftEarX = EASY_FACE_OFFSCREEN, leftEarY = EASY_FACE_OFFSCREEN, leftEarZ = 0;
export let rightEarX = EASY_FACE_OFFSCREEN, rightEarY = EASY_FACE_OFFSCREEN, rightEarZ = 0;

// Simple head rotation exports in radians (live bindings)
export let faceRotationX = 0, faceRotationY = 0, faceRotationZ = 0;

// Simple expression (blendshape category) exports from 0 to 1 (live bindings)
export let browDownLeft = 0, browDownRight = 0, browInnerUp = 0, browOuterUpLeft = 0, browOuterUpRight = 0;
export let cheekPuff = 0, cheekSquintLeft = 0, cheekSquintRight = 0, eyeBlinkLeft = 0, eyeBlinkRight = 0;
export let eyeLookDownLeft = 0, eyeLookDownRight = 0, eyeLookInLeft = 0, eyeLookInRight = 0;
export let eyeLookOutLeft = 0, eyeLookOutRight = 0, eyeLookUpLeft = 0, eyeLookUpRight = 0;
export let eyeSquintLeft = 0, eyeSquintRight = 0, eyeWideLeft = 0, eyeWideRight = 0;
export let jawForward = 0, jawLeft = 0, jawOpen = 0, jawRight = 0, mouthClose = 0;
export let mouthDimpleLeft = 0, mouthDimpleRight = 0, mouthFrownLeft = 0, mouthFrownRight = 0;
export let mouthFunnel = 0, mouthLeft = 0, mouthLowerDownLeft = 0, mouthLowerDownRight = 0;
export let mouthPressLeft = 0, mouthPressRight = 0, mouthPucker = 0, mouthRight = 0;
export let mouthRollLower = 0, mouthRollUpper = 0, mouthShrugLower = 0, mouthShrugUpper = 0;
export let mouthSmileLeft = 0, mouthSmileRight = 0, mouthStretchLeft = 0, mouthStretchRight = 0;
export let mouthUpperUpLeft = 0, mouthUpperUpRight = 0, noseSneerLeft = 0, noseSneerRight = 0;

// Internal state
let _easyFaceFlipped = true;
let _easyFaceCamera = null;
let _easyFaceScale = null;
let _easyFaceOwnedVideo = null;
let _easyFaceOwnedStream = null;
let _easyFaceRafId = null;
let _easyFaceRunning = false;
let _easyFaceSessionId = 0;
let _easyFaceCallback = null;
let _easyFaceRuntimePromise = null;

function _loadEasyFaceRuntime(wasmPath = EASY_FACE_WASM_URL) {
  const isDefault = wasmPath === EASY_FACE_WASM_URL;
  if (isDefault && _easyFaceRuntimePromise) return _easyFaceRuntimePromise;

  const promise = (async () => {
    const { FaceLandmarker, FilesetResolver } = await import(EASY_FACE_MODULE_URL);
    const vision = await FilesetResolver.forVisionTasks(wasmPath);
    return { FaceLandmarker, vision };
  })().catch((err) => {
    if (isDefault) _easyFaceRuntimePromise = null;
    throw err;
  });

  if (isDefault) _easyFaceRuntimePromise = promise;
  return promise;
}

// Preload the MediaPipe module and WASM immediately in the browser to speed up startup
if (typeof window !== "undefined") {
  _loadEasyFaceRuntime().catch(() => {});
}

// Sync simple ES module live bindings and globalThis mirror for easy DevTools inspection
function _syncSimpleVariables(currentFace) {
  faceDetected = currentFace.detected;
  landmarks = currentFace.landmarks;
  categories = currentFace.categories;
  blendshapes = currentFace.blendshapes;

  noseX = currentFace.nose.x; noseY = currentFace.nose.y; noseZ = currentFace.nose.z;
  noseBridgeX = currentFace.noseBridge.x; noseBridgeY = currentFace.noseBridge.y; noseBridgeZ = currentFace.noseBridge.z;
  foreheadX = currentFace.forehead.x; foreheadY = currentFace.forehead.y; foreheadZ = currentFace.forehead.z;
  chinX = currentFace.chin.x; chinY = currentFace.chin.y; chinZ = currentFace.chin.z;
  leftEyeX = currentFace.leftEye.x; leftEyeY = currentFace.leftEye.y; leftEyeZ = currentFace.leftEye.z;
  rightEyeX = currentFace.rightEye.x; rightEyeY = currentFace.rightEye.y; rightEyeZ = currentFace.rightEye.z;
  leftIrisX = currentFace.leftIris.x; leftIrisY = currentFace.leftIris.y; leftIrisZ = currentFace.leftIris.z;
  rightIrisX = currentFace.rightIris.x; rightIrisY = currentFace.rightIris.y; rightIrisZ = currentFace.rightIris.z;
  leftEyebrowX = currentFace.leftEyebrow.x; leftEyebrowY = currentFace.leftEyebrow.y; leftEyebrowZ = currentFace.leftEyebrow.z;
  rightEyebrowX = currentFace.rightEyebrow.x; rightEyebrowY = currentFace.rightEyebrow.y; rightEyebrowZ = currentFace.rightEyebrow.z;
  mouthX = currentFace.mouth.x; mouthY = currentFace.mouth.y; mouthZ = currentFace.mouth.z;
  upperLipX = currentFace.upperLip.x; upperLipY = currentFace.upperLip.y; upperLipZ = currentFace.upperLip.z;
  lowerLipX = currentFace.lowerLip.x; lowerLipY = currentFace.lowerLip.y; lowerLipZ = currentFace.lowerLip.z;
  mouthLeftX = currentFace.mouthLeft.x; mouthLeftY = currentFace.mouthLeft.y; mouthLeftZ = currentFace.mouthLeft.z;
  mouthRightX = currentFace.mouthRight.x; mouthRightY = currentFace.mouthRight.y; mouthRightZ = currentFace.mouthRight.z;
  leftCheekX = currentFace.leftCheek.x; leftCheekY = currentFace.leftCheek.y; leftCheekZ = currentFace.leftCheek.z;
  rightCheekX = currentFace.rightCheek.x; rightCheekY = currentFace.rightCheek.y; rightCheekZ = currentFace.rightCheek.z;
  leftEarX = currentFace.leftEar.x; leftEarY = currentFace.leftEar.y; leftEarZ = currentFace.leftEar.z;
  rightEarX = currentFace.rightEar.x; rightEarY = currentFace.rightEar.y; rightEarZ = currentFace.rightEar.z;

  faceRotationX = currentFace.rotation.x;
  faceRotationY = currentFace.rotation.y;
  faceRotationZ = currentFace.rotation.z;

  const c = currentFace.categories;
  browDownLeft = c.browDownLeft; browDownRight = c.browDownRight; browInnerUp = c.browInnerUp;
  browOuterUpLeft = c.browOuterUpLeft; browOuterUpRight = c.browOuterUpRight;
  cheekPuff = c.cheekPuff; cheekSquintLeft = c.cheekSquintLeft; cheekSquintRight = c.cheekSquintRight;
  eyeBlinkLeft = c.eyeBlinkLeft; eyeBlinkRight = c.eyeBlinkRight;
  eyeLookDownLeft = c.eyeLookDownLeft; eyeLookDownRight = c.eyeLookDownRight;
  eyeLookInLeft = c.eyeLookInLeft; eyeLookInRight = c.eyeLookInRight;
  eyeLookOutLeft = c.eyeLookOutLeft; eyeLookOutRight = c.eyeLookOutRight;
  eyeLookUpLeft = c.eyeLookUpLeft; eyeLookUpRight = c.eyeLookUpRight;
  eyeSquintLeft = c.eyeSquintLeft; eyeSquintRight = c.eyeSquintRight;
  eyeWideLeft = c.eyeWideLeft; eyeWideRight = c.eyeWideRight;
  jawForward = c.jawForward; jawLeft = c.jawLeft; jawOpen = c.jawOpen; jawRight = c.jawRight;
  mouthClose = c.mouthClose; mouthDimpleLeft = c.mouthDimpleLeft; mouthDimpleRight = c.mouthDimpleRight;
  mouthFrownLeft = c.mouthFrownLeft; mouthFrownRight = c.mouthFrownRight; mouthFunnel = c.mouthFunnel;
  mouthLeft = c.mouthLeft; mouthLowerDownLeft = c.mouthLowerDownLeft; mouthLowerDownRight = c.mouthLowerDownRight;
  mouthPressLeft = c.mouthPressLeft; mouthPressRight = c.mouthPressRight; mouthPucker = c.mouthPucker;
  mouthRight = c.mouthRight; mouthRollLower = c.mouthRollLower; mouthRollUpper = c.mouthRollUpper;
  mouthShrugLower = c.mouthShrugLower; mouthShrugUpper = c.mouthShrugUpper;
  mouthSmileLeft = c.mouthSmileLeft; mouthSmileRight = c.mouthSmileRight;
  mouthStretchLeft = c.mouthStretchLeft; mouthStretchRight = c.mouthStretchRight;
  mouthUpperUpLeft = c.mouthUpperUpLeft; mouthUpperUpRight = c.mouthUpperUpRight;
  noseSneerLeft = c.noseSneerLeft; noseSneerRight = c.noseSneerRight;

  // Also expose on globalThis so beginners can inspect variables in DevTools
  globalThis.face = face;
  globalThis.faces = faces;
  globalThis.faceDetected = faceDetected;
  globalThis.landmarks = landmarks;
  globalThis.categories = categories;
  globalThis.blendshapes = blendshapes;
  globalThis.faceConnections = faceConnections;
  globalThis.faceRotationX = faceRotationX;
  globalThis.faceRotationY = faceRotationY;
  globalThis.faceRotationZ = faceRotationZ;
  for (const part in EASY_FACE_PARTS) {
    globalThis[part + "X"] = currentFace[part].x;
    globalThis[part + "Y"] = currentFace[part].y;
    globalThis[part + "Z"] = currentFace[part].z;
  }
  for (const name of EASY_FACE_CATEGORIES) {
    if (name !== "_neutral") globalThis[name] = c[name];
  }
}

// Pre-fill all simple variables immediately on module load
_syncSimpleVariables(face);

function _getPartPoint(scaled, idxOrList) {
  if (!Array.isArray(idxOrList)) return scaled[idxOrList] ? { ...scaled[idxOrList] } : _emptyPoint();
  let x = 0, y = 0, z = 0, n = 0;
  for (const idx of idxOrList) {
    if (scaled[idx]) { x += scaled[idx].x; y += scaled[idx].y; z += scaled[idx].z; n++; }
  }
  return n ? { x: x / n, y: y / n, z: z / n } : _emptyPoint();
}

function _computeFaceBox(points) {
  if (!points.length) return _emptyBox();
  let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
  for (const p of points) {
    if (p.x < xMin) xMin = p.x;
    if (p.x > xMax) xMax = p.x;
    if (p.y < yMin) yMin = p.y;
    if (p.y > yMax) yMax = p.y;
  }
  return { xMin, xMax, yMin, yMax, width: xMax - xMin, height: yMax - yMin };
}

// Extract Three.js-compatible XYZ Euler angles (radians) from MediaPipe's column-major 4x4 matrix
function _extractFaceRotation(matrixData, flipped) {
  if (!matrixData || matrixData.length < 16) return _emptyRotation();

  const sx = Math.hypot(matrixData[0], matrixData[1], matrixData[2]) || 1;
  const sy = Math.hypot(matrixData[4], matrixData[5], matrixData[6]) || 1;
  const sz = Math.hypot(matrixData[8], matrixData[9], matrixData[10]) || 1;

  const m11 = matrixData[0] / sx;
  let m12 = matrixData[4] / sy;
  const m22 = matrixData[5] / sy;
  const m32 = matrixData[6] / sy;
  let m13 = matrixData[8] / sz;
  const m23 = matrixData[9] / sz;
  const m33 = matrixData[10] / sz;

  // Mirror across X axis (F * R * F where F = diag(-1, 1, 1)) when webcam is flipped
  if (flipped) {
    m12 = -m12;
    m13 = -m13;
  }

  const clamped = Math.max(-1, Math.min(1, m13));
  const y = Math.asin(clamped);
  let x, z;
  if (Math.abs(m13) < 0.9999999) {
    x = Math.atan2(-m23, m33);
    z = Math.atan2(-m12, m11);
  } else {
    x = Math.atan2(m32, m22);
    z = 0;
  }
  return { x, y, z };
}

function _getWorldDimensions(element) {
  const vw = element?.videoWidth || element?.naturalWidth || element?.width || 640;
  const vh = element?.videoHeight || element?.naturalHeight || element?.height || 480;
  const videoAspect = vw > 0 && vh > 0 ? vw / vh : 4 / 3;

  let worldHeight = EASY_FACE_DEFAULT_SCALE;
  let camZ = EASY_FACE_DEFAULT_CAMERA_Z;

  if (typeof _easyFaceScale === "number" && _easyFaceScale > 0) {
    worldHeight = _easyFaceScale;
    camZ = _easyFaceCamera?.isPerspectiveCamera ? Math.abs(_easyFaceCamera.position?.z ?? 0) : 0;
  } else if (_easyFaceCamera) {
    if (_easyFaceCamera.isPerspectiveCamera || typeof _easyFaceCamera.fov === "number") {
      camZ = Math.abs(_easyFaceCamera.position?.z ?? EASY_FACE_DEFAULT_CAMERA_Z) || EASY_FACE_DEFAULT_CAMERA_Z;
      worldHeight = 2 * camZ * Math.tan((_easyFaceCamera.fov * Math.PI) / 360);
    } else if (typeof _easyFaceCamera.top === "number" && typeof _easyFaceCamera.bottom === "number") {
      camZ = 0;
      worldHeight = Math.abs(_easyFaceCamera.top - _easyFaceCamera.bottom) / (_easyFaceCamera.zoom || 1);
    }
  }

  return { worldWidth: worldHeight * videoAspect, worldHeight, camZ };
}

function _buildFace(rawLandmarks, rawBlendshapes, rawMatrix, dims, flipped) {
  const { worldWidth, worldHeight, camZ } = dims;
  const scaled = rawLandmarks.map((lm) => {
    // Convert MediaPipe normalized coords (0..1, +y down, -z closer)
    // to Three.js world coords (centered at 0, +y up, +z closer)
    const z = -(lm.z ?? 0) * worldWidth;
    let x = ((flipped ? 1 - lm.x : lm.x) - 0.5) * worldWidth;
    let y = (0.5 - lm.y) * worldHeight;
    if (camZ > 0) {
      const depthScale = Math.max(0.25, Math.min(2.5, (camZ - z) / camZ));
      x *= depthScale;
      y *= depthScale;
    }
    return { x, y, z };
  });
  while (scaled.length < EASY_FACE_LANDMARK_COUNT) scaled.push(_emptyPoint());

  const faceCategories = Object.fromEntries(EASY_FACE_CATEGORIES.map((name) => [name, 0]));
  let faceBlendshapes = _createEmptyFace().blendshapes;
  if (rawBlendshapes?.categories) {
    faceBlendshapes = rawBlendshapes.categories.map((c) => ({
      index: c.index,
      score: c.score,
      categoryName: c.categoryName,
      displayName: c.displayName || "",
    }));
    for (const c of rawBlendshapes.categories) faceCategories[c.categoryName] = c.score;
  }

  const matrix = rawMatrix?.data ? Array.from(rawMatrix.data) : null;
  const built = {
    detected: true,
    box: _computeFaceBox(scaled.slice(0, rawLandmarks.length)),
    rotation: _extractFaceRotation(matrix, flipped),
    landmarks: scaled,
    categories: faceCategories,
    blendshapes: faceBlendshapes,
    matrix,
  };
  for (const part in EASY_FACE_PARTS) built[part] = _getPartPoint(scaled, EASY_FACE_PARTS[part]);
  return built;
}

function _processFaceResults(results, element) {
  faceResults = results || { faceLandmarks: [], faceBlendshapes: [], facialTransformationMatrixes: [] };
  const detected = faceResults.faceLandmarks || [];
  if (detected.length === 0) {
    faces = [];
    Object.assign(face, _createEmptyFace());
    _syncSimpleVariables(face);
    _easyFaceCallback?.(faces, faceResults);
    return;
  }

  const dims = _getWorldDimensions(element);
  faces = detected.map((lms, i) =>
    _buildFace(
      lms,
      faceResults.faceBlendshapes?.[i],
      faceResults.facialTransformationMatrixes?.[i],
      dims,
      _easyFaceFlipped
    )
  );
  Object.assign(face, faces[0]);
  faces[0] = face;
  _syncSimpleVariables(face);
  _easyFaceCallback?.(faces, faceResults);
}

function _styleWebcamVideo(video, showVideo, flipped) {
  if (showVideo === "corner") {
    Object.assign(video.style, {
      position: "fixed",
      bottom: "16px",
      right: "16px",
      top: "auto",
      left: "auto",
      width: "200px",
      height: "auto",
      maxWidth: "none",
      borderRadius: "10px",
      transform: flipped ? "scaleX(-1)" : "none",
      zIndex: "10",
      pointerEvents: "none",
      opacity: "0.9",
    });
  } else if (showVideo) {
    Object.assign(video.style, {
      position: "fixed",
      top: "50%",
      left: "50%",
      bottom: "auto",
      right: "auto",
      height: "100vh",
      width: "auto",
      maxWidth: "none",
      borderRadius: "0",
      transform: flipped ? "translate(-50%, -50%) scaleX(-1)" : "translate(-50%, -50%)",
      zIndex: "0",
      pointerEvents: "none",
      opacity: "1",
    });
  } else {
    Object.assign(video.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "1px",
      height: "1px",
      opacity: "0",
      pointerEvents: "none",
      zIndex: "-1",
    });
  }
}

export function stopFaceLandmarker() {
  _easyFaceRunning = false;
  _easyFaceSessionId++;
  if (_easyFaceRafId !== null) {
    cancelAnimationFrame(_easyFaceRafId);
    _easyFaceRafId = null;
  }
  if (_easyFaceOwnedStream) {
    for (const track of _easyFaceOwnedStream.getTracks()) track.stop();
    _easyFaceOwnedStream = null;
  }
  if (_easyFaceOwnedVideo) {
    _easyFaceOwnedVideo.srcObject = null;
    _easyFaceOwnedVideo.remove();
    if (faceVideo === _easyFaceOwnedVideo) faceVideo = null;
    _easyFaceOwnedVideo = null;
  }
}

export async function startFaceLandmarker(videoOrImage, options = {}, callback = null) {
  if (typeof videoOrImage === "function") {
    callback = videoOrImage;
    videoOrImage = null;
    options = {};
  } else if (typeof options === "function") {
    callback = options;
    options = {};
  }

  const isPlainOptions =
    videoOrImage &&
    typeof videoOrImage === "object" &&
    !(typeof HTMLElement !== "undefined" && videoOrImage instanceof HTMLElement);
  if (isPlainOptions) {
    options = videoOrImage;
    videoOrImage = null;
  }

  stopFaceLandmarker();
  const sessionId = _easyFaceSessionId;

  const isProvidedElement = Boolean(videoOrImage);
  const isProvidedVideo = videoOrImage?.nodeName === "VIDEO";
  const defaultFlipped = !isProvidedElement || isProvidedVideo;

  _easyFaceFlipped = options.flipped ?? options.flipHorizontal ?? defaultFlipped;
  _easyFaceCamera = options.camera || null;
  _easyFaceScale = typeof options.scale === "number" ? options.scale : null;
  _easyFaceCallback = callback || options.onResults || null;

  let element = videoOrImage;
  let webcamPromise = Promise.resolve();

  if (!element) {
    const video = document.createElement("video");
    video.autoplay = true;
    video.playsInline = true;
    video.muted = true;
    _styleWebcamVideo(video, options.showVideo ?? false, _easyFaceFlipped);
    document.body.appendChild(video);

    _easyFaceOwnedVideo = video;
    faceVideo = video;
    element = video;

    const videoConstraints =
      typeof options.video === "object"
        ? options.video
        : {
            facingMode: "user",
            width: { ideal: options.videoWidth || 640 },
            height: { ideal: options.videoHeight || 480 },
          };

    webcamPromise = navigator.mediaDevices
      .getUserMedia({ video: videoConstraints, audio: false })
      .then(async (stream) => {
        if (sessionId !== _easyFaceSessionId) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }
        _easyFaceOwnedStream = stream;
        video.srcObject = stream;
        await video.play();
      })
      .catch((err) => {
        if (sessionId === _easyFaceSessionId) stopFaceLandmarker();
        throw err;
      });
  } else if (element.nodeName === "VIDEO") {
    faceVideo = element;
  }

  const isVideo = element?.nodeName === "VIDEO";
  const runningMode = options.runningMode || (isVideo ? "VIDEO" : "IMAGE");

  const [{ FaceLandmarker, vision }] = await Promise.all([
    _loadEasyFaceRuntime(options.wasmPath),
    webcamPromise,
  ]);
  if (sessionId !== _easyFaceSessionId) return;

  Object.assign(faceConnections, {
    lips: FaceLandmarker.FACE_LANDMARKS_LIPS || [],
    leftEye: FaceLandmarker.FACE_LANDMARKS_LEFT_EYE || [],
    rightEye: FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE || [],
    leftEyebrow: FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW || [],
    rightEyebrow: FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW || [],
    leftIris: FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS || [],
    rightIris: FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS || [],
    faceOval: FaceLandmarker.FACE_LANDMARKS_FACE_OVAL || [],
    tesselation: FaceLandmarker.FACE_LANDMARKS_TESSELATION || [],
    contours: FaceLandmarker.FACE_LANDMARKS_CONTOURS || [],
  });

  const landmarkerOptions = {
    baseOptions: {
      modelAssetPath: options.modelAssetPath || EASY_FACE_MODEL_URL,
      delegate: options.delegate || "GPU",
    },
    runningMode,
    numFaces: options.numFaces ?? 1,
    outputFaceBlendshapes: options.outputFaceBlendshapes ?? true,
    outputFacialTransformationMatrixes: options.outputFacialTransformationMatrixes ?? true,
    ...(typeof options.minFaceDetectionConfidence === "number" && { minFaceDetectionConfidence: options.minFaceDetectionConfidence }),
    ...(typeof options.minFacePresenceConfidence === "number" && { minFacePresenceConfidence: options.minFacePresenceConfidence }),
    ...(typeof options.minTrackingConfidence === "number" && { minTrackingConfidence: options.minTrackingConfidence }),
  };

  faceLandmarker?.close?.();
  try {
    faceLandmarker = await FaceLandmarker.createFromOptions(vision, landmarkerOptions);
  } catch (err) {
    if (landmarkerOptions.baseOptions.delegate !== "GPU") throw err;
    landmarkerOptions.baseOptions.delegate = "CPU";
    faceLandmarker = await FaceLandmarker.createFromOptions(vision, landmarkerOptions);
  }
  if (sessionId !== _easyFaceSessionId) return;

  console.log("😀 FaceLandmarker model loaded! Try noseX, noseY, noseZ, jawOpen, face, landmarks, or faces.");
  options.onReady?.(faceLandmarker);

  if (runningMode === "IMAGE") {
    _processFaceResults(faceLandmarker.detect(element), element);
    return faceLandmarker;
  }

  _easyFaceRunning = true;
  let lastVideoTime = -1;
  let lastTimestamp = -1;

  const detectLoop = () => {
    if (!_easyFaceRunning || sessionId !== _easyFaceSessionId) return;
    if (element?.readyState >= 2 && element.videoWidth > 0 && element.currentTime !== lastVideoTime) {
      lastVideoTime = element.currentTime;
      const now = performance.now();
      lastTimestamp = now > lastTimestamp ? now : lastTimestamp + 1;
      _processFaceResults(faceLandmarker.detectForVideo(element, lastTimestamp), element);
    }
    _easyFaceRafId = requestAnimationFrame(detectLoop);
  };

  detectLoop();
  return faceLandmarker;
}
