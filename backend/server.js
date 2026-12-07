
import express from "express";
import cors from "cors";
import multer from "multer";
import db from "./config/db.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

const AVAILABLE_THEMES = [
    "light",
    "dark",
    "blue",
    "red",
    "orange",
    "green",
    "purple",
    "teal"
];

// ===================================
// MULTER CONFIGURATION
// ===================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${randomUUID()}${extension}`);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed"));
        }
    }
});

// ===================================
// HOME API
// ===================================

app.get("/", (req, res) => {
    res.send("Student Management System API Running");
});

// ===================================
// STUDENT MANAGEMENT APIs
// ===================================

// GET ALL STUDENTS

app.get("/students", async (req, res) => {
    try {
        const [students] = await db.query(
            "SELECT * FROM students ORDER BY id DESC"
        );

        res.status(200).json(students);
    } catch (error) {
        console.error("Get students error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ADD NEW STUDENT

app.post("/students", upload.single("photo"), async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            gender,
            course,
            address,
            status
        } = req.body;

        if (!name || !email || !phone || !course) {
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const photo = req.file
            ? `uploads/${req.file.filename}`
            : null;

        const [result] = await db.query(
            `INSERT INTO students
            (name, email, phone, gender, course, address, status, photo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                email,
                phone,
                gender || null,
                course,
                address || null,
                status || "Active",
                photo
            ]
        );

        res.status(201).json({
            message: "Student added successfully",
            id: result.insertId,
            photo
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error("Add student error:", error);
        res.status(500).json({ message: error.message });
    }
});

// UPDATE STUDENT

app.put("/students/:id", upload.single("photo"), async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            email,
            phone,
            gender,
            course,
            address,
            status
        } = req.body;

        const [existingStudents] = await db.query(
            "SELECT photo FROM students WHERE id = ?",
            [id]
        );

        if (existingStudents.length === 0) {
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(404).json({
                message: "Student not found"
            });
        }

        const oldPhoto = existingStudents[0].photo;

        const photo = req.file
            ? `uploads/${req.file.filename}`
            : oldPhoto;

        await db.query(
            `UPDATE students
            SET name = ?, email = ?, phone = ?,
            gender = ?, course = ?, address = ?,
            status = ?, photo = ?
            WHERE id = ?`,
            [
                name,
                email,
                phone,
                gender || null,
                course,
                address || null,
                status || "Active",
                photo,
                id
            ]
        );

        if (req.file && oldPhoto) {
            const oldPhotoPath = path.join(__dirname, oldPhoto);

            if (fs.existsSync(oldPhotoPath)) {
                fs.unlinkSync(oldPhotoPath);
            }
        }

        res.json({
            message: "Student updated successfully",
            photo
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error("Update student error:", error);
        res.status(500).json({ message: error.message });
    }
});

// DELETE STUDENT

app.delete("/students/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [students] = await db.query(
            "SELECT photo FROM students WHERE id = ?",
            [id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const photo = students[0].photo;

        await db.query(
            "DELETE FROM students WHERE id = ?",
            [id]
        );

        if (photo) {
            const photoPath = path.join(__dirname, photo);

            if (fs.existsSync(photoPath)) {
                fs.unlinkSync(photoPath);
            }
        }

        res.json({
            message: "Student deleted successfully"
        });
    } catch (error) {
        console.error("Delete student error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ===================================
// ATTENDANCE MANAGEMENT APIs
// ===================================

// GET ATTENDANCE BY DATE

app.get("/attendance", async (req, res) => {
    try {
        const { date } = req.query;

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: "Valid attendance date is required (YYYY-MM-DD)"
            });
        }

        const [rows] = await db.query(
            `SELECT
                students.id AS student_id,
                students.name,
                students.email,
                students.course,
                students.photo,
                attendance.status,
                attendance.attendance_date
            FROM students
            LEFT JOIN attendance
                ON students.id = attendance.student_id
                AND attendance.attendance_date = ?
            ORDER BY students.name ASC`,
            [date]
        );

        res.status(200).json(rows);
    } catch (error) {
        console.error("Attendance fetch error:", error);
        res.status(500).json({ message: error.message });
    }
});

// MARK OR UPDATE ATTENDANCE

app.post("/attendance", async (req, res) => {
    try {
        const {
            student_id,
            attendance_date,
            status
        } = req.body;

        if (
            !student_id ||
            !attendance_date ||
            !/^\d{4}-\d{2}-\d{2}$/.test(attendance_date) ||
            !["Present", "Absent"].includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid attendance details"
            });
        }

        await db.query(
            `INSERT INTO attendance
                (student_id, attendance_date, status)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                status = VALUES(status)`,
            [student_id, attendance_date, status]
        );

        res.status(200).json({
            message: "Attendance saved successfully"
        });
    } catch (error) {
        console.error("Attendance save error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ===================================
// TEACHER MANAGEMENT APIs
// ===================================

// GET ALL TEACHERS

app.get("/teachers", async (req, res) => {
    try {
        const [teachers] = await db.query(
            "SELECT * FROM teachers ORDER BY id DESC"
        );

        res.status(200).json(teachers);
    } catch (error) {
        console.error("Get teachers error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ADD NEW TEACHER

app.post("/teachers", async (req, res) => {
    try {
        const { name, email, phone, subject } = req.body;

        if (!name || !email || !phone || !subject) {
            return res.status(400).json({
                message: "Please fill all teacher fields"
            });
        }

        const [result] = await db.query(
            `INSERT INTO teachers (name, email, phone, subject)
             VALUES (?, ?, ?, ?)`,
            [name, email, phone, subject]
        );

        res.status(201).json({
            message: "Teacher added successfully",
            id: result.insertId
        });
    } catch (error) {
        console.error("Add teacher error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This teacher email already exists"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// UPDATE TEACHER

app.put("/teachers/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, subject } = req.body;

        if (!name || !email || !phone || !subject) {
            return res.status(400).json({
                message: "Please fill all teacher fields"
            });
        }

        const [existing] = await db.query(
            "SELECT id FROM teachers WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Teacher not found"
            });
        }

        await db.query(
            `UPDATE teachers
             SET name = ?, email = ?, phone = ?, subject = ?
             WHERE id = ?`,
            [name, email, phone, subject, id]
        );

        res.json({
            message: "Teacher updated successfully"
        });
    } catch (error) {
        console.error("Update teacher error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This teacher email already exists"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// DELETE TEACHER

app.delete("/teachers/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await db.query(
            "SELECT id FROM teachers WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Teacher not found"
            });
        }

        await db.query(
            "DELETE FROM teachers WHERE id = ?",
            [id]
        );

        res.json({
            message: "Teacher deleted successfully"
        });
    } catch (error) {
        console.error("Delete teacher error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ===================================
// COURSE MANAGEMENT APIs
// ===================================

// GET ALL COURSES

app.get("/courses", async (req, res) => {
    try {
        const [courses] = await db.query(
            "SELECT * FROM courses ORDER BY id DESC"
        );

        res.status(200).json(courses);
    } catch (error) {
        console.error("Get courses error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ADD NEW COURSE

app.post("/courses", async (req, res) => {
    try {
        const {
            course_name,
            course_code,
            duration,
            fees
        } = req.body;

        if (
            !course_name ||
            !course_code ||
            !duration ||
            fees === undefined ||
            fees === ""
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO courses
            (course_name, course_code, duration, fees)
            VALUES (?, ?, ?, ?)`,
            [course_name, course_code, duration, fees]
        );

        res.status(201).json({
            message: "Course added successfully",
            id: result.insertId
        });
    } catch (error) {
        console.error("Add course error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// UPDATE COURSE

app.put("/courses/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const {
            course_name,
            course_code,
            duration,
            fees
        } = req.body;

        if (
            !course_name ||
            !course_code ||
            !duration ||
            fees === undefined ||
            fees === ""
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const [result] = await db.query(
            `UPDATE courses
            SET course_name = ?, course_code = ?, duration = ?, fees = ?
            WHERE id = ?`,
            [course_name, course_code, duration, fees, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json({
            message: "Course updated successfully"
        });
    } catch (error) {
        console.error("Update course error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        res.status(500).json({ message: error.message });
    }
});

// DELETE COURSE

app.delete("/courses/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM courses WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json({
            message: "Course deleted successfully"
        });
    } catch (error) {
        console.error("Delete course error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ===================================
// SETTINGS MANAGEMENT APIs
// ===================================

// GET SETTINGS

app.get("/settings", async (req, res) => {
    try {
        let [rows] = await db.query(
            "SELECT * FROM settings ORDER BY id ASC LIMIT 1"
        );

        if (rows.length === 0) {
            await db.query(
                `INSERT INTO settings
                (
                    profile_name,
                    profile_email,
                    profile_phone,
                    profile_role,
                    institute_name,
                    institute_email,
                    institute_phone,
                    institute_address,
                    notify_new_student,
                    notify_attendance,
                    notify_teacher_updates,
                    theme
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    "",
                    "",
                    "",
                    "Admin",
                    "",
                    "",
                    "",
                    "",
                    true,
                    true,
                    true,
                    "light"
                ]
            );

            [rows] = await db.query(
                "SELECT * FROM settings ORDER BY id ASC LIMIT 1"
            );
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error("Get settings error:", error);
        res.status(500).json({ message: error.message });
    }
});

// UPDATE SETTINGS

app.put("/settings", async (req, res) => {
    try {
        const {
            profile_name,
            profile_email,
            profile_phone,
            profile_role,
            institute_name,
            institute_email,
            institute_phone,
            institute_address,
            notify_new_student,
            notify_attendance,
            notify_teacher_updates,
            theme
        } = req.body;

        // Validate selected theme
        if (theme && !AVAILABLE_THEMES.includes(theme)) {
            return res.status(400).json({
                message: "Invalid theme selected"
            });
        }

        // Find existing settings row
        let [rows] = await db.query(
            "SELECT id FROM settings ORDER BY id ASC LIMIT 1"
        );

        // Create default row if not available
        if (rows.length === 0) {
            await db.query(
                "INSERT INTO settings (profile_role, theme) VALUES (?, ?)",
                ["Admin", "light"]
            );

            [rows] = await db.query(
                "SELECT id FROM settings ORDER BY id ASC LIMIT 1"
            );
        }

        const settingsId = rows[0].id;

        await db.query(
            `UPDATE settings SET
                profile_name = ?,
                profile_email = ?,
                profile_phone = ?,
                profile_role = ?,
                institute_name = ?,
                institute_email = ?,
                institute_phone = ?,
                institute_address = ?,
                notify_new_student = ?,
                notify_attendance = ?,
                notify_teacher_updates = ?,
                theme = ?
            WHERE id = ?`,
            [
                profile_name ?? "",
                profile_email ?? "",
                profile_phone ?? "",
                profile_role ?? "Admin",
                institute_name ?? "",
                institute_email ?? "",
                institute_phone ?? "",
                institute_address ?? "",
                notify_new_student ?? true,
                notify_attendance ?? true,
                notify_teacher_updates ?? true,
                theme ?? "light",
                settingsId
            ]
        );

        const [updatedSettings] = await db.query(
            "SELECT * FROM settings WHERE id = ?",
            [settingsId]
        );

        res.status(200).json({
            message: "Settings updated successfully",
            settings: updatedSettings[0]
        });
    } catch (error) {
        console.error("Update settings error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ===================================
// MULTER ERROR HANDLER
// ===================================

app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            message:
                error.code === "LIMIT_FILE_SIZE"
                    ? "Photo size must be less than 5 MB"
                    : error.message
        });
    }

    if (error) {
        return res.status(400).json({
            message: error.message
        });
    }

    next();
});

// ===================================
// SERVER START
// ===================================

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
