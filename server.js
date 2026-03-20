// 😎 Import required packages
import express from "express"; // Express framework for server 🚀
import mongoose from "mongoose"; // MongoDB ODM, DB se connect karne ke liye 🗄️
import multer from "multer"; // File upload handle karne ke liye 📁
import path from "path"; // File path handle karne ke liye 🛣️
import dotenv from "dotenv"; // .env file se secrets load karne ke liye 🔒
import { v2 as cloudinary } from "cloudinary"; // Cloudinary for cloud image upload ☁️
import { fileURLToPath } from "url";
import { dirname } from "path";

// 🔑 Load .env file
dotenv.config(); // .env me store credentials load ho gaye

// 📌 Node.js ke liye __dirname setup (ES module me)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 🖥️ Express app initialize
const app = express();

// ===================== EJS Setup =====================
// 📝 EJS template engine use kar rahe hain UI ke liye
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views")); // views folder set kiya
app.use(express.static(path.join(__dirname, "public"))); // public folder static files ke liye

// ===================== Cloudinary Config =====================
// ☁️ Cloudinary credentials .env se leke configure kar diya
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ===================== MongoDB Connection =====================
// 🗄️ MongoDB Atlas ya local DB se connect karna
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected..!"))
  .catch((err) => console.log("❌ MongoDB connection error:", err));

// ===================== Multer Setup =====================
// 📁 Multer disk storage configure karna for file uploads
const storage = multer.diskStorage({
  filename: (req, file, cb) => {
    // 🔹 Unique file name create karna
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});

// 🖼️ Multer middleware
const upload = multer({ storage });

// ===================== MongoDB Schema =====================
// 📝 File schema define kiya MongoDB me
const imageSchema = new mongoose.Schema({
  filename: String, // File ka original name
  public_id: String, // Cloudinary public_id
  imgUrl: String, // Uploaded image ka secure URL
});

const File = mongoose.model("CloudFile", imageSchema);

// ===================== Routes =====================

// 🏠 Home route -> index.ejs render karega
app.get("/", (req, res) => {
  res.render("index", { url: null }); // initially url null hoga
});

// 📤 Upload route -> file Cloudinary me upload & DB me save
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file.path; // 🛣️ local path se file le li

    // ☁️ Cloudinary me upload
    const cloudinaryRes = await cloudinary.uploader.upload(file, {
      folder: "NodeJS_Mastery_Course", // folder Cloudinary me
    });

    // 🗄️ MongoDB me save kar diya
    await File.create({
      filename: req.file.originalname, // original file name
      public_id: cloudinaryRes.public_id, // Cloudinary id
      imgUrl: cloudinaryRes.secure_url, // Cloud URL
    });

    // ✅ Upload successful -> index.ejs me URL bhej do
    res.render("index", { url: cloudinaryRes.secure_url });
  } catch (error) {
    console.error("❌ Error uploading file:", error);
    res.status(500).send("Something went wrong! 😢");
  }
});

// ===================== Start Server =====================
const PORT = process.env.PORT || 1000;
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
