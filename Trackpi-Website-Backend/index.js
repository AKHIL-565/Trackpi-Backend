const dotenv = require("dotenv");
const compression = require("compression");
const expressStaticGzip = require("express-static-gzip");
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const rendertron = require("rendertron-middleware");
const https = require("https");
const imageWebpRoute = require("./routes/imageWebpRoute");
const connectDB = require("./config/connection");
const adminRoute = require("./routes/adminRouter");
const projectRouter = require("./routes/projectRouter");
const companyRoutes = require("./routes/companyRoutes");
const employeeRouter = require("./routes/employeeRouter");
const logRouter = require("./routes/logRoutes");
const newsRouter = require("./routes/newsRouter");
const footerRouter = require("./routes/footerVideoRouter");
const partnerRouter = require("./routes/partnershipRouter");
const formRouter = require("./routes/formRouter");
const csvFileRouter = require("./routes/csvFileRouter");
const jobfairCsvRouter = require("./routes/jobfairCsvRoutes");
const headingsForPartnerNews = require("./routes/headingForNewsPartnershipRouter");

const jobFairPersonalRouter = require('./routes/jobFairPersonalRoutes')
const selectionRoutes = require('./routes/selectionRoutes')
const userDetailsRoutes = require("./routes/userDetailsRoutes");


const app = express();

dotenv.config({ path: "./.env" });
const allowedOrigins = process.env.ALLOWED_ORIGINS.split(",");

app.use((req, res, next) => {
  if (
    process.env.NODE_ENV === "production" &&
    req.headers["x-forwarded-proto"] !== "https"
  ) {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
  next();
});


// Enable Gzip & Brotli compression
app.use(compression()); 

// Middleware
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));
app.use(express.static(path.join(__dirname, "dist"), { maxAge: "1y", immutable: true }));
app.use(rendertron.makeMiddleware({ proxyUrl: "https://render-tron.appspot.com/render" }));

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: "*",
  })
);

// Ensure the uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Connect to database
connectDB();

// Routes
app.use("/admin", adminRoute);
app.use("/api/projects", projectRouter);
app.use("/api/jobfair/companies", companyRoutes);
app.use("/api/jobfair/users", jobFairPersonalRouter);
app.use("/api/jobfair/selections", selectionRoutes);
app.use("/api/employee", employeeRouter);
app.use("/api/news", newsRouter);
app.use("/api/footer", footerRouter);
app.use("/api/partner", partnerRouter);
app.use("/contactForm", formRouter);
app.use("/export", csvFileRouter);
app.use("/api/jobfair", jobfairCsvRouter);
app.use("/api/headingfornewspatnership", headingsForPartnerNews);
app.use("/api/selection", selectionRoutes);
app.use("/api/user-details", userDetailsRoutes);

app.use(logRouter);
app.use(imageWebpRoute);

// Serve static files from the 'uploads' folder  
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Serve frontend (React app)
app.use(expressStaticGzip(path.join(__dirname, "dist"), { enableBrotli: true }));

// React Router fallback for deep links
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});


// ✅ Load SSL certificates for HTTPS (only for local development)
const useHttps = process.env.USE_HTTPS === "true";
if (useHttps) {
  let sslOptions;
  try {
    sslOptions = {
      key: fs.readFileSync("./ssl/server.key"),
      cert: fs.readFileSync("./ssl/server.cert"),
    };
  } catch (error) {
    console.error("❌ SSL Certificates not found. Running without HTTPS.");
  }
  

  https.createServer(sslOptions, app).listen(process.env.PORT, () => {
    console.log(`✅ HTTPS Server running at https://localhost:${process.env.PORT}`);
  });
} else {
  app.listen(process.env.PORT, () => {
    console.log(`✅ HTTP Server running at http://localhost:${process.env.PORT}`);
  });
}
