// script.js - Lógica del chat en el navegador
const chatContainer = document.getElementById('chat-container');
const inputForm = document.getElementById('input-form');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Historial de mensajes (sin el prompt del sistema)
let messageHistory = [
    // El mensaje de bienvenida ya está en el HTML
    { role: 'assistant', content: '¡Sistema en línea! H.O.T.C.H.O. activado. ¿En qué puedo asistirle hoy con sus requerimientos académicos, Señor/Señorita?' }
];

function appendMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${role}-message`);
    
    const labelSpan = document.createElement('span');
    labelSpan.classList.add('user-label');
    labelSpan.textContent = role === 'user' ? 'Señor/Señorita' : 'H.O.T.C.H.O.';
    
    const contentP = document.createElement('p');
    contentP.textContent = content;

    messageDiv.appendChild(labelSpan);
    messageDiv.appendChild(contentP);
    chatContainer.appendChild(messageDiv);

    // Desplazar hacia abajo
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return messageDiv; // Devuelve el elemento para poder manipularlo (ej: placeholder)
}


inputForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = userInput.value.trim();
    if (!prompt) return;

    // 1. Mostrar mensaje del usuario
    appendMessage('user', prompt);
    messageHistory.push({ role: 'user', content: prompt });
    userInput.value = ''; 
    
    // Deshabilitar entrada y mostrar placeholder de espera
    userInput.disabled = true;
    sendBtn.disabled = true;
    sendBtn.textContent = 'Procesando...';

    const placeholder = appendMessage('assistant', "H.O.T.C.H.O. está consultando el núcleo...");

    try {
        // 2. Enviar historial completo al servidor Node.js
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: messageHistory }),
        });

        if (!response.ok) {
            // Si el backend falla, obtenemos el error del servidor
            const errorData = await response.json();
            throw new Error(errorData.content || `Fallo del servidor: HTTP ${response.status}`);
        }

        const data = await response.json(); 
        const assistantResponse = data.content;

        // 3. Actualizar historial y reemplazar placeholder con la respuesta real
        messageHistory.push({ role: 'assistant', content: assistantResponse });
        placeholder.querySelector('p').textContent = assistantResponse;

    } catch (error) {
        console.error("Fallo la comunicación con el Backend:", error);
        // Mostrar el mensaje de error en la burbuja del asistente
        placeholder.querySelector('p').textContent = `[Error de Conexión] ${error.message}`;
    } finally {
        // 4. Restaurar entrada
        userInput.disabled = false;
        sendBtn.disabled = false;
        sendBtn.textContent = 'Enviar';
        userInput.focus();
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
});
