const video = document.getElementById("video");
const pointer = document.getElementById("pointer");

let faceLandmarker;
let lastX = window.innerWidth / 2;
let lastY = window.innerHeight / 2;

// Load MediaPipe FaceLandmarker with iris support
(async () => {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );

  faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/face_landmarker.task"
    },
    runningMode: "VIDEO",
    outputFaceBlendshapes: false,
    outputIrisLandmarks: true
  });

  startCamera();
})();

// Start webcam
async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480 }
  });
  video.srcObject = stream;

  video.onloadedmetadata = () => {
    video.play();
    update();
  };
}

// Main loop
function update() {
  if (faceLandmarker) {
    const result = faceLandmarker.detectForVideo(video, performance.now());

    if (result.faceLandmarks && result.faceLandmarks.length > 0) {
      const landmarks = result.faceLandmarks[0];

      // Iris center points (from MediaPipe)
      const leftIris = landmarks[468];  
      const rightIris = landmarks[473];

      // Average the two eyes for smoother gaze
      const eyeX = (leftIris.x + rightIris.x) / 2;
      const eyeY = (leftIris.y + rightIris.y) / 2;

      // Convert normalized coords → screen coords
      const x = eyeX * window.innerWidth;
      const y = eyeY * window.innerHeight;

      // Smooth pointer movement
      lastX += (x - lastX) * 0.2;
      lastY += (y - lastY) * 0.2;

      pointer.style.left = `${lastX}px`;
      pointer.style.top = `${lastY}px`;
    }
  }

  requestAnimationFrame(update);
}
