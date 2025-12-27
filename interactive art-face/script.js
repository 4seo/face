/* ===============================
   Face Mesh Setup
================================ */
const faceMesh = new FaceMesh({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
});

faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true, // 눈동자 정밀 추적 활성화
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});

// 얼굴 분석 결과가 나올 때마다 실행되는 함수
faceMesh.onResults(onResults);

/* ===============================
   Landmark Indices (주요 부위 번호)
================================ */
// MediaPipe 얼굴 망(Mesh)의 특정 부위 인덱스
const LANDMARKS = {
  leftEye: [468, 469, 470, 471, 472], // 왼쪽 눈동자 및 주변
  rightEye: [473, 474, 475, 476, 477], // 오른쪽 눈동자 및 주변
  lips: [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291], // 입술 라인
  eyebrows: [70, 107, 336, 285], // 눈썹 주요 점
  cheeks: [205, 425] // 볼
};

/* ===============================
   Render Function
================================ */
function onResults(results) {
  // 1. Trail 효과 (기존 로직 유지)
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (modes.trail) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  ctx.restore();

  if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
    const landmarks = results.multiFaceLandmarks[0];

    // 각 부위별로 다른 이미지 매핑하기
    drawPart(landmarks, LANDMARKS.leftEye, themeImages[0]);  // 눈 -> 1번 이미지
    drawPart(landmarks, LANDMARKS.rightEye, themeImages[1]); // 눈 -> 2번 이미지
    drawPart(landmarks, LANDMARKS.lips, themeImages[2]);     // 입 -> 3번 이미지
    drawPart(landmarks, LANDMARKS.eyebrows, themeImages[3]); // 눈썹 -> 4번 이미지
    drawPart(landmarks, LANDMARKS.cheeks, themeImages[4]);   // 볼 -> 5번 이미지
  }
}

// 특정 부위 점들에 이미지를 그리는 헬퍼 함수
function drawPart(allLandmarks, indices, img) {
  if (!img || !img.complete) return;

  indices.forEach(idx => {
    const point = allLandmarks[idx];
    
    // 좌표는 0~1 사이 값이므로 캔버스 크기에 곱해줍니다.
    const x = point.x * canvas.width;
    const y = point.y * canvas.height;

    ctx.save();
    ctx.translate(x, y);
    
    // 회전 모드가 켜져있다면 (기존 로직 응용)
    if (modes.rotate) {
      ctx.rotate(Date.now() * 0.002 + idx); 
    }

    // 이미지를 해당 위치에 그리기
    ctx.drawImage(img, -gridSize / 2, -gridSize / 2, gridSize, gridSize);
    ctx.restore();
  });
}

/* ===============================
   Camera Setup (MediaPipe용으로 교체)
================================ */
const camera = new Camera(video, {
  onFrame: async () => {
    await faceMesh.send({ image: video });
  },
  width: 1280,
  height: 720
});
camera.start();