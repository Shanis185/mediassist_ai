import { useState, useRef, useEffect } from "react";
import { Mic, Send, Upload } from "lucide-react";
import {
  generateDoctorResponseVideo,
  displayDoctorVideo,
} from "@/utils/didIntegration";

const BACKEND_API = "https://shanis185-backend.hf.space";

interface ChatMessage {
  id: string;
  sender: "user" | "doctor";
  text: string;
  timestamp: Date;
}

export default function Index() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "doctor",
      text: "Hello! I'm Dr. AI, your virtual medical assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom whenever messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // =======================
  // Backend + AI Integration
  // =======================
  const sendToBackend = async (message: string): Promise<string> => {
    try {
      const response = await fetch(`${BACKEND_API}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ message }),
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      const doctorResponse =
        data.response ||
        "I'm here to assist with your medical questions. How can I help you further?";

      // 🎥 D-ID Integration: Generate talking video for doctor's reply
      try {
        const apiKey = import.meta.env.VITE_DID_API_KEY;
        const imageUrl =
          "https://cdn.builder.io/api/v1/image/assets%2F8ca3ebb1e3324f17ace3ce4721801c24%2Fbd0926659e3a45509e6c990570c4ff1e?format=webp&width=800";

        if (apiKey) {
          const videoUrl = await generateDoctorResponseVideo(
            doctorResponse,
            apiKey,
            imageUrl
          );
          if (videoUrl) displayDoctorVideo(videoUrl);
          else console.warn("D-ID did not return a video URL. Using static image.");
        } else {
          console.warn("No D-ID API key found in environment variables.");
        }
      } catch (error) {
        console.error("D-ID lip-sync failed:", error);
      }

      return doctorResponse;
    } catch (error) {
      console.error("Error communicating with backend:", error);
      return "Sorry, I could not process your request. Please try again.";
    }
  };

  // =======================
  // File Upload + Utility
  // =======================
  const handleUploadPrescription = async (file: File) => {
    addMessage(`Prescription uploaded: ${file.name}`, "user");
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${BACKEND_API}/api/prescription`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw new Error("Failed to analyze prescription");
      }
      const data = await response.json();
      const { ocr_text, drugs, doses, frequencies } = data;
      addMessage(
            [
              `Extracted Drugs: ${drugs.join(", ")}`,
              `Doses: ${doses.join(", ")}`,
              `Frequencies: ${frequencies.join(", ")}`,
              `OCR Text: ${ocr_text}`
            ].join("\n"),
            "doctor"
          );

    } catch (error) {
      addMessage("Error processing prescription. Please try again.", "doctor");
    }
    setIsLoading(false);
  };

  const addMessage = (text: string, sender: "user" | "doctor") => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender,
      text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    const userMessage = inputValue;
    setInputValue("");
    addMessage(userMessage, "user");

    setIsLoading(true);
    try {
      const doctorResponse = await sendToBackend(userMessage);
      addMessage(doctorResponse, "doctor");
    } catch (error) {
      console.error("Error sending message:", error);
      addMessage(
        "I encountered an error processing your request. Please try again.",
        "doctor"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUploadPrescription(file);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // =======================
  // Frontend UI
  // =======================
  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-gradient-to-r from-medical-light-blue to-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🩺</span>
            <h1 className="text-2xl font-bold text-medical-blue">MediAssist AI</h1>
          </div>
          <div className="text-sm text-gray-500">Virtual Medical Assistant</div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full grid grid-cols-1 lg:grid-cols-5 gap-6 p-6 max-w-7xl mx-auto">
          {/* Left Panel: Doctor Avatar */}
          <div className="lg:col-span-2 flex flex-col">
            <div className="bg-gradient-to-b from-sky-50 to-white rounded-3xl shadow-lg p-6 flex flex-col items-center justify-center flex-1 border border-gray-100">
              <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-medical-light-blue to-gray-100 flex items-center justify-center mb-6 overflow-hidden relative">
                {/* Static Image */}
                <img
                  id="doctorStaticImage"
                  src="https://cdn.builder.io/api/v1/image/assets%2F8ca3ebb1e3324f17ace3ce4721801c24%2Fbd0926659e3a45509e6c990570c4ff1e?format=webp&width=800"
                  alt="Dr. AI - Virtual Medical Assistant"
                  className="w-full h-full object-cover transition-opacity duration-500 opacity-1"
                />

                {/* D-ID Animated Video */}
                <video
                  id="doctorAvatarVideo"
                  className="w-full h-full object-cover absolute inset-0 hidden fade-in"
                  controls={false}
                  autoPlay
                  loop={false}
                  muted
                  playsInline
                >
                  <source src="" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              {/* Doctor Details */}
              <div className="w-full text-center">
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  Dr. AI – Virtual Medical Assistant
                </h2>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                  <span className="text-sm font-medium text-green-600">
                    Online & Ready to Help
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Specializing in general health guidance and medical information. Available
                  24/7 to assist you.
                </p>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-800 flex items-start gap-2">
              <span className="text-lg">⚠️</span>
              <p>
                <strong>AI Assistant Disclaimer:</strong> Always consult a certified
                doctor for medical advice. This is informational only.
              </p>
            </div>
          </div>

          {/* Right Panel: Chat Section */}
          <div className="lg:col-span-3 flex flex-col bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-white to-gray-50">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm transition-all ${
                      message.sender === "user"
                        ? "bg-medical-blue text-white rounded-br-none"
                        : "bg-gray-100 text-gray-900 rounded-bl-none"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{message.text}</p>
                    <span
                      className={`text-xs mt-2 block ${
                        message.sender === "user" ? "text-blue-100" : "text-gray-500"
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-2xl rounded-bl-none">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.4s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 p-4 bg-white space-y-3">
              <div className="flex gap-2">
                {/* Upload Button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                  title="Upload prescription image or PDF"
                >
                  <Upload size={18} />
                  <span className="hidden sm:inline">Upload Prescription</span>
                </button>

                {/* Mic Button */}
                <button
                  onClick={() => console.log("TODO: Implement speech input")}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                >
                  <Mic size={18} />
                  <span className="hidden sm:inline">Voice Input</span>
                </button>
              </div>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileUpload}
                className="hidden"
              />

              {/* Text Input */}
              <div className="flex gap-2">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your medical question here..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-medical-blue resize-none"
                  rows={2}
                  disabled={isLoading}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  className="flex items-center justify-center px-6 py-3 bg-medical-blue hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors"
                >
                  <Send size={20} />
                </button>
              </div>
              <p className="text-xs text-gray-500 px-1">
                Press Enter to send, Shift+Enter for new line
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-gray-50 py-3 px-6 text-center text-xs text-gray-600">
        <p>
          <span className="text-sm">⚠️</span> Always consult a certified doctor for
          medical advice. MediAssist AI is for informational purposes only.
        </p>
      </footer>
    </div>
  );
}
