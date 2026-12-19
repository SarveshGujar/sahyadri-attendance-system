import { ProblemCard, ObjectiveItem, ModuleItem, TechItem, FlowStep, FutureScopeItem } from '../types';

export const PROJECT_INFO = {
  title: "AI & DATA SCIENCE POWERED SMART ATTENDANCE SYSTEM",
  shortTitle: "Smart Attendance System",
  domain: "Artificial Intelligence & Data Science",
  subdomain: "Computer Vision, Machine Learning & Automation",
  projectType: "Automated Academic Attendance & Analytics System",
  college: "SAHYADRI POLYTECHNIC, SAWARDE",
  collegeLocation: "Sawarde, Dist. Ratnagiri",
  collegeEst: "Est. 1984",
  academicYear: "2025-2026",
  thresholdPercent: "75%",
};

export const ABSTRACT_DATA = {
  text: "This project introduces a robust Smart Attendance System that revolutionizes traditional attendance management using advanced face recognition technology. Employing a hybrid Machine Learning approach by Artificial Intelligence (AI), it utilizes OpenCV with an SVM classifier for accurate student identification and real-time attendance logging. The system provides a dynamic dashboard for real-time insights into attendance patterns. A key auto-mail alert feature proactively notifies students and guardians when predefined attendance thresholds are not met. Critically, if a student falls below 75% attendance, the system automatically emails them, stating their ineligibility for the final examination and the need to improve attendance. This innovative system significantly reduces proxy attendance, saves teacher time, fosters student accountability, and enhances institutional efficiency through timely intervention and improved academic engagement, offering a comprehensive, data-driven solution.",
  keywords: [
    "Face Recognition",
    "Artificial Intelligence (AI)",
    "OpenCV",
    "Machine Learning (SVM / LBPH)",
    "MySQL Database",
    "Auto-mail Alert Feature",
    "75% Attendance Threshold",
    "Power BI Analytics Dashboard"
  ],
  highlights: [
    { label: "Recognition Engine", value: "OpenCV + SVM / LBPH", icon: "Camera" },
    { label: "Notification Trigger", value: "< 75% Auto-Mail", icon: "Mail" },
    { label: "Backend Integration", value: "MySQL Real-Time", icon: "Database" },
    { label: "Dashboard", value: "Live Analytics & BI", icon: "BarChart3" }
  ]
};

export const INTRODUCTION_DATA = {
  paragraphs: [
    "In today’s era of digital transformation, automation has become essential for improving efficiency and accuracy across educational institutions. One of the most repetitive and error-prone tasks in academic settings is attendance management.",
    "Traditional methods such as manual roll calls, paper registers, or ID card systems often lead to problems like proxy attendance, human errors, data inaccuracy, and massive instructional time wastage.",
    "To overcome these challenges, this project implements a Smart Attendance System using Face Recognition, powered by Artificial Intelligence (AI) and Machine Learning (ML), to automate attendance recording, data storage, and notification processes in real time.",
    "The system leverages OpenCV-based face detection and recognition techniques to automatically identify and verify students. Once recognized, attendance is instantly marked in the MySQL database without requiring manual input. The Support Vector Machine (SVM) and LBPH algorithms ensure reliable classification across varied lighting and camera angles.",
    "A standout capability is the proactive Auto-Mail Sending Function, notifying students and parents if attendance falls below the mandatory 75% examination threshold, paired with a visualization dashboard for monitoring student engagement trends."
  ]
};

export const PROBLEM_STATEMENTS: ProblemCard[] = [
  {
    id: "proxy",
    title: "Proxy Attendance & Buddy Punching",
    description: "In manual roll call and traditional card-swipe systems, students easily mark attendance for absent peers, compromising academic integrity.",
    icon: "UserX",
    impact: "High risk of fraudulent attendance records"
  },
  {
    id: "time",
    title: "Instructional Time Wastage",
    description: "Calling out individual names in large classrooms consumes 10 to 15 minutes of every lecture, reducing valuable teaching time.",
    icon: "Clock",
    impact: "Up to 20% of class time lost daily"
  },
  {
    id: "errors",
    title: "Manual Errors & Register Degradation",
    description: "Paper registers are prone to calculation errors, physical damage, misplacement, and time-consuming manual tallying at term ends.",
    icon: "FileWarning",
    impact: "Inaccurate term-end eligibility reports"
  },
  {
    id: "parental_delay",
    title: "Delayed Parental & Student Alerts",
    description: "Defaulter notices are typically compiled at the semester's end, leaving no proactive window for students to recover below-threshold attendance.",
    icon: "BellOff",
    impact: "Late discovery of exam ineligibility (<75%)"
  }
];

export const EXISTING_SYSTEM_DATA = {
  title: "Traditional Attendance Management",
  methods: [
    { title: "Manual Paper Registers", desc: "Faculty call roll numbers sequentially and record ticks/crosses manually on paper sheets." },
    { title: "RFID / ID Card Swiping", desc: "Students tap smart cards at card readers, which can easily be shared and swapped." },
    { title: "Manual Spreadsheet Entry", desc: "Clerical staff manually re-enter handwritten register numbers into office computers." }
  ],
  drawbacks: [
    "Vulnerable to buddy punching and proxy marking",
    "Massive recurring time loss for educators",
    "Prone to clerical calculation mistakes",
    "No instant warning system for defaulting students",
    "Physical register deterioration and lack of real-time visibility"
  ]
};

export const LIMITATIONS_DATA = [
  {
    title: "Lighting Sensitivity",
    description: "Face recognition accuracy may reduce under poor, harsh, or inconsistent classroom lighting conditions.",
    icon: "SunMedium",
    mitigation: "Standardized image capture preprocessing & histogram normalization"
  },
  {
    title: "Camera Hardware Dependency",
    description: "System recognition performance depends on the optical quality, sensor resolution, and positioning angle of the camera.",
    icon: "Camera",
    mitigation: "Support for standard HD webcams with wide-angle framing"
  },
  {
    title: "Dataset Quality Requirement",
    description: "Accurate classification requires capturing sufficient and diverse high-quality facial image samples per student during training.",
    icon: "Image",
    mitigation: "Automated multi-frame sample collection module (100+ frames per student)"
  },
  {
    title: "Biometric Data Security & Privacy",
    description: "Storing and managing biometric facial images requires strict local database protection and ethical data handling.",
    icon: "ShieldAlert",
    mitigation: "Role-based authentication, structured relational schemas, and restricted access"
  }
];

export const OBJECTIVES_DATA: ObjectiveItem[] = [
  {
    number: "01",
    title: "Intuitive Data Collection & Management Interface",
    description: "To design an intuitive graphical user interface for efficient entry, management, and organization of student data and facial records.",
    keyAspects: [
      "Tkinter GUI with structured entry fields (Name, PRN, Roll No, Dept, Course)",
      "Interactive Treeview table for real-time search, filter, update, and delete operations",
      "Seamless integration with image capture workflows"
    ]
  },
  {
    number: "02",
    title: "Secure Real-Time MySQL Database Connectivity",
    description: "To ensure secure, real-time storage and retrieval of student and attendance data using MySQL integration.",
    keyAspects: [
      "Real-time synchronization via Python MySQL Connector",
      "Robust relational schema (`student_db` with `student` and attendance records)",
      "Optimized indexing for fast querying and high concurrency"
    ]
  },
  {
    number: "03",
    title: "Accurate Facial Image Capture & Dataset Linking",
    description: "To capture and store accurate facial images linked to student records for reliable face recognition.",
    keyAspects: [
      "Automated OpenCV webcam frame capture linked directly to student PRN",
      "Standardized image preprocessing (face alignment, normalization, noise reduction)",
      "Version-controlled dataset structure supporting student appearance updates"
    ]
  },
  {
    number: "04",
    title: "Centralized Dashboard & Automated Notification Engine",
    description: "To provide a centralized and user-friendly dashboard for managing all system functionalities and automated alerting efficiently.",
    keyAspects: [
      "Unified desktop console linking Student Details, Face Detector, Attendance & Training",
      "Auto-Mail Engine automatically sending exam ineligibility notices when attendance < 75%",
      "Power BI / visual analytics for monitoring attendance patterns and student engagement"
    ]
  }
];

export const MODULES_DATA: ModuleItem[] = [
  {
    id: "module-1",
    moduleNumber: 1,
    title: "User Interface for Data Collection",
    tagline: "Structured Data Entry & Administrative Management",
    description: "Focuses on designing an intuitive and interactive GUI using Python's Tkinter library. Enables administrators and teachers to enter, manage, and organize student information such as Name, PRN, Roll Number, Department, Course, and Email details.",
    techDetails: ["Tkinter structured frames", "Treeview widget", "CRUD operations (Save, Update, Delete, Reset)", "Photo capture triggers"],
    keyComponents: [
      "Current Course Information (Dept, Course, Year, Semester)",
      "Class Course Information (PRN, Roll No, Gender, Student Email, Parent Email)",
      "Tabular Treeview search and filter engine"
    ],
    imageSrc: "./assets/report/fig6-1-ui-data-collection.jpg",
    figureCaption: "Figure 6.1: User Interface for Data Collection (Student Management System GUI)"
  },
  {
    id: "module-2",
    moduleNumber: 2,
    title: "Database Connectivity",
    tagline: "Secure Real-Time MySQL Relational Backend",
    description: "Establishes a secure and real-time connection between the Python application and the MySQL database using the MySQL Connector library. Supports CRUD operations executed via cursor objects with complete transactional consistency.",
    techDetails: ["MySQL Server", "MySQL Connector for Python", "Cursor execution", "Encrypted relational storage"],
    keyComponents: [
      "`student_db` database architecture",
      "`student` master table with indexed PRN keys",
      "Synchronized database updates linked with the GUI"
    ],
    imageSrc: "./assets/report/fig6-2-db-connectivity.jpg",
    figureCaption: "Figure 6.2: MySQL Database Connectivity & Schema Architecture"
  },
  {
    id: "module-3",
    moduleNumber: 3,
    title: "Facial Data Collection",
    tagline: "Automated OpenCV Image Extraction & Dataset Generation",
    description: "Handles the capture, storage, and management of student facial images by integrating OpenCV with the MySQL database. Users can add or update photo samples through a webcam or local file selection, with images tagged by PRN.",
    techDetails: ["OpenCV (cv2) VideoCapture", "Haar Cascade frontal face classifier", "Gray-scale conversion & normalization", "PRN-indexed image dataset"],
    keyComponents: [
      "Automated multi-angle face snapshot generation",
      "Standardized resolution and noise filtering",
      "Dataset linking with PRN identifier for ML training"
    ],
    imageSrc: "./assets/report/fig6-3-facial-dataset.png",
    figureCaption: "Figure 6.3: Facial Data Collection & Preprocessed Image Dataset"
  },
  {
    id: "module-4",
    moduleNumber: 4,
    title: "Application Interface",
    tagline: "Centralized Desktop Control Dashboard",
    description: "Serves as the central command dashboard of the Smart Attendance System, providing one-click access to all major system operations including Student Details, Face Recognition, Attendance Logs, Train Data, Photos, Visualization, Developer, and Exit.",
    techDetails: ["Tkinter graphical windowing", "PIL / ImageTk rendering", "Independent modular child windows", "Clean tile-based navigation"],
    keyComponents: [
      "Student Details Management Tile",
      "Real-time Face Detector Launcher",
      "Attendance Record Inspector & Train Data Trigger",
      "Data Visualization & System Exit Controls"
    ],
    imageSrc: "./assets/report/fig6-4-application-interface.jpg",
    figureCaption: "Figure 6.4: Application Interface (Centralized System Software Dashboard)"
  },
  {
    id: "module-5",
    moduleNumber: 5,
    title: "Face Detection and Recognition",
    tagline: "Real-Time AI Video Stream Classification & Attendance Logging",
    description: "Implements real-time face detection and recognition using OpenCV and Machine Learning algorithms (SVM / LBPH) to identify students through live webcam video feeds. Matches live facial coordinates against trained data and marks attendance in the database.",
    techDetails: ["Real-time webcam stream processing", "Haar Cascade detector", "LBPH / SVM classification model", "Duplicate marking prevention"],
    keyComponents: [
      "Contactless live facial verification",
      "Confidence threshold calculation",
      "Automatic timestamp & date attendance entry into MySQL"
    ]
  },
  {
    id: "module-6",
    moduleNumber: 6,
    title: "Auto-Mail Sending Feature",
    tagline: "Automated < 75% Attendance Ineligibility Notification Engine",
    description: "Automatically sends email notifications to students and their guardians when attendance falls below the mandatory 75% threshold. Proactively warns about final exam ineligibility and prompts immediate attendance recovery.",
    techDetails: ["Python smtplib / Email engine", "Automated SQL threshold query (`< 75%`)", "Formatted HTML/text email templates", "Guardian & student simultaneous dispatch"],
    keyComponents: [
      "Defaulter list generation from MySQL",
      "Exam ineligibility warning dispatches",
      "Strengthens institutional communication and accountability"
    ]
  }
];

export const FLOW_DIAGRAM_STEPS: FlowStep[] = [
  {
    step: 1,
    title: "User Interface",
    category: "Input",
    description: "Administrator or faculty launches the Tkinter desktop GUI to input or query student details.",
    details: "Collects Name, PRN, Roll No, Department, Course, Year, Semester, and Email details."
  },
  {
    step: 2,
    title: "Connection to MySQL Database",
    category: "Database",
    description: "Secure database handshake initiated using MySQL Connector.",
    details: "Validates connection to `student_db` and verifies table permissions and schema synchronization."
  },
  {
    step: 3,
    title: "Facial Data Collection",
    category: "Vision Engine",
    description: "Webcam activates to capture and preprocess facial samples linked to student PRN.",
    details: "Captures multi-frame facial crops, applies grayscale conversion, and stores them in the training dataset."
  },
  {
    step: 4,
    title: "Application Interface",
    category: "System State",
    description: "Centralized control console displays active options for training, detection, and logs.",
    details: "Presents modular tiles (Student Details, Face Detector, Attendance, Train Data, Photos, Visualization)."
  },
  {
    step: 5,
    title: "Start System",
    category: "System State",
    description: "System model training is invoked and live recognition environment is prepared.",
    details: "Trained classifier weights are loaded into memory ready for real-time video stream processing."
  },
  {
    step: 6,
    title: "Face Detection",
    category: "Vision Engine",
    description: "Haar Cascade algorithm scans live video frames to locate facial bounding boxes.",
    details: "Isolates coordinates of faces present in the camera frame with real-time bounding overlays."
  },
  {
    step: 7,
    title: "Face Recognition",
    category: "Vision Engine",
    description: "Feature extraction & classification using LBPH / SVM algorithm against dataset.",
    details: "Computes confidence score and maps recognized facial features to the corresponding student PRN."
  },
  {
    step: 8,
    title: "Attendance Marked in DB",
    category: "Logging & Analytics",
    description: "System writes confirmed student attendance record directly into MySQL database.",
    details: "Logs Student Name, Roll No, PRN, Department, Time, Date, and Attendance Status (Present)."
  },
  {
    step: 9,
    title: "Dashboard Visualization",
    category: "Logging & Analytics",
    description: "Visual charts display real-time attendance trends and trigger auto-mail if < 75%.",
    details: "Aggregates overall class attendance, highlights defaulters, and renders statistical graphs."
  },
  {
    step: 10,
    title: "End System",
    category: "System State",
    description: "Session completed; logs archived and camera stream gracefully closed.",
    details: "Ensures clean disconnection of MySQL cursor and memory release of OpenCV video capture."
  }
];

export const TECHNOLOGIES_DATA: TechItem[] = [
  {
    name: "Python",
    category: "Programming & GUI",
    role: "Core Programming Language",
    description: "Main programming backbone integrating computer vision, GUI components, database queries, and automation scripts.",
    badge: "Python 3.x"
  },
  {
    name: "OpenCV (cv2)",
    category: "AI & Computer Vision",
    role: "Real-Time Computer Vision Engine",
    description: "Used for live webcam video capture, frame processing, facial region localization, and image normalization.",
    badge: "Computer Vision"
  },
  {
    name: "Haar Cascade Classifier",
    category: "Algorithms & ML",
    role: "Face Detection Algorithm",
    description: "Pre-trained object detection algorithm utilizing edge, line, and four-rectangle features to locate human faces rapidly.",
    badge: "Object Detection"
  },
  {
    name: "LBPH / SVM Classifier",
    category: "Algorithms & ML",
    role: "Facial Feature Recognition & Classification",
    description: "Local Binary Patterns Histograms (LBPH) and Support Vector Machines for robust feature extraction and accurate classification under varied lighting.",
    badge: "Machine Learning"
  },
  {
    name: "MySQL Server",
    category: "Database",
    role: "Relational Database Management System",
    description: "Secure structured backend database storing student master records, photo dataset mappings, and historical attendance logs.",
    badge: "RDBMS"
  },
  {
    name: "MySQL Connector",
    category: "Database",
    role: "Database Connectivity Driver",
    description: "Enables low-latency communication and SQL cursor execution between the Python desktop application and MySQL.",
    badge: "Database Driver"
  },
  {
    name: "Tkinter",
    category: "Programming & GUI",
    role: "Desktop Graphical User Interface",
    description: "Provides the structured multi-window UI for student data entry, records management, search filtering, and navigation.",
    badge: "Desktop GUI"
  },
  {
    name: "PIL / ImageTk",
    category: "Programming & GUI",
    role: "Image Processing & GUI Rendering",
    description: "Handles dynamic image loading, resizing, and rendering of graphical assets inside Tkinter windows.",
    badge: "Image Library"
  },
  {
    name: "Auto-Mail Alert (SMTP Engine)",
    category: "Communication & Reporting",
    role: "Automated Defaulter Warning Dispatch",
    description: "Monitors attendance percentages and dispatches automatic email warnings to students and guardians when attendance drops below 75%.",
    badge: "Notification Engine"
  },
  {
    name: "Power BI / Dashboard Analytics",
    category: "Communication & Reporting",
    role: "Data Visualization & Trend Insights",
    description: "Visualizes real-time attendance statistics through interactive charts, enabling faculty to spot attendance irregularities early.",
    badge: "Analytics"
  }
];

export const REQUIREMENTS_DATA = {
  software: [
    { name: "Operating System", spec: "Windows 10 / Windows 11 / Linux" },
    { name: "Programming Language", spec: "Python 3.8 or above" },
    { name: "Computer Vision Library", spec: "OpenCV (opencv-python, opencv-contrib-python)" },
    { name: "Database", spec: "MySQL Server 8.0 & MySQL Workbench" },
    { name: "GUI Framework", spec: "Tkinter & PIL (Pillow)" },
    { name: "Connector", spec: "mysql-connector-python" },
    { name: "Analytics & Email", spec: "smtplib, Power BI / Matplotlib" }
  ],
  hardware: [
    { name: "Processor", spec: "Intel Core i3 / i5 or AMD Ryzen equivalent" },
    { name: "RAM", spec: "4 GB RAM minimum (8 GB recommended for video processing)" },
    { name: "Camera", spec: "Standard HD Webcam (720p / 1080p)" },
    { name: "Storage", spec: "500 MB free hard drive space for software & dataset" },
    { name: "Network", spec: "Internet connection required for Auto-Mail SMTP notification dispatches" }
  ]
};

export const ADVANTAGES_DATA = [
  {
    title: "Eliminates Proxy Attendance",
    description: "Contactless biometric facial verification ensures that only physically present students are logged, preventing buddy punching.",
    icon: "ShieldCheck"
  },
  {
    title: "Saves Valuable Teaching Time",
    description: "Automates roll call in seconds, returning 10–15 minutes of instructional time to educators during every single lecture.",
    icon: "Clock"
  },
  {
    title: "Proactive < 75% Attendance Auto-Mail",
    description: "Automatically notifies students and parents before semester finals, preventing last-minute exam disqualification surprises.",
    icon: "MailCheck"
  },
  {
    title: "Real-Time MySQL Data Integrity",
    description: "All records are securely timestamped and updated in MySQL without the risk of paper damage, tampering, or loss.",
    icon: "Database"
  },
  {
    title: "Data-Driven Visual Insights",
    description: "Empowers department heads with instant charts and analytics to monitor student engagement trends and attendance patterns.",
    icon: "TrendingUp"
  },
  {
    title: "Contactless & Modern",
    description: "Hygienic and modern solution suited for contemporary academic environments, replacing physical fingerprint touches.",
    icon: "ScanFace"
  }
];

export const APPLICATIONS_DATA = [
  {
    title: "Polytechnic & Engineering Institutes",
    description: "Classrooms, computer laboratories, and workshop sessions requiring strict attendance tracking for exam eligibility.",
    icon: "GraduationCap"
  },
  {
    title: "Colleges & Universities",
    description: "High-capacity lecture halls and auditoriums where manual roll calls are inefficient and time-prohibitive.",
    icon: "School"
  },
  {
    title: "Examination Halls & Testing Centers",
    description: "Fast identity verification of registered candidates to prevent impersonation and unauthorized entry.",
    icon: "ClipboardCheck"
  },
  {
    title: "Institutional Seminars & Conferences",
    description: "Automated delegate tracking, session check-ins, and participant certificate verification.",
    icon: "Building2"
  }
];

export const RESULTS_DATA = [
  {
    title: "Intuitive Data Entry & Record Organization",
    outcome: "Successfully designed a clean Tkinter GUI that simplifies student record entry, photo attachment, and Treeview record filtering with zero data loss.",
    verified: true
  },
  {
    title: "Secure MySQL Database Integration",
    outcome: "Established robust transactional synchronization with MySQL `student_db`, enabling instant record queries and consistent attendance logging.",
    verified: true
  },
  {
    title: "Reliable Facial Dataset Capture & Linking",
    outcome: "Captured high-accuracy facial samples indexed by PRN, preprocessed with grayscale normalization for reliable machine learning model training.",
    verified: true
  },
  {
    title: "Centralized Dashboard & Automated Notification",
    outcome: "Integrated all operational modules into a single console, successfully testing automated email warnings for students falling below 75% attendance.",
    verified: true
  }
];

export const FUTURE_SCOPE_DATA: FutureScopeItem[] = [
  {
    number: "01",
    title: "Centralized Cloud Storage & Multi-Campus Access",
    description: "Enables centralized and secure cloud-hosted storage of attendance records with real-time access across multiple departments and campus locations, enhancing scalability and uptime.",
    icon: "Cloud"
  },
  {
    number: "02",
    title: "Dedicated Mobile Application & Push Notifications",
    description: "Provides direct mobile app access for students, teachers, and guardians on Android/iOS with instant push notifications for daily attendance and timetable updates.",
    icon: "Smartphone"
  },
  {
    number: "03",
    title: "Advanced Real-Time Interactive Analytics & Reporting",
    description: "Enriches dashboard reporting with real-time visual charts, deep analytics, and automated administrative export reports to support informed decision-making.",
    icon: "LineChart"
  },
  {
    number: "04",
    title: "Student Engagement & Punctuality Trend Monitoring",
    description: "Monitors long-term attendance patterns, arrival punctuality, and engagement trends to enable early identification of irregular behavior and proactive academic intervention.",
    icon: "Activity"
  }
];

export const CONCLUSION_DATA = {
  text: "In conclusion, the Smart Attendance System is a well-structured and integrated solution that combines a user-friendly Tkinter-based interface, secure MySQL database connectivity, and advanced face detection and recognition using OpenCV to automate the entire attendance process. From efficient student data entry and facial data collection to real-time recognition and automatic attendance marking, each module works seamlessly to ensure accuracy, reliability, and ease of use. The centralized application interface enables smooth navigation across all functionalities, while the auto-mail feature enhances accountability by notifying students and guardians about low attendance. Overall, the system reduces manual effort, prevents proxy attendance, improves administrative efficiency, and demonstrates a scalable and practical approach to modern attendance management in educational institutions."
};
