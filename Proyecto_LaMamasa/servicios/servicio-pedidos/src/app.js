import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import pedidosRoutes from './routes/pedidos.routes.js';

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

// Servir archivos estáticos desde public/cliente
app.use(express.static(path.join(__dirname, "../public/cliente")));

// /admin/* -> archivos de la UI admin
app.use("/admin", express.static(path.join(__dirname, "../public/admin")));

// Rutas API
app.use("/api/pedidos", pedidosRoutes);

// Cliente (frontend)
app.get("/", (req, res) => {
  res.sendFile(path.resolve(__dirname, "../public/cliente/pedido.html"));
});

// Administrador
app.get("/admin", (req, res) => {
  res.sendFile(path.resolve(__dirname, "../public/admin/admin.html"));
});

app.listen(process.env.PORT || 4001, () =>
  console.log(`✅ Servidor Pedidos corriendo en puerto ${process.env.PORT || 4001}`)
);

