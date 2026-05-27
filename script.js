const chat = document.getElementById("chat");
const userInput = document.getElementById("userInput");
const modelInput = document.getElementById("model");

let history = [];

const OLLAMA_URL = "http://localhost:11434/api/chat";

function addMessage(content, role) {
    const div = document.createElement("div");
    div.classList.add("message");

    if (role === "user") {
        div.classList.add("user");
    } else {
        div.classList.add("bot");
    }

    div.textContent = content;
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
}

function addLoading() {
    const div = document.createElement("div");
    div.classList.add("message", "loading");
    div.id = "loading";
    div.textContent = "Pensando...";
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
}

function removeLoading() {
    const loading = document.getElementById("loading");
    if (loading) {
        loading.remove();
    }
}

async function sendMessage() {
    const message = userInput.value.trim();
    const model = modelInput.value.trim();

    if (!message) {
        return;
    }

    if (!model) {
        addMessage("Informe o nome do modelo. Exemplo: llama3.2:1b", "assistant");
        return;
    }

    addMessage(message, "user");

    history.push({
        role: "user",
        content: message
    });

    userInput.value = "";
    userInput.disabled = true;
    addLoading();

    try {
        const payload = {
            model: model,
            stream: false,
            messages: [
                {
                    role: "system",
                    content: "Você é um assistente educacional. Responda em português do Brasil, de forma simples, curta e didática."
                },
                ...history
            ],
            options: {
                temperature: 0.4
            }
        };

        const response = await fetch(OLLAMA_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        removeLoading();

        if (!response.ok) {
            addMessage(
                "Erro ao conectar com o Ollama. Verifique se o Ollama está aberto e se o modelo foi baixado.",
                "assistant"
            );
            return;
        }

        const data = await response.json();

        if (!data.message || !data.message.content) {
            addMessage("O Ollama respondeu, mas a resposta veio em formato inesperado.", "assistant");
            return;
        }

        const answer = data.message.content;

        addMessage(answer, "assistant");

        history.push({
            role: "assistant",
            content: answer
        });

    } catch (error) {
        removeLoading();

        addMessage(
            "Não consegui acessar o Ollama local. Verifique se ele está rodando em http://localhost:11434 e se o CORS foi configurado.",
            "assistant"
        );

        console.error(error);

    } finally {
        userInput.disabled = false;
        userInput.focus();
    }
}

userInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});