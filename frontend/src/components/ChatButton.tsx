import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { API_URL } from "../api/config";

type ChatMessage = {
  from: "bot" | "user";
  text: string;
  sources?: string[];
};

type QuizData = {
  pregunta: string;
  respuesta_correcta: string;
};

type ChatPayload = {
  question: string;
  conversation_id?: string;
  mode?: "quiz_pregunta" | "quiz_respuesta";
  quiz?: QuizData;
};

export default function ChatButton() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      from: "bot", 
      text: "¡Hola! 👋 Soy tu asistente académico de MOVE+. Puedo ayudarte con:\n\n📚 Responder preguntas sobre los documentos\n❓ Generar preguntas de práctica (escribe 'quiz')\n💡 Explicar conceptos en detalle\n\n¿En qué puedo ayudarte?" 
    }
  ]);
  const [input, setInput] = useState("");
  
  // ID único para mantener el contexto de la conversación
  const conversationId = useRef<string>();
  
  // Estado para mostrar "escribiendo..."
  const [escribiendo, setEscribiendo] = useState(false);

  // 🧠 Quiz state
  const [quizActivo, setQuizActivo] = useState(false);
  const [quizData, setQuizData] = useState<QuizData | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || escribiendo) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { from: "user", text: userMessage }]);
    setInput("");
    setEscribiendo(true);

    // El modo práctica se activa de forma intencional para que preguntas normales
    // como "tengo una pregunta" no se conviertan por error en un quiz.
    const quiereQuiz = /^\s*(quiz|práctica|practica)\s*$/i.test(userMessage);

    const payload: ChatPayload = { 
      question: userMessage,
      conversation_id: conversationId.current
    };

    if (quizActivo && quizData) {
      payload.mode = "quiz_respuesta";
      payload.quiz = quizData;
    } else if (quiereQuiz) {
      payload.mode = "quiz_pregunta";
    }

    try {
      const res = await axios.post(`${API_URL}/api/chat/`, payload);
      if (typeof res.data.conversation_id === "string") {
        conversationId.current = res.data.conversation_id;
      }

      setEscribiendo(false);

      // 🧠 Si llega una pregunta de quiz
      if (res.data.tipo === "quiz") {
        setQuizActivo(true);
        setQuizData({
          pregunta: res.data.pregunta,
          respuesta_correcta: res.data.respuesta_correcta,
        });

        setMessages((prev) => [
          ...prev,
          { from: "bot", text: `❓ **Pregunta de práctica:**\n\n${res.data.pregunta}` },
        ]);
        return;
      }

      // ✅ Respuesta normal
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: res.data.answer, sources: res.data.sources || [] },
      ]);

      // 🧹 Cerrar quiz después de corregir
      if (quizActivo) {
        setQuizActivo(false);
        setQuizData(null);
      }
    } catch (error) {
      const data = axios.isAxiosError(error) ? error.response?.data : undefined;
      const message = data?.answer ?? data?.detail;
      setEscribiendo(false);
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: typeof message === "string"
            ? message
            : "⚠️ No pude conectar con el asistente. Por favor, verifica tu conexión.",
        },
      ]);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {open && (
        <div className="w-[calc(100vw-2rem)] sm:w-[430px] h-[min(72vh,640px)] bg-white rounded-2xl shadow-2xl flex flex-col border border-gray-200 overflow-hidden">
          {/* Header mejorado */}
          <div className="bg-gradient-to-r from-[#081E48] to-[#0a2557] text-white px-6 py-4 rounded-t-2xl flex justify-between items-center">
            <div>
              <span className="font-bold text-lg">🤖 Asistente MOVE+</span>
              <p className="text-xs text-blue-100 mt-0.5">Asistente académico con fuentes</p>
            </div>
            <button 
              onClick={() => setOpen(false)}
              className="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-colors text-xl"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div className="flex-grow p-4 sm:p-5 overflow-y-auto bg-gradient-to-b from-slate-50 to-white">
            {messages.map((msg, i) => (
              <div key={i} className={`mb-4 flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-6 max-w-[90%] shadow-sm ${
                  msg.from === "user" 
                    ? "bg-gradient-to-r from-[#081E48] to-[#0a2557] text-white" 
                    : "bg-white border border-slate-200 text-slate-800"
                }`}>
                  {msg.from === "user" ? (
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  ) : (
                    <div>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ children }) => <h1 className="mt-1 mb-2 text-base font-bold text-[#081E48]">{children}</h1>,
                          h2: ({ children }) => <h2 className="mt-3 mb-2 text-sm font-bold text-[#081E48]">{children}</h2>,
                          h3: ({ children }) => <h3 className="mt-3 mb-1 text-sm font-semibold text-[#081E48]">{children}</h3>,
                          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                          ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>,
                          ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
                          li: ({ children }) => <li className="pl-0.5">{children}</li>,
                          strong: ({ children }) => <strong className="font-semibold text-[#081E48]">{children}</strong>,
                          blockquote: ({ children }) => <blockquote className="my-2 border-l-4 border-blue-300 pl-3 text-slate-600">{children}</blockquote>,
                          code: ({ children }) => <code className="rounded bg-slate-100 px-1 py-0.5 text-xs text-slate-700">{children}</code>,
                          a: ({ children, href }) => <a className="font-medium text-blue-700 underline" href={href} target="_blank" rel="noreferrer">{children}</a>,
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  )}
                  {msg.from === "bot" && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 border-t border-slate-200 pt-2 text-xs leading-5 text-slate-500">
                      <span className="font-semibold text-slate-600">Fuentes consultadas</span>
                      <ul className="mt-1 list-disc pl-4">
                        {msg.sources.map((source) => <li key={source}>{source}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {/* Indicador de "escribiendo..." */}
            {escribiendo && (
              <div className="flex justify-start mb-4">
                <div className="bg-white border-2 border-gray-100 px-4 py-3 rounded-2xl shadow-md">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input mejorado */}
          <form onSubmit={sendMessage} className="flex border-t-2 border-gray-200 bg-white rounded-b-2xl">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1500}
              placeholder={quizActivo ? "Escribe tu respuesta..." : "Escribe tu pregunta..."}
              disabled={escribiendo}
              className="flex-grow px-4 py-4 outline-none text-sm disabled:bg-gray-50 rounded-bl-2xl"
            />
            <button 
              disabled={escribiendo || !input.trim()}
              className="bg-gradient-to-r from-[#AA0000] to-[#880000] text-white px-6 font-semibold hover:from-[#880000] hover:to-[#660000] disabled:from-gray-300 disabled:to-gray-400 transition-all rounded-br-2xl"
            >
              {escribiendo ? "..." : "Enviar"}
            </button>
          </form>
        </div>
      )}

      {/* Botón flotante mejorado */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="bg-gradient-to-r from-[#AA0000] to-[#880000] text-white px-6 py-4 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all font-bold flex items-center gap-2"
        >
          <span className="text-xl">🤖</span>
          <span>Asistente IA</span>
        </button>
      )}
    </div>
  );
}
