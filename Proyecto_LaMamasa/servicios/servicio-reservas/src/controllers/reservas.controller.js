import { Reserva } from "../models/reservas.model.js";

// 🔹 Crear reserva
export const crearReserva = async (req, res) => {
  try {
    const {
      cliente_nombre,
      cliente_email,
      cliente_telefono,
      fecha_reserva,
      hora_reserva,
      numero_personas,
      tipo_reserva,
      platos_reservados,
      notas_especiales
    } = req.body;

    // Verificar disponibilidad
    const reservasExistentes = await Reserva.countDocuments({
      fecha_reserva: new Date(fecha_reserva),
      hora_reserva,
      estado: { $in: ["pendiente", "confirmada"] }
    });

    // Máximo 5 reservas por horario (ajustable)
    if (reservasExistentes >= 5) {
      return res.status(400).json({ 
        error: "Lo sentimos, no hay disponibilidad para este horario" 
      });
    }

    const nuevaReserva = new Reserva({
      cliente_nombre,
      cliente_email,
      cliente_telefono,
      fecha_reserva: new Date(fecha_reserva),
      hora_reserva,
      numero_personas,
      tipo_reserva,
      platos_reservados: platos_reservados || [],
      notas_especiales
    });

    await nuevaReserva.save();

    // Enviar notificación (integrar con servicio de notificaciones)
    try {
      await fetch("http://localhost:4003/api/notificaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pedido_id: `RES-${nuevaReserva._id}`,
          cliente_email,
          cliente_nombre,
          tipo: "confirmacion",
          mensaje: `
            <h2>¡Reserva Confirmada!</h2>
            <p>Hola <strong>${cliente_nombre}</strong>,</p>
            <p>Tu reserva para <strong>${numero_personas} personas</strong> ha sido confirmada.</p>
            <p><strong>Fecha:</strong> ${new Date(fecha_reserva).toLocaleDateString()}</p>
            <p><strong>Hora:</strong> ${hora_reserva}</p>
            <p><strong>Tipo:</strong> ${tipo_reserva}</p>
            <p>Te esperamos en La Mamasa. ¡Gracias por tu reserva!</p>
          `
        })
      });
    } catch (notifError) {
      console.log("Notificación no enviada:", notifError.message);
    }

    res.status(201).json(nuevaReserva);
  } catch (err) {
    console.error("Error crearReserva:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// 🔹 Obtener todas las reservas
export const obtenerReservas = async (req, res) => {
  try {
    const { fecha, estado } = req.query;
    const filtro = {};
    
    if (fecha) filtro.fecha_reserva = new Date(fecha);
    if (estado) filtro.estado = estado;

    const reservas = await Reserva.find(filtro).sort({ fecha_reserva: 1, hora_reserva: 1 });
    res.json(reservas);
  } catch (err) {
    console.error("Error obtenerReservas:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// 🔹 Obtener reserva por ID
export const obtenerReservaPorId = async (req, res) => {
  try {
    const reserva = await Reserva.findById(req.params.id);
    if (!reserva) {
      return res.status(404).json({ error: "Reserva no encontrada" });
    }
    res.json(reserva);
  } catch (err) {
    console.error("Error obtenerReservaPorId:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// 🔹 Actualizar reserva
export const actualizarReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.fecha_reserva) {
      updates.fecha_reserva = new Date(updates.fecha_reserva);
    }

    const reservaActualizada = await Reserva.findByIdAndUpdate(
      id, 
      updates, 
      { new: true, runValidators: true }
    );

    if (!reservaActualizada) {
      return res.status(404).json({ error: "Reserva no encontrada" });
    }

    res.json(reservaActualizada);
  } catch (err) {
    console.error("Error actualizarReserva:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// 🔹 Cancelar reserva
export const cancelarReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const reserva = await Reserva.findByIdAndUpdate(
      id,
      { estado: "cancelada" },
      { new: true }
    );

    if (!reserva) {
      return res.status(404).json({ error: "Reserva no encontrada" });
    }

    res.json({ mensaje: "Reserva cancelada correctamente", reserva });
  } catch (err) {
    console.error("Error cancelarReserva:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// 🔹 Obtener horarios disponibles
export const obtenerHorariosDisponibles = async (req, res) => {
  try {
    const { fecha } = req.query;
    
    if (!fecha) {
      return res.status(400).json({ error: "Fecha requerida" });
    }

    const fechaConsulta = new Date(fecha);
    const reservasDelDia = await Reserva.find({
      fecha_reserva: fechaConsulta,
      estado: { $in: ["pendiente", "confirmada"] }
    });

    // Horarios disponibles
    const horarios = [
      "08:00", "09:00", "10:00", "11:00", "12:00", 
      "13:00", "14:00", "15:00", "16:00", "17:00", 
      "18:00", "19:00", "20:00", "21:00"
    ];

    const horariosOcupados = reservasDelDia.map(r => r.hora_reserva);
    const horariosDisponibles = horarios.filter(h => !horariosOcupados.includes(h));

    res.json({
      fecha: fechaConsulta.toISOString().split('T')[0],
      horarios_disponibles: horariosDisponibles,
      total_disponibles: horariosDisponibles.length
    });
  } catch (err) {
    console.error("Error obtenerHorariosDisponibles:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};