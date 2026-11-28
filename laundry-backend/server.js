const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const dotenv = require("dotenv");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const crypto = require("crypto");
dotenv.config();

const app = express();
const PORT = 5000;

/* =========================================================
   CLOUDINARY
========================================================= */


cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  api_key: process.env.CLOUDINARY_API_KEY?.trim(),
  api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
});

console.log("Cloudinary Config Check:", {
  cloudName: cloudinary.config().cloud_name,
  apiKey: cloudinary.config().api_key,
  secretPresent: Boolean(cloudinary.config().api_secret),
});

(async () => {
  try {
    const result = await cloudinary.api.ping();
    console.log("CLOUDINARY PING SUCCESS:", result.status);
  } catch (error) {
    console.error("CLOUDINARY PING ERROR DETAILS:");
    console.error("Error type:", typeof error);
    console.error("Error name:", error?.name);
    console.error("Error message:", error?.message);
    console.error("Error string:", String(error));
    console.error("Error stack:", error?.stack);
    console.error(
      "Nested error:",
      error?.error?.message || error?.error
    );
    console.error("Error keys:", Object.keys(error || {}));
  }
})();


/* =========================================================
   MIDDLEWARE
========================================================= */

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://splendid-enchantment-production-816de9ba.up.railway.app",
      "https://splendid-enchantment-production.up.railway.app"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
});

/* =========================================================
   MYSQL CONNECTION
========================================================= */

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3307,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "clothtracer",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/* =========================================================
   HOME
========================================================= */

app.get("/", (req, res) => {
  res.send("Laundry Backend Server Started");
});

/* =========================================================
   TEST DATABASE
========================================================= */

app.get("/api/test-db", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 AS result");

    res.json({
      success: true,
      message: "MySQL connected successfully!",
      data: rows,
    });
  } catch (error) {
    console.error("DB TEST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "MySQL connection failed.",
      error: error.message,
    });
  }
});

/* =========================================================
   USERS
========================================================= */

/* GET ALL USERS */

app.get("/api/users", async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT
        user_id,
        firebase_uid,
        name,
        email,
        roll_number,
        phone_number,
        hostel,
        laundry_number
      FROM users
      ORDER BY user_id DESC
    `);

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
      error: error.message,
    });
  }
});


/* GET USER BY ID */

app.get("/api/users/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    const [users] = await db.query(
      `
      SELECT
        user_id,
        firebase_uid,
        name,
        email,
        roll_number,
        phone_number,
        hostel,
        laundry_number
      FROM users
      WHERE user_id = ?
      LIMIT 1
      `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.json({
      success: true,
      data: users[0],
    });
  } catch (error) {
    console.error("GET USER ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch user.",
      error: error.message,
    });
  }
});


/* GET USER BY FIREBASE UID */

app.get(
  "/api/users/firebase/:firebase_uid",
  async (req, res) => {
    try {
      const firebaseUid =
        req.params.firebase_uid;

      const [users] = await db.query(
        `
        SELECT
          user_id,
          firebase_uid,
          name,
          email,
          roll_number,
          phone_number,
          hostel,
          laundry_number
        FROM users
        WHERE firebase_uid = ?
        LIMIT 1
        `,
        [firebaseUid]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      res.json({
        success: true,
        data: users[0],
      });
    } catch (error) {
      console.error(
        "GET FIREBASE USER ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Failed to fetch user.",
        error: error.message,
      });
    }
  }
);


/* CREATE USER */

app.post("/api/users", async (req, res) => {
  try {
    const {
      firebase_uid,
      name,
      email,
      roll_number,
      phone_number,
      hostel,
      laundry_number,
    } = req.body;

    if (
      !firebase_uid ||
      !name?.trim() ||
      !email?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Firebase UID, name and email are required.",
      });
    }

    const [result] = await db.execute(
      `
      INSERT INTO users
      (
        firebase_uid,
        name,
        email,
        roll_number,
        phone_number,
        hostel,
        laundry_number
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        firebase_uid,
        name.trim(),
        email.trim(),
        roll_number?.trim() || null,
        phone_number?.trim() || null,
        hostel?.trim() || null,
        laundry_number?.trim() || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully.",
      data: {
        user_id: result.insertId,
      },
    });
  } catch (error) {
    console.error("CREATE USER ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create user.",
      error: error.message,
    });
  }
});


/* =========================================================
   UPDATE USER PROFILE
   IMPORTANT:
   laundry_number IS NOT UPDATED HERE
========================================================= */

app.put("/api/users/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    const {
      name,
      roll_number,
      email,
      laundry_number,
      phone_number,
      hostel,
    } = req.body;

    // Check required fields
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    if (!roll_number || !roll_number.trim()) {
      return res.status(400).json({
        success: false,
        message: "Roll number is required.",
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    if (!phone_number || !phone_number.trim()) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required.",
      });
    }

    if (!hostel || !hostel.trim()) {
      return res.status(400).json({
        success: false,
        message: "Hostel is required.",
      });
    }

    // First check whether user exists
    const [users] = await db.execute(
      `
      SELECT user_id
      FROM users
      WHERE user_id = ?
      LIMIT 1
      `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Update profile
    await db.execute(
      `
      UPDATE users
      SET
        name = ?,
        roll_number = ?,
        email = ?,
        laundry_number = ?,
        phone_number = ?,
        hostel = ?
      WHERE user_id = ?
      `,
      [
        name.trim(),
        roll_number.trim(),
        email.trim(),
        laundry_number ?? null,
        phone_number.trim(),
        hostel.trim(),
        userId,
      ]
    );

    res.json({
      success: true,
      message: "Student details updated successfully.",
    });

  } catch (error) {
    console.error(
      "UPDATE USER ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to update profile.",
      error: error.message,
    });
  }
});


/* =========================================================
   STUDENT CONFIRM LAUNDRY RECEIVED
========================================================= */

app.patch(
  "/api/laundry/record/:recordId/confirm-received",
  async (req, res) => {
    let connection;

    try {
      const { recordId } = req.params;
      const { student_id } = req.body;

      if (!student_id) {
        return res.status(400).json({
          success: false,
          message: "Student ID is required.",
        });
      }

      connection = await db.getConnection();
      await connection.beginTransaction();

      // Verify that this laundry record belongs to this student.
      // Lock the row so the same record cannot be confirmed twice concurrently.
      const [records] = await connection.query(
        `
        SELECT
          lr.record_id,
          lr.status,
          u.hostel
        FROM laundry_records lr
        INNER JOIN users u
          ON lr.student_id = u.user_id
        WHERE lr.record_id = ?
          AND lr.student_id = ?
        LIMIT 1
        FOR UPDATE
        `,
        [recordId, student_id]
      );

      if (records.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: "Laundry record not found.",
        });
      }

      const record = records[0];

      if (record.status === "Collected") {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: "Laundry has already been collected.",
        });
      }

      // Get today's day using India local time.
      const dayCode = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: "Asia/Kolkata",
      })
        .format(new Date())
        .toUpperCase();

      // Confirm that today is this student's hostel collection day.
      const [scheduled] = await connection.query(
        `
        SELECT schedule_id
        FROM laundry_schedule
        WHERE day_of_week = ?
          AND hostel = ?
        LIMIT 1
        `,
        [dayCode, record.hostel]
      );

      if (scheduled.length === 0) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: "Today is not your hostel's scheduled collection day.",
        });
      }

      // Save the confirmation first. The laundry record is retained permanently.
      await connection.execute(
        `
        UPDATE laundry_records
        SET status = 'Collected',
            received_confirmed_at = CURRENT_TIMESTAMP
        WHERE record_id = ?
          AND student_id = ?
        `,
        [recordId, student_id]
      );

      // Fetch only images belonging to this laundry submission.
      const [images] = await connection.query(
        `
        SELECT
          ci.image_id,
          ci.public_id
        FROM cloth_images ci
        INNER JOIN laundry_items li
          ON ci.item_id = li.item_id
        WHERE li.record_id = ?
          AND ci.image_deleted_at IS NULL
        `,
        [recordId]
      );

      await connection.commit();

      // Cloudinary deletion happens after the database confirmation is safely saved.
      let deletedCount = 0;
      let pendingCount = 0;

      for (const image of images) {
        // Older uploads may not have a public_id stored.
        if (!image.public_id) {
          pendingCount++;
          continue;
        }

        try {
          const cloudinaryResult = await cloudinary.uploader.destroy(
            image.public_id
          );

          if (
            cloudinaryResult.result === "ok" ||
            cloudinaryResult.result === "not found"
          ) {
            await db.execute(
              `
              UPDATE cloth_images
              SET image_url = NULL,
                  image_deleted_at = CURRENT_TIMESTAMP
              WHERE image_id = ?
              `,
              [image.image_id]
            );

            deletedCount++;
          } else {
            pendingCount++;
          }
        } catch (deleteError) {
          console.error(
            `CLOUDINARY DELETE ERROR for image ${image.image_id}:`,
            deleteError
          );
          pendingCount++;
        }
      }

      return res.json({
        success: true,
        message:
          pendingCount === 0
            ? "Laundry received successfully. Associated photos have been deleted."
            : "Laundry confirmation saved. Some photos could not be deleted and may need retrying.",
        data: {
          record_id: Number(recordId),
          status: "Collected",
          received_confirmed: true,
          deleted_images: deletedCount,
          pending_images: pendingCount,
        },
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error("ROLLBACK ERROR:", rollbackError);
        }
      }

      console.error("CONFIRM RECEIVED ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to confirm laundry.",
      });
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }
);


/* =========================================================
   STUDENT LAUNDRY HISTORY
========================================================= */

app.get(
  "/api/laundry/:studentId",
  async (req, res) => {
    try {
      const studentId = req.params.studentId;

      const dayCode = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: "Asia/Kolkata",
      })
        .format(new Date())
        .toUpperCase();

      // Return one row per laundry item. ViewHistory.jsx groups
      // these rows by record_id to build each receipt card.
      const [records] = await db.query(
        `
        SELECT
          lr.record_id,
          lr.student_id,
          lr.slip_number,
          lr.number_of_items,
          lr.submission_date,
          lr.status,
          lr.received_confirmed_at,
          li.item_type,
          li.quantity,
          u.hostel,
          CASE
            WHEN EXISTS (
              SELECT 1
              FROM laundry_schedule ls
              WHERE ls.day_of_week = ?
                AND ls.hostel = u.hostel
            )
            THEN 1
            ELSE 0
          END AS is_collection_day
        FROM laundry_records lr
        INNER JOIN users u
          ON lr.student_id = u.user_id
        LEFT JOIN laundry_items li
          ON lr.record_id = li.record_id
        WHERE lr.student_id = ?
        ORDER BY lr.submission_date DESC, li.item_id ASC
        `,
        [dayCode, studentId]
      );

      res.json({
        success: true,
        data: records,
      });
    } catch (error) {
      console.error("STUDENT LAUNDRY ERROR:", error);

      res.status(500).json({
        success: false,
        message: "Failed to fetch laundry history.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   SINGLE LAUNDRY RECORD
========================================================= */

app.get(
  "/api/laundry/record/:recordId/:studentId",
  async (req, res) => {
    try {
      const recordId =
        req.params.recordId;

      const studentId =
        req.params.studentId;

      const [records] = await db.query(
        `
        SELECT
          record_id,
          student_id,
          slip_number,
          number_of_items,
          submission_date,
          status,
          received_confirmed_at
        FROM laundry_records
        WHERE record_id = ?
          AND student_id = ?
        LIMIT 1
        `,
        [recordId, studentId]
      );

      if (records.length === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Laundry record not found.",
        });
      }

      const record = records[0];

      const [items] = await db.query(
        `
        SELECT
          item_id,
          item_type,
          quantity
        FROM laundry_items
        WHERE record_id = ?
        ORDER BY item_id ASC
        `,
        [recordId]
      );

      const [images] = await db.query(
        `
        SELECT
          ci.image_id,
          ci.item_id,
          ci.image_url
        FROM cloth_images ci
        INNER JOIN laundry_items li
          ON ci.item_id = li.item_id
        WHERE li.record_id = ?
          AND ci.image_url IS NOT NULL
        ORDER BY ci.image_id ASC
        `,
        [recordId]
      );

      const itemsWithPhotos =
        items.map((item) => ({
          item_id: item.item_id,
          item_type: item.item_type,
          quantity: item.quantity,
          image_urls: images
            .filter(
              (image) =>
                image.item_id === item.item_id
            )
            .map(
              (image) =>
                image.image_url
            ),
        }));

      res.json({
        success: true,
        data: {
          record_id: record.record_id,
          student_id: record.student_id,
          slip_number: record.slip_number,
          number_of_items:
            record.number_of_items,
          submission_date:
            record.submission_date,
          status: record.status,
          received_confirmed_at: record.received_confirmed_at,
          items: itemsWithPhotos,
          image_urls: images.map(
            (image) =>
              image.image_url
          ),
        },
      });
    } catch (error) {
      console.error(
        "SINGLE LAUNDRY RECORD ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch laundry record.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   SUBMIT LAUNDRY
========================================================= */

app.post(
  "/api/laundry/submit",
  upload.array("photos", 10),
  async (req, res) => {
    const connection =
      await db.getConnection();

    try {
      const {
        student_id,
        slip_number,
        quantities,
      } = req.body;

      const files = req.files || [];

      if (
        !student_id ||
        !slip_number ||
        !quantities
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Student ID, slip number and quantities are required.",
        });
      }

      let parsedQuantities;

      try {
        parsedQuantities =
          JSON.parse(quantities);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid quantities format.",
        });
      }

      const validItems =
        Object.entries(
          parsedQuantities
        ).filter(
          ([, quantity]) =>
            Number(quantity) > 0
        );

      const totalClothes =
        validItems.reduce(
          (sum, [, quantity]) =>
            sum + Number(quantity),
          0
        );

      if (totalClothes <= 0) {
        return res.status(400).json({
          success: false,
          message:
            "Please select at least one clothing item.",
        });
      }

      if (
        files.length !== totalClothes
      ) {
        return res.status(400).json({
          success: false,
          message:
            `Number of photos (${files.length}) must match number of clothes (${totalClothes}).`,
        });
      }

      await connection.beginTransaction();

      const [recordResult] =
        await connection.execute(
          `
          INSERT INTO laundry_records
         (
           student_id,
           slip_number,
           number_of_items,
           submission_date
         )
         VALUES (?, ?, ?, CURRENT_TIMESTAMP)
          `,
          [
            student_id,
            slip_number,
            totalClothes,
          ]
        );

      const recordId =
        recordResult.insertId;

      const expandedItems = [];

      for (const [
        itemType,
        quantity,
      ] of validItems) {
        const [itemResult] =
          await connection.execute(
            `
            INSERT INTO laundry_items
            (
              record_id,
              item_type,
              quantity
            )
            VALUES (?, ?, ?)
            `,
            [
              recordId,
              itemType,
              Number(quantity),
            ]
          );

        for (
          let i = 0;
          i < Number(quantity);
          i++
        ) {
          expandedItems.push({
            item_id:
              itemResult.insertId,
            item_type: itemType,
          });
        }
      }

      let fileIndex = 0;

      for (
        const item of expandedItems
      ) {
        const file =
          files[fileIndex];

        const uploadResult =
          await new Promise(
            (resolve, reject) => {
              const stream =
                cloudinary.uploader.upload_stream(
                  {
                    folder:
                      "clothtracer/laundry",
                  },
                  (error, result) => {
                    if (error) {
                      reject(error);
                    } else {
                      resolve(result);
                    }
                  }
                );

              stream.end(
                file.buffer
              );
            }
          );

        await connection.execute(
          `
  INSERT INTO cloth_images
  (
    item_id,
    image_url,
    public_id
  )
  VALUES (?, ?, ?)
  `,
          [
            item.item_id,
            uploadResult.secure_url,
            uploadResult.public_id,
          ]
        );

        fileIndex++;
      }

      await connection.commit();

      res.status(201).json({
        success: true,
        message:
          "Laundry submitted successfully!",
        data: {
          record_id: recordId,
          slip_number,
          number_of_items:
            totalClothes,
        },
      });
    } catch (error) {
      await connection.rollback();

      console.error(
        "SUBMIT LAUNDRY ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to submit laundry.",
        error: error.message,
      });
    } finally {
      connection.release();
    }
  }
);


/* =========================================================
   STUDENT COMPLAINTS
========================================================= */

app.get(
  "/api/complaints/:studentId",
  async (req, res) => {
    try {
      const studentId =
        req.params.studentId;

      const [complaints] =
        await db.query(
          `
          SELECT
            c.*,
            u.name,
            u.email,
            u.phone_number,
            u.hostel,
            lr.slip_number,
            lr.submission_date
          FROM complaints c
          JOIN users u
            ON c.student_id = u.user_id
          JOIN laundry_records lr
            ON c.record_id = lr.record_id
          WHERE c.student_id = ?
          ORDER BY c.complaint_id DESC
          `,
          [studentId]
        );

      res.json({
        success: true,
        data: complaints,
      });
    } catch (error) {
      console.error(
        "COMPLAINT ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);


/* =========================================================
   SUBMIT COMPLAINT
========================================================= */

app.post(
  "/api/complaints",
  async (req, res) => {
    try {
      const {
        record_id,
        student_id,
        issue_type,
        description,
        selected_item_id,
        selected_item_type,
        selected_item_photo,
      } = req.body;

      if (
        !record_id ||
        !student_id ||
        !issue_type ||
        !description?.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Record ID, student ID, issue type and description are required.",
        });
      }

      const [records] =
        await db.query(
          `
          SELECT record_id
          FROM laundry_records
          WHERE record_id = ?
            AND student_id = ?
          LIMIT 1
          `,
          [
            record_id,
            student_id,
          ]
        );

      if (records.length === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Laundry record not found for this student.",
        });
      }

      if (selected_item_id) {
        const [items] =
          await db.query(
            `
            SELECT
              item_id,
              item_type
            FROM laundry_items
            WHERE item_id = ?
              AND record_id = ?
            LIMIT 1
            `,
            [
              selected_item_id,
              record_id,
            ]
          );

        if (items.length === 0) {
          return res.status(400).json({
            success: false,
            message:
              "Selected clothing item does not belong to this laundry record.",
          });
        }
      }

      const [result] =
        await db.query(
          `
          INSERT INTO complaints
          (
            record_id,
            student_id,
            issue_type,
            description,
            selected_item_id,
            selected_item_type,
            selected_item_photo,
            status
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, 'Open')
          `,
          [
            record_id,
            student_id,
            issue_type,
            description.trim(),
            selected_item_id ||
            null,
            selected_item_type ||
            null,
            selected_item_photo ||
            null,
          ]
        );

      res.status(201).json({
        success: true,
        message:
          "Complaint submitted successfully!",
        data: {
          complaint_id:
            result.insertId,
          record_id,
          student_id,
          issue_type,
          description:
            description.trim(),
          selected_item_id:
            selected_item_id ||
            null,
          selected_item_type:
            selected_item_type ||
            null,
          selected_item_photo:
            selected_item_photo ||
            null,
          status: "Open",
        },
      });
    } catch (error) {
      console.error(
        "SUBMIT COMPLAINT ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to submit complaint.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   NOTIFICATIONS - STUDENT
========================================================= */

app.get(
  "/api/notifications/:userId",
  async (req, res) => {
    try {
      const userId =
        req.params.userId;

      const [notifications] =
        await db.query(
          `
          SELECT
            notification_id,
            user_id,
            title,
            message,
            notification_type,
            is_read,
            created_at
          FROM notifications
          WHERE user_id = ?
          ORDER BY created_at DESC
          `,
          [userId]
        );

      res.json({
        success: true,
        data: notifications,
      });
    } catch (error) {
      console.error(
        "NOTIFICATION ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch notifications.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN LOGIN
========================================================= */

app.post(
  "/api/admin/login",
  async (req, res) => {
    try {
      const {
        admin_id,
        password,
      } = req.body;

      if (
        !admin_id ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Admin email and password are required.",
        });
      }

      const [admins] =
        await db.query(
          `
          SELECT
            admin_id,
            email,
            password
          FROM admins
          WHERE email = ?
          LIMIT 1
          `,
          [admin_id.trim()]
        );

      if (admins.length === 0) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid Admin Email or Password",
        });
      }

      const admin =
        admins[0];

      if (
        admin.password !==
        password
      ) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid Admin Email or Password",
        });
      }

      res.json({
        success: true,
        message:
          "Login successful",
        data: {
          admin_id:
            admin.admin_id,
          email:
            admin.email,
        },
      });
    } catch (error) {
      console.error(
        "ADMIN LOGIN ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Admin login failed.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN DASHBOARD
========================================================= */

app.get(
  "/api/admin/dashboard",
  async (req, res) => {
    try {
      const [[students]] =
        await db.query(`
          SELECT COUNT(*) AS total_students
          FROM users
        `);

      const [[laundry]] =
        await db.query(`
          SELECT COUNT(*) AS total_laundry
          FROM laundry_records
        `);

      const [[complaints]] =
        await db.query(`
          SELECT
            COUNT(*) AS total_complaints,
            SUM(status = 'Open') AS open_complaints
          FROM complaints
        `);

      const [hostels] =
        await db.query(`
          SELECT DISTINCT
            u.hostel
          FROM users u
          INNER JOIN laundry_records lr
            ON u.user_id = lr.student_id
          WHERE u.hostel IS NOT NULL
            AND TRIM(u.hostel) <> ''
            AND DATE(lr.submission_date) = CURDATE()
          ORDER BY u.hostel ASC
        `);

      const [
        recentComplaints,
      ] = await db.query(`
        SELECT
          c.complaint_id,
          c.issue_type,
          c.status,
          c.created_at,
          u.name
        FROM complaints c
        INNER JOIN users u
          ON c.student_id = u.user_id
        ORDER BY c.created_at DESC
        LIMIT 5
      `);

      res.json({
        success: true,
        data: {
          total_students:
            Number(
              students.total_students ||
              0
            ),

          total_laundry:
            Number(
              laundry.total_laundry ||
              0
            ),

          total_complaints:
            Number(
              complaints.total_complaints ||
              0
            ),

          open_complaints:
            Number(
              complaints.open_complaints ||
              0
            ),

          today_hostels:
            hostels,

          recent_complaints:
            recentComplaints,
        },
      });
    } catch (error) {
      console.error(
        "ADMIN DASHBOARD ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to load dashboard data.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN SCHEDULE
========================================================= */

app.get(
  "/api/admin/schedule",
  async (req, res) => {
    try {
      const [rows] =
        await db.query(`
          SELECT
            schedule_id,
            day_of_week,
            hostel
          FROM laundry_schedule
          ORDER BY
            FIELD(
              day_of_week,
              'MON',
              'TUE',
              'WED',
              'THU',
              'FRI',
              'SAT',
              'SUN'
            ),
            schedule_id ASC
        `);

      const dayNames = {
        MON: "Monday",
        TUE: "Tuesday",
        WED: "Wednesday",
        THU: "Thursday",
        FRI: "Friday",
        SAT: "Saturday",
        SUN: "Sunday",
      };

      const schedule = [
        "MON",
        "TUE",
        "WED",
        "THU",
        "FRI",
        "SAT",
        "SUN",
      ].map((day) => ({
        day,
        name: dayNames[day],
        hostels: rows
          .filter(
            (row) =>
              row.day_of_week === day
          )
          .map(
            (row) => row.hostel
          ),
      }));

      res.json({
        success: true,
        data: schedule,
      });
    } catch (error) {
      console.error(
        "ADMIN SCHEDULE ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch laundry schedule.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN LAUNDRY MANAGEMENT
========================================================= */

app.get(
  "/api/admin/laundry",
  async (req, res) => {
    try {
      const [records] =
        await db.query(`
          SELECT
            lr.record_id,
            lr.slip_number,
            lr.number_of_items,
            lr.submission_date,

            u.user_id AS student_id,
            u.name,
            u.email,
            u.roll_number,
            u.phone_number,
            u.hostel

          FROM laundry_records lr

          INNER JOIN users u
            ON lr.student_id = u.user_id

          ORDER BY
            lr.submission_date DESC
        `);

      for (
        const record of records
      ) {
        const [items] =
          await db.query(
            `
            SELECT
              li.item_id,
              li.item_type,
              li.quantity,
              ci.image_url
            FROM laundry_items li
            LEFT JOIN cloth_images ci
              ON li.item_id = ci.item_id
            WHERE li.record_id = ?
            ORDER BY li.item_id ASC
            `,
            [record.record_id]
          );

        record.items = items;
      }

      res.json({
        success: true,
        data: records,
      });
    } catch (error) {
      console.error(
        "ADMIN LAUNDRY ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch laundry records.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN STUDENTS
========================================================= */

app.get(
  "/api/admin/students",
  async (req, res) => {
    try {
      const [students] =
        await db.query(`
          SELECT
            user_id,
            name,
            email,
            roll_number,
            phone_number,
            hostel,
            laundry_number
          FROM users
          ORDER BY user_id DESC
        `);

      res.json({
        success: true,
        data: students,
      });
    } catch (error) {
      console.error(
        "ADMIN STUDENTS ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch students.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN HOSTELS
========================================================= */

app.get(
  "/api/admin/hostels",
  async (req, res) => {
    try {
      const [hostels] =
        await db.query(`
          SELECT
            hostel,
            COUNT(*) AS total_students
          FROM users
          WHERE hostel IS NOT NULL
            AND TRIM(hostel) <> ''
          GROUP BY hostel
          ORDER BY hostel ASC
        `);

      res.json({
        success: true,
        data: hostels,
      });
    } catch (error) {
      console.error(
        "ADMIN HOSTELS ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch hostel data.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN COMPLAINTS
========================================================= */

app.get(
  "/api/admin/complaints",
  async (req, res) => {
    try {
      const [complaints] =
        await db.query(`
          SELECT
            c.complaint_id,
            c.record_id,
            c.student_id,
            c.issue_type,
            c.description,

            c.selected_item_id,
            c.selected_item_type,
            c.selected_item_photo,

            c.complaint_image_url,
            c.admin_response,

            c.status,
            c.created_at,
            c.resolved_at,

            u.name,
            u.email,
            u.phone_number,
            u.hostel,

            lr.slip_number,
            lr.submission_date

          FROM complaints c

          INNER JOIN users u
            ON c.student_id = u.user_id

          INNER JOIN laundry_records lr
            ON c.record_id = lr.record_id

          ORDER BY
            c.complaint_id DESC
        `);

      res.json({
        success: true,
        data: complaints,
      });
    } catch (error) {
      console.error(
        "ADMIN COMPLAINTS ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch complaints.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   UPDATE ADMIN COMPLAINT
========================================================= */

app.put(
  "/api/admin/complaints/:complaintId",
  async (req, res) => {
    try {
      const complaintId =
        req.params.complaintId;

      const {
        status,
        admin_response,
      } = req.body;

      const allowedStatuses = [
        "Open",
        "Under Review",
        "Resolved",
      ];

      if (
        !status ||
        !allowedStatuses.includes(
          status
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid complaint status.",
        });
      }

      const [existing] =
        await db.query(
          `
          SELECT complaint_id
          FROM complaints
          WHERE complaint_id = ?
          LIMIT 1
          `,
          [complaintId]
        );

      if (existing.length === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Complaint not found.",
        });
      }

      if (
        status === "Resolved"
      ) {
        await db.query(
          `
          UPDATE complaints
          SET
            status = ?,
            admin_response = ?,
            resolved_at = CURRENT_TIMESTAMP
          WHERE complaint_id = ?
          `,
          [
            status,
            admin_response?.trim() ||
            null,
            complaintId,
          ]
        );
      } else {
        await db.query(
          `
          UPDATE complaints
          SET
            status = ?,
            admin_response = ?,
            resolved_at = NULL
          WHERE complaint_id = ?
          `,
          [
            status,
            admin_response?.trim() ||
            null,
            complaintId,
          ]
        );
      }

      res.json({
        success: true,
        message:
          "Complaint updated successfully.",
      });
    } catch (error) {
      console.error(
        "UPDATE ADMIN COMPLAINT ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to update complaint.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN REPORTS
========================================================= */

app.get(
  "/api/admin/reports",
  async (req, res) => {
    try {
      const [[students]] =
        await db.query(`
          SELECT COUNT(*) AS total_students
          FROM users
        `);

      const [[laundryRecords]] =
        await db.query(`
          SELECT COUNT(*) AS total_laundry_records
          FROM laundry_records
        `);

      const [[clothes]] =
        await db.query(`
          SELECT
            COALESCE(
              SUM(quantity),
              0
            ) AS total_clothes
          FROM laundry_items
        `);

      const [[complaints]] =
        await db.query(`
          SELECT
            COUNT(*) AS total_complaints,
            SUM(status = 'Open')
              AS open_complaints,
            SUM(status = 'Under Review')
              AS under_review,
            SUM(status = 'Resolved')
              AS resolved_complaints
          FROM complaints
        `);

      const [hostelData] =
        await db.query(`
          SELECT
            u.hostel,
            COUNT(
              DISTINCT u.user_id
            ) AS students,
            COUNT(
              DISTINCT lr.record_id
            ) AS laundry_records

          FROM users u

          LEFT JOIN laundry_records lr
            ON u.user_id = lr.student_id

          WHERE u.hostel IS NOT NULL
            AND TRIM(u.hostel) <> ''

          GROUP BY u.hostel
          ORDER BY u.hostel ASC
        `);

      res.json({
        success: true,
        data: {
          total_students:
            Number(
              students.total_students ||
              0
            ),

          total_laundry_records:
            Number(
              laundryRecords
                .total_laundry_records ||
              0
            ),

          total_clothes:
            Number(
              clothes.total_clothes ||
              0
            ),

          total_complaints:
            Number(
              complaints.total_complaints ||
              0
            ),

          open_complaints:
            Number(
              complaints.open_complaints ||
              0
            ),

          under_review:
            Number(
              complaints.under_review ||
              0
            ),

          resolved_complaints:
            Number(
              complaints
                .resolved_complaints ||
              0
            ),

          hostel_data:
            hostelData,
        },
      });
    } catch (error) {
      console.error(
        "ADMIN REPORTS ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to generate reports.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN HISTORY
========================================================= */

app.get(
  "/api/admin/history",
  async (req, res) => {
    try {
      const [records] =
        await db.query(`
          SELECT
            lr.record_id,
            lr.student_id,
            lr.slip_number,
            lr.number_of_items,
            lr.submission_date,

            u.name,
            u.roll_number,
            u.phone_number,
            u.hostel

          FROM laundry_records lr

          INNER JOIN users u
            ON lr.student_id = u.user_id

          ORDER BY
            lr.submission_date DESC
        `);

      res.json({
        success: true,
        data: records,
      });
    } catch (error) {
      console.error(
        "ADMIN HISTORY ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch laundry history.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   ADMIN SEND NOTIFICATION
========================================================= */

app.post(
  "/api/admin/notifications",
  async (req, res) => {
    try {
      const {
        user_ids,
        title,
        message,
        notification_type,
      } = req.body;

      if (
        !user_ids ||
        !Array.isArray(user_ids) ||
        user_ids.length === 0 ||
        !title?.trim() ||
        !message?.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Students, title and message are required.",
        });
      }

      const type =
        notification_type ||
        "Laundry Reminder";

      for (
        const userId of user_ids
      ) {
        await db.query(
          `
          INSERT INTO notifications
          (
            user_id,
            title,
            message,
            notification_type,
            is_read
          )
          VALUES (?, ?, ?, ?, 0)
          `,
          [
            userId,
            title.trim(),
            message.trim(),
            type,
          ]
        );
      }

      res.status(201).json({
        success: true,
        message:
          "Notification sent successfully!",
        count:
          user_ids.length,
      });
    } catch (error) {
      console.error(
        "SEND NOTIFICATION ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to send notification.",
        error: error.message,
      });
    }
  }
);


/* =========================================================
   START SERVER
========================================================= */

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    "Laundry Backend Server Started"
  );

  console.log(
    `Port: ${PORT}`
  );

  console.log(
    `Local: http://localhost:${PORT}`
  );

  console.log(
    `Network: http://0.0.0.0:${PORT}`
  );
});