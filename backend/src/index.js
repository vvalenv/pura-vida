import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import bookingsRoutes from "./routes/bookings.js";
import router from "./routes/casas.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:3000",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Permite peticiones sin origin (como curl, Postman o mismo origen) o en la lista permitida
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith(".trycloudflare.com")) {
        return callback(null, true);
      }
      return callback(new Error("Origen no permitido por CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// 1. Rutas de API primero
app.use("/api/auth", authRoutes);
app.use("/api/casas", router);
app.use("/api/bookings", bookingsRoutes);

app.get("/.well-known/appspecific/com.chrome.devtools.json", (req, res) =>
  res.sendStatus(204)
);

// 2. Servir el build de React (ajusta "dist" a "build" y la ruta relativa según tu carpeta)
const clientDistPath = path.resolve(__dirname, "../../frontend/dist");
app.use(express.static(clientDistPath));

// 3. Fallback SPA para rutas de React Router (siempre después de /api)
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`API en http://localhost:${PORT}`)
)