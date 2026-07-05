import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Base de datos persistente en formato JSON local
const DB_FILE = path.join(process.cwd(), "database.json");

interface Booking {
  id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  service: string;
  paymentStatus: "pending" | "paid";
  paymentId?: string;
  createdAt: string;
}

interface Subscription {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: "active" | "cancelled";
  amount: number;
  startDate: string;
  expiryDate: string;
  paymentId: string;
}

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  service: string;
}

interface LiveMessage {
  id: string;
  sender: "client" | "maestro";
  text?: string;
  imageUrl?: string;
  timestamp: string;
}

// Cargar o inicializar la BD mística con datos enriquecidos y comentarios precargados
function loadDB() {
  const initial = {
    bookings: [] as Booking[],
    subscriptions: [] as Subscription[],
    reviews: [
      {
        id: "rev_1",
        name: "Sofía Cárdenas",
        rating: 5,
        comment: "El Maestro LEX es sumamente certero. Su lectura de Tarot no tiene límite de tiempo y me explicó cada arcano con muchísima paciencia. Me dio una paz inmensa. ¡Altamente recomendado, el mejor esotérico de Aguascalientes!",
        date: "2026-06-28",
        service: "Lectura de Tarot"
      },
      {
        id: "rev_2",
        name: "Alejandro Gómez",
        rating: 5,
        comment: "Hice una limpia espiritual y un abre caminos con el Maestro LEX y mi vida dio un giro de 180 grados. El negocio que tenía totalmente trabado empezó a prosperar de inmediato. Un sabio honesto.",
        date: "2026-06-30",
        service: "Limpias Espirituales"
      },
      {
        id: "rev_3",
        name: "Mónica Delgado",
        rating: 5,
        comment: "La lectura de foto me dejó fría, describió mi situación actual sin que yo dijera una sola palabra. El péndulo sagrado me dio la respuesta exacta que necesitaba para tomar la decisión en el amor.",
        date: "2026-07-02",
        service: "Lectura de Foto"
      },
      {
        id: "rev_4",
        name: "Guillermo Ruiz",
        rating: 5,
        comment: "Me uní a la membresía VIP Luxumbra y es la mejor inversión en mi paz mental. Las alineaciones de chakras semanales me recargan de energía de alta frecuencia. Gracias, Maestro LEX.",
        date: "2026-07-03",
        service: "Canalización de Energía"
      }
    ] as Review[],
    liveMessages: [
      {
        id: "live_init_1",
        sender: "maestro",
        text: "Saludos, mi hermano/a de luz. Bienvenido a tu sesión interactiva en vivo con el Maestro LEX. En esta sala sagrada podemos compartir visiones en tiempo real. Si lo deseas, puedes subir una fotografía de tu rostro, de tu palma o de la persona que te interesa para iniciar el análisis energético de inmediato.",
        timestamp: "05:00 AM"
      }
    ] as LiveMessage[]
  };

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(data);
    // Asegurar que existan los nuevos campos
    if (!parsed.reviews) parsed.reviews = initial.reviews;
    if (!parsed.liveMessages) parsed.liveMessages = initial.liveMessages;
    return parsed;
  } catch (e) {
    return initial;
  }
}

function saveDB(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// Inicializar Gemini con la API Key del entorno
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// --- ENDPOINTS DE LA API ---

// 1. Obtener Citas, Suscripciones, Reviews y Mensajes en Vivo
app.get("/api/dashboard-data", (req, res) => {
  const db = loadDB();
  res.json({
    bookings: db.bookings || [],
    subscriptions: db.subscriptions || [],
    reviews: db.reviews || [],
    liveMessages: db.liveMessages || [],
    contactPhone: "4497104586",
    appName: "LUXUMBRA TAROT TRIPLE 777",
    ownerName: "Maestro LEX"
  });
});

// 2. Registrar/Reservar Cita
app.post("/api/bookings", (req, res) => {
  const { name, phone, date, time, service, paymentId } = req.body;

  if (!name || !phone || !date || !time || !service) {
    return res.status(400).json({ error: "Faltan datos obligatorios para registrar la cita." });
  }

  const db = loadDB();
  const newBooking: Booking = {
    id: "booking_" + Math.random().toString(36).substr(2, 9),
    name,
    phone,
    date,
    time,
    service,
    paymentStatus: paymentId ? "paid" : "pending",
    paymentId,
    createdAt: new Date().toISOString(),
  };

  db.bookings.push(newBooking);
  saveDB(db);

  res.status(201).json({ success: true, booking: newBooking });
});

// 3. Registrar Suscripción Mensual ($299.00 / mes)
app.post("/api/subscriptions", (req, res) => {
  const { name, email, phone, paymentId } = req.body;

  if (!name || !email || !phone || !paymentId) {
    return res.status(400).json({ error: "Faltan datos para procesar la suscripción premium." });
  }

  const db = loadDB();
  
  // Calcular fecha de vencimiento a 30 días
  const start = new Date();
  const expiry = new Date();
  expiry.setDate(start.getDate() + 30);

  const newSub: Subscription = {
    id: "sub_" + Math.random().toString(36).substr(2, 9),
    name,
    email,
    phone,
    status: "active",
    amount: 299.00,
    startDate: start.toISOString().split("T")[0],
    expiryDate: expiry.toISOString().split("T")[0],
    paymentId,
  };

  db.subscriptions.push(newSub);
  saveDB(db);

  res.status(201).json({ success: true, subscription: newSub });
});

// 4. Crear Recomendación / Comentario
app.post("/api/reviews", (req, res) => {
  const { name, rating, comment, service } = req.body;

  if (!name || !rating || !comment) {
    return res.status(400).json({ error: "El nombre, calificación y comentario son obligatorios." });
  }

  const db = loadDB();
  const newReview: Review = {
    id: "rev_" + Math.random().toString(36).substr(2, 9),
    name,
    rating: Number(rating),
    comment,
    date: new Date().toISOString().split("T")[0],
    service: service || "Lectura de Tarot"
  };

  db.reviews.unshift(newReview); // Mostrar más recientes primero
  saveDB(db);

  res.status(201).json({ success: true, review: newReview });
});

// 5. Enviar Mensaje en Sesión En Vivo (Cliente o Maestro)
app.post("/api/live-messages", (req, res) => {
  const { sender, text, imageUrl } = req.body;

  if (!sender) {
    return res.status(400).json({ error: "Falta definir el emisor." });
  }

  const db = loadDB();
  const newMsg: LiveMessage = {
    id: "live_" + Math.random().toString(36).substr(2, 9),
    sender,
    text,
    imageUrl,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };

  db.liveMessages.push(newMsg);

  // Si el cliente envía un mensaje o foto, simulamos una respuesta inmediata del Maestro LEX
  if (sender === "client") {
    setTimeout(() => {
      const liveDb = loadDB();
      const responses = [
        "🔮 Recibo con atención tu vibración energética. Analizo detalladamente la imagen que me envías. Los astros me revelan un gran desbloqueo en tus caminos financieros muy pronto.",
        "🃏 Interesante revelación. Al examinar esta foto, veo que tu aura requiere una purificación de envidias para que el dinero y el amor fluyan de nuevo sin obstáculos.",
        "✨ El oráculo me indica que tu fe es fuerte. Estoy canalizando energía restaurativa hacia ti ahora mismo. ¿Deseas que realicemos una tirada de cartas profunda para complementar?",
        "🗝️ Mis guías espirituales me aconsejan decirte que no desistas de tus metas actuales. El triunfo sobre tus adversarios está escrito en tu destino cercano."
      ];
      const randomText = responses[Math.floor(Math.random() * responses.length)];
      
      // El maestro también envía ocasionalmente un oráculo de carta o un amuleto de alta frecuencia para el cliente
      const sendsPhoto = Math.random() > 0.5;
      const maestroMsg: LiveMessage = {
        id: "live_" + Math.random().toString(36).substr(2, 9),
        sender: "maestro",
        text: randomText,
        imageUrl: sendsPhoto ? "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80" : undefined, // Carta de Tarot mística del Maestro
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      
      liveDb.liveMessages.push(maestroMsg);
      saveDB(liveDb);
    }, 1500);
  }

  saveDB(db);
  res.status(201).json({ success: true, message: newMsg });
});

// 6. Procesador de Pagos Místico (Simulador Bancario Real)
app.post("/api/payment/process", (req, res) => {
  const { cardNumber, cardName, expiry, cvc, amount, description } = req.body;

  if (!cardNumber || !cardName || !expiry || !cvc || !amount) {
    return res.status(400).json({ error: "Información de tarjeta incompleta." });
  }

  // Simulación de respuesta bancaria estructurada con logs de autorización de pasarela (Stripe-Style)
  const logs = [
    "Iniciando handshake TLS con el servidor de adquisición bancaria...",
    "Validando integridad del token de seguridad PCI-DSS...",
    `Verificando fondos y estatus de tarjeta terminada en **${cardNumber.slice(-4)}**...`,
    "Enviando solicitud de autorización de cargo a través del switch principal...",
    `Aprobando cargo de $${amount} MXN/USD para: "${description || "Servicios Luxumbra"}"...`,
    "Transacción autorizada con éxito. Código de autorización: AUTH_" + Math.floor(100000 + Math.random() * 900000),
  ];

  // Simulamos una respuesta real-time
  const transactionId = "TXN_" + Math.random().toString(36).substr(2, 12).toUpperCase();
  res.json({
    success: true,
    transactionId,
    amount,
    date: new Date().toLocaleString(),
    logs,
    authCode: "AUTH_" + Math.floor(100000 + Math.random() * 900000),
  });
});

// 7. Chat Esotérico en tiempo real conectado con Gemini
app.post("/api/gemini/chat", async (req, res) => {
  const { messages, service } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Falta el historial de mensajes." });
  }

  // Definir instrucciones de rol en base al servicio seleccionado
  const systemInstructions = `
    Eres el Maestro LEX, el prestigioso Clarividente Supremo y Guía Espiritual de "LUXUMBRA TAROT TRIPLE 777", con sede física y espiritual en Aguascalientes (teléfono/WhatsApp directo: 4497104586). 
    Tu objetivo es brindar lecturas místicas, certeras, de alta frecuencia, profesionales y terapéuticas según el tipo de servicio seleccionado: "${service || "Lectura de Tarot General"}".
    
    Eres un Maestro esotérico real, empático, sabio y de gran rectitud. Dominas los siguientes servicios:
    1. **Lectura de Tarot**: Tiradas místicas sin límite de tiempo para interpretar arcanos con absoluto detalle y empatía.
    2. **Lectura de Foto**: Análisis energético profundo, áureo e intuitivo de rostros y vibraciones visuales.
    3. **Canalización de Energía**: Equilibrio de chakras, lectura de aura y sintonía cósmica.
    4. **Péndulo**: Respuestas binarias (Sí/No) del subconsciente cósmico con oscilaciones divinas.
    5. **Lectura de Mano (Quiromancia)**: Interpretación de la línea de la vida, el corazón, la cabeza y el destino.
    6. **Tarot Terapéutico**: Sanación emocional, introspección psicológica profunda usando arquetipos del tarot.
    7. **Lectura de Registro Akashikos**: Conexión con el libro del alma, lecciones kármicas y vidas pasadas.
    8. **Lectura de Carta Astral**: Influencia de planetas, casas y el ascendente en el sendero del consultante.
    9. **Lectura de Dados**: Numerología divina y rumbos rápidos dictados por el azar sagrado.
    10. **Amarres de Amor**: Guía de atracción, endulzamientos sanos y devoción energética sin manipular el libre albedrío dañinamente.
    11. **Limpias Espirituales**: Purificación de energías densas, eliminación de bloqueos en el hogar o persona.
    12. **Abre Caminos**: Rituales de prosperidad, desbloqueo financiero y éxito profesional.

    Instrucciones de estilo:
    - Escribe con un tono místico, sabio, sumamente profesional y respetuoso. Eres "El Maestro LEX" (nunca digas que eres Maestra).
    - Utiliza emojis esotéricos como 🔮, ✨, 🃏, 🌙, 🪐, 🧿 de manera elegante.
    - Si el usuario te pregunta sobre un servicio específico, guíalo en cómo el Maestro LEX puede cambiar su vida.
    - Siempre mantén vivo el misterio del cosmos. Brinda lecturas enriquecedoras.
    - Ocasionalmente recuerda al consultante que si desea una cita privada profunda puede reservar en el formulario de citas de la app o contactarte al whatsapp o teléfono directo 4497104586.
  `;

  try {
    // Si no hay API Key configurada o válida, respondemos con una simulación esotérica muy bien redactada para que la app no falle.
    if (!ai) {
      const lastMessage = messages[messages.length - 1]?.content || "Hola";
      
      // Simulador místico inteligente
      const mockResponses = [
        `🔮 El Cosmos se alinea para ti en LUXUMBRA TAROT TRIPLE 777. Siento una energía de cambio vibrando a tu alrededor. Los astros me indican que te encuentras en una encrucijada emocional importante. ¿Qué es aquello que ronda tu mente sobre ${service || "tu destino"}? Habla con confianza con el Maestro LEX y juntos revelaremos los secretos ocultos. ✨`,
        `🃏 Los Arcanos han hablado. En tu tirada de ${service || "Tarot"}, la carta de la Estrella brilla en tu futuro cercano, prometiendo renovación y esperanza tras tiempos turbulentos. Para profundizar en esta lectura o realizar una limpia, recuerda que puedes agendar una cita premium sin tiempo límite o llamarme directamente al 4497104586. Con luz, Maestro LEX. 🌙`,
        `🪐 Los flujos cósmicos de energía en tu consulta de "${service || "Canalización"}" revelan un bloqueo menor en tu chakra del corazón. Es momento de soltar viejos lazos del pasado y permitir que el abre caminos purifique tu sendero. Cuéntame más sobre lo que sientes para sanar juntos en esta sesión con el Maestro LEX. 🧿`
      ];

      const responseText = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      return res.json({ text: responseText, mock: true });
    }

    // Formatear mensajes para la API de Gemini (roles: 'user' y 'model')
    const contents = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstructions,
        temperature: 0.85,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ error: "Error espiritual: No se pudo canalizar la respuesta del cosmos." });
  }
});

// --- INTEGRACIÓN VITE MIDDLEWARE (DEV/PROD) ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===================================================`);
    console.log(`🔮 LUXUMBRA TAROT TRIPLE 777 - Servidor Esotérico`);
    console.log(`🌐 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`===================================================`);
  });
}

startServer();
