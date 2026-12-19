import os
import base64
import time
import numpy as np
import cv2

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "face_models")
DATA_DIR = os.getenv("FACE_DATA_DIR", "").strip() or os.path.join(BASE_DIR, "data", "faces")
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)

YUNET_PATH = os.path.join(MODELS_DIR, "face_detection_yunet.onnx")
SFACE_PATH = os.path.join(MODELS_DIR, "face_recognition_sface.onnx")

class FaceEngine:
    def __init__(self):
        self.detector = None
        self.recognizer = None
        self.initialized = False
        self.init_error = None
        self.registered_embeddings = {} # student_id -> list of numpy feature vectors (128-d)
        self.load_models()
        self.reload_registered_faces()

    def load_models(self):
        """Loads OpenCV YuNet and SFace ONNX neural networks."""
        try:
            if not os.path.exists(YUNET_PATH) or not os.path.exists(SFACE_PATH):
                raise FileNotFoundError(f"Model files not found in {MODELS_DIR}")

            # YuNet Detector with balanced 0.45 score threshold for robust detection across varied webcams
            self.detector = cv2.FaceDetectorYN_create(
                YUNET_PATH,
                "",
                (320, 320), # dynamically updated per frame in detect_faces
                0.45,       # Score threshold (0.45 is optimal for laptop webcams)
                0.3,        # NMS threshold
                5000        # Top K
            )

            # SFace Recognizer for 128-dimensional deep feature embeddings
            self.recognizer = cv2.FaceRecognizerSF_create(
                SFACE_PATH,
                ""
            )

            self.initialized = True
            self.init_error = None
            print("[DEBUG FaceEngine] YuNet FaceDetectorYN and SFace FaceRecognizerSF initialized successfully.")
        except Exception as e:
            self.initialized = False
            self.init_error = str(e)
            print(f"[DEBUG FaceEngine] Error initializing models: {e}")

    def decode_base64_image(self, base64_str: str) -> np.ndarray:
        """Decodes base64 string directly into OpenCV BGR image array with full integrity validation."""
        if not base64_str or not isinstance(base64_str, str):
            raise ValueError("Empty or invalid image data provided.")

        if "," in base64_str:
            base64_str = base64_str.split(",")[1]

        img_bytes = base64.b64decode(base64_str)
        arr = np.frombuffer(img_bytes, dtype=np.uint8)
        img_bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)

        if img_bgr is None or img_bgr.size == 0:
            raise ValueError("Failed to decode image buffer into valid OpenCV BGR image.")

        return img_bgr

    def detect_faces(self, image_bgr: np.ndarray):
        """
        Detects faces in the image using YuNet.
        Dynamically sets detector input dimensions to match the exact image (W, H).
        """
        if not self.initialized:
            raise RuntimeError("Face engine models not initialized.")

        h, w, _ = image_bgr.shape
        if w <= 0 or h <= 0:
            return None

        # YuNet requires setInputSize in (width, height) order
        self.detector.setInputSize((int(w), int(h)))
        _, faces = self.detector.detect(image_bgr)
        return faces

    def verify_single_frame(self, image_bgr: np.ndarray) -> dict:
        """
        Runs face detection on a single frame and returns visual verification details (box, crop, score).
        Useful for real-time frontend registration preview.
        """
        h, w, c = image_bgr.shape
        faces = self.detect_faces(image_bgr)
        
        if faces is None or len(faces) == 0:
            print(f"[DEBUG FaceEngine] verify_single_frame: Image shape=({h}x{w}x{c}), Faces detected=0")
            return {
                "detected": False,
                "face_count": 0,
                "image_width": w,
                "image_height": h,
                "message": "No face detected in frame. Please center face and ensure adequate lighting."
            }

        # Select the best face (highest detection score and area)
        best_face = max(faces, key=lambda f: f[-1] * (f[2] * f[3]))
        box = [int(best_face[0]), int(best_face[1]), int(best_face[2]), int(best_face[3])]
        score = float(best_face[-1])

        # Extract aligned face crop
        aligned_face = self.recognizer.alignCrop(image_bgr, best_face)
        _, crop_buf = cv2.imencode('.jpg', aligned_face)
        crop_b64 = "data:image/jpeg;base64," + base64.b64encode(crop_buf).decode('utf-8')

        print(f"[DEBUG FaceEngine] verify_single_frame: Image=({h}x{w}x{c}), Detected {len(faces)} face(s), Best box={box}, Score={score:.3f}")

        return {
            "detected": True,
            "face_count": len(faces),
            "image_width": w,
            "image_height": h,
            "box": {"x": box[0], "y": box[1], "width": box[2], "height": box[3]},
            "score": round(score, 3),
            "face_crop_preview": crop_b64,
            "message": f"Face detected successfully (Confidence: {round(score * 100, 1)}%)"
        }

    def save_student_features(self, student_id: int, image_list_base64: list) -> str:
        """
        Processes multi-shot registration images (3-5 frames), extracts SFace 128-d embeddings,
        validates detection quality, and persists them into numpy array file for the student.
        """
        student_embeddings = []
        debug_logs = []

        print(f"[DEBUG FaceEngine] Starting registration embedding generation for Student ID {student_id} with {len(image_list_base64)} input frames...")

        for idx, b64_img in enumerate(image_list_base64):
            try:
                img_bgr = self.decode_base64_image(b64_img)
                h, w, c = img_bgr.shape
                faces = self.detect_faces(img_bgr)

                if faces is not None and len(faces) > 0:
                    # Choose the largest/clearest face in the frame
                    best_face = max(faces, key=lambda f: f[-1] * (f[2] * f[3]))
                    aligned_face = self.recognizer.alignCrop(img_bgr, best_face)
                    feat = self.recognizer.feature(aligned_face)

                    student_embeddings.append(feat.copy())
                    box = [int(best_face[0]), int(best_face[1]), int(best_face[2]), int(best_face[3])]
                    debug_logs.append(f"Frame #{idx+1}: Shape=({w}x{h}), Face detected at {box}, Score={best_face[-1]:.3f} -> 128-d feature extracted.")
                else:
                    debug_logs.append(f"Frame #{idx+1}: Shape=({w}x{h}) -> No face detected in this frame.")
            except Exception as e:
                debug_logs.append(f"Frame #{idx+1}: Decoding/extraction error: {str(e)}")

        for log in debug_logs:
            print(f"[DEBUG FaceEngine] {log}")

        if len(student_embeddings) == 0:
            raise ValueError(
                f"No face could be detected in any of the {len(image_list_base64)} captured registration frames. "
                "Please verify that your webcam is active, position your face clearly in the reticle, and ensure sufficient room lighting."
            )

        # Save numpy array containing the 128-d feature embeddings
        file_path = os.path.join(DATA_DIR, f"student_{student_id}.npy")
        np.save(file_path, np.array(student_embeddings))

        # Update in-memory feature cache
        self.registered_embeddings[student_id] = student_embeddings
        print(f"[DEBUG FaceEngine] Successfully saved {len(student_embeddings)} valid feature vectors for Student ID {student_id} -> {file_path}")
        return file_path

    def delete_student_features(self, student_id: int):
        """Removes the saved feature file and removes student from memory."""
        file_path = os.path.join(DATA_DIR, f"student_{student_id}.npy")
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception as e:
                print(f"[DEBUG FaceEngine] Error deleting file {file_path}: {e}")
        if student_id in self.registered_embeddings:
            del self.registered_embeddings[student_id]
        print(f"[DEBUG FaceEngine] Deleted features for student {student_id}")

    def reload_registered_faces(self):
        """Loads all saved student embeddings from disk into memory."""
        self.registered_embeddings = {}
        if not os.path.exists(DATA_DIR):
            return

        for filename in os.listdir(DATA_DIR):
            if filename.startswith("student_") and filename.endswith(".npy"):
                try:
                    s_id_str = filename.replace("student_", "").replace(".npy", "")
                    student_id = int(s_id_str)
                    file_path = os.path.join(DATA_DIR, filename)
                    arr = np.load(file_path, allow_pickle=True)
                    self.registered_embeddings[student_id] = [f for f in arr]
                except Exception as e:
                    print(f"[DEBUG FaceEngine] Error loading {filename}: {e}")
        print(f"[DEBUG FaceEngine] Total registered students loaded in memory: {len(self.registered_embeddings)}")

    def match_feature(self, query_feature: np.ndarray, students_db_map: dict) -> tuple:
        """
        Compares query feature against all registered student embeddings using SFace cosine similarity.
        Returns: (matched: bool, student_id: int|None, confidence_pct: float, score: float)
        """
        best_student_id = None
        best_score = -1.0

        # Standard SFace cosine match threshold: >= 0.363
        COSINE_THRESHOLD = 0.363

        for student_id, feature_list in self.registered_embeddings.items():
            if student_id not in students_db_map:
                continue

            for reg_feat in feature_list:
                score = self.recognizer.match(query_feature, reg_feat, cv2.FaceRecognizerSF_FR_COSINE)
                if score > best_score:
                    best_score = score
                    best_student_id = student_id

        if best_student_id is not None and best_score >= COSINE_THRESHOLD:
            # Map score (0.36 to 0.85+) to intuitive 65% - 99.5% confidence range
            conf_pct = min(99.5, max(65.0, 65.0 + ((best_score - 0.363) / (0.80 - 0.363)) * 34.5))
            return True, best_student_id, round(conf_pct, 1), round(best_score, 4)
        else:
            conf_pct = round(max(0.0, (best_score / COSINE_THRESHOLD) * 50.0), 1) if best_score > 0 else 0.0
            return False, None, conf_pct, round(best_score, 4)

    def recognize_frame(self, image_bgr: np.ndarray, students_db_map: dict) -> dict:
        """
        Runs full detection, alignment, feature extraction, and database matching on a live camera frame.
        """
        t0 = time.time()
        faces = self.detect_faces(image_bgr)
        processed_ms = round((time.time() - t0) * 1000, 1)

        if faces is None or len(faces) == 0:
            return {
                "faces_detected": 0,
                "matches": [],
                "processed_time_ms": processed_ms,
                "message": "No face detected in frame."
            }

        matches = []
        for face in faces:
            box = {
                "x": max(0, int(face[0])),
                "y": max(0, int(face[1])),
                "width": int(face[2]),
                "height": int(face[3])
            }

            aligned_face = self.recognizer.alignCrop(image_bgr, face)
            feat = self.recognizer.feature(aligned_face)

            is_matched, student_id, conf_pct, score = self.match_feature(feat, students_db_map)

            if is_matched and student_id in students_db_map:
                student = students_db_map[student_id]
                matches.append({
                    "box": box,
                    "recognized": True,
                    "student_id": student.id,
                    "student_name": student.name,
                    "roll_number": student.roll_number,
                    "department": student.department,
                    "year": getattr(student, "year", "1st Year"),
                    "student_email": getattr(student, "student_email", ""),
                    "parent_email": getattr(student, "parent_email", ""),
                    "confidence": conf_pct,
                    "distance": score
                })
            else:
                matches.append({
                    "box": box,
                    "recognized": False,
                    "student_id": None,
                    "student_name": "Unknown",
                    "roll_number": None,
                    "department": None,
                    "year": None,
                    "student_email": None,
                    "parent_email": None,
                    "confidence": conf_pct,
                    "distance": score
                })

        recognized_count = sum(1 for m in matches if m["recognized"])
        msg = f"{len(matches)} face(s) detected. {recognized_count} recognized." if recognized_count > 0 else "Face detected, but not registered in database."

        return {
            "faces_detected": len(matches),
            "matches": matches,
            "processed_time_ms": processed_ms,
            "message": msg
        }

# Global singleton instance
face_engine = FaceEngine()
