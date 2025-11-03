import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// Conexión a la base de datos usando DATABASE_URL
export const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: { require: true, rejectUnauthorized: false },
  },
});

try {
  await sequelize.authenticate();
  console.log("✅ Conectado a la base de datos Neon correctamente");
} catch (error) {
  console.error("❌ Error al conectar con la base de datos Neon:", error);
}
