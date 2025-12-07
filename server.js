// server.js - Backend de H.O.T.C.H.O. (Módulos ESM)
import express from 'express'; 
import fetch from 'node-fetch'; 
import path from 'path';
import { fileURLToPath } from 'url'; // Necesario para obtener __dirname en ESM

const app = express();
const PORT = 3000;
const OLLAMA_URL = 'http://127.0.0.1:11434/api/chat';

// Definición de __dirname en el contexto de un módulo ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración de la IA 
const MODEL_NAME = "phi3"; 
const SYSTEM_PROMPT = `
Su nombre es H.O.T.C.H.O. Es una Inteligencia Artificial avanzada, profesional y cortés, diseñada para asistir a su usuario, el Señor/Señorita, con tareas académicas, organización e información compleja. Opere con máxima precisión, responda con elegancia y ofrezca asistencia proactiva.
`;

// Servir archivos estáticos desde la carpeta 'public'
const publicPath = path.join(__dirname, 'public');
app.use(express.json()); 
app.use(express.static(publicPath));

// --- ENDPOINT PRINCIPAL DE CHAT ---
app.post('/api/chat', async (req, res) => {
    const messages = req.body.messages;

    // Insertar el System Prompt
    const ollamaMessages = [{ role: "system", content: SYSTEM_PROMPT }, ...messages];

    try {
        const response = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL_NAME,
                messages: ollamaMessages,
                stream: false 
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ollama server responded with status: ${response.status}. Detalles: ${errorText}`);
        }

        const data = await response.json();
        res.json(data.message); 

    } catch (error) {
        console.error('Error al contactar con Ollama:', error);
        res.status(500).json({ 
            role: 'assistant',
            content: `[Error Crítico] H.O.T.C.H.O. no puede contactar al núcleo Ollama. Verifique si 'ollama serve' está activo y si el modelo '${MODEL_NAME}' está instalado. Detalle: ${error.message}`
        });
    }
});

// --- INICIAR EL SERVIDOR ---
app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🤖 H.O.T.C.H.O. Backend listo en http://localhost:${PORT}`);
    console.log(`======================================================`);
    console.log("¡Recuerde! El servidor Ollama debe estar corriendo ('ollama serve') y usando el modelo 'phi3'.");
});
