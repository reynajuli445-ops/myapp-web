import { User } from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// ====================== REGISTRO DE USUARIO ======================
export const register = async (req, res) => {
  try {
    const { nombre, correo, password, rol } = req.body;

    // Validar que el usuario no exista
    const existingUser = await User.findOne({ where: { correo } });
    if (existingUser) return res.status(400).json({ message: "El usuario ya existe" });

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const newUser = await User.create({
      nombre,
      correo,
      password: hashedPassword,
      rol: rol || "usuario",
    });

    res.status(201).json({ message: "Usuario registrado correctamente", user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al registrar el usuario" });
  }
};

// ====================== LOGIN DE USUARIO ======================
export const loginUser = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const user = await User.findOne({ where: { correo, rol: "usuario" } });
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: "Contraseña incorrecta" });

    const token = jwt.sign({ id: user.id, rol: user.rol }, process.env.JWT_SECRET, { expiresIn: "2h" });

    res.json({ message: "Inicio de sesión exitoso", token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error en el inicio de sesión" });
  }
};

// ====================== LOGIN DE ADMIN ======================
export const loginAdmin = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const admin = await User.findOne({ where: { correo, rol: "admin" } });
    if (!admin) return res.status(404).json({ message: "Administrador no encontrado" });

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) return res.status(401).json({ message: "Contraseña incorrecta" });

    const token = jwt.sign({ id: admin.id, rol: admin.rol }, process.env.JWT_SECRET, { expiresIn: "2h" });

    res.json({ message: "Inicio de sesión de administrador exitoso", token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error en el inicio de sesión del administrador" });
  }
};
