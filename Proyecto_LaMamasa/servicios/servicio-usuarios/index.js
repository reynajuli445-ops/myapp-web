import express from "express";
import dotenv from "dotenv";
import { sequelize } from "./db/index.js";
import authRoutes from "./routes/auth.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("🚀 Microservicio de Usuarios funcionando correctamente");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  try {
    await sequelize.sync();
    console.log("✅ Base de datos sincronizada con éxito");
    console.log(`🌐 Servidor corriendo en http://localhost:${PORT}`);
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
  }
});
