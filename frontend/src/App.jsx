import { useState, useRef, useCallback } from "react";

const STATUS = {
  IDLE: "idle",
  UPLOADING: "uploading",
  SUCCESS: "success",
  ERROR: "error",
};

export default function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(STATUS.IDLE);
  const [errorMsg, setErrorMsg] = useState("");
  const [dragging, setDragging] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Upload a PDF to begin." },
  ]);
  const [input, setInput] = useState("");
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== "application/pdf") {
      setErrorMsg("Only PDF files are accepted.");
      setStatus(STATUS.ERROR);
      return;
    }
    setFile(f);
    setStatus(STATUS.IDLE);
    setErrorMsg("");
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const onDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const upload = async () => {
    if (!file) return;
    setStatus(STATUS.UPLOADING);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const res = await fetch("http://localhost:3000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setStatus(STATUS.SUCCESS);
      setMessages([
        { role: "assistant", content: "PDF ready. Ask me anything." },
      ]);
    } catch (err) {
      setErrorMsg(err.message);
      setStatus(STATUS.ERROR);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const res = await fetch(`http://localhost:3000/query?q=${encodeURIComponent(input)}`);
    const data = await res.json();
    setMessages((prev) => [
      ...prev,
      { role: "user", content: input },
      { role: "assistant", content: "Coming soon..." }, // replace with API later
    ]);

    setInput("");
  };

  const reset = () => {
    setFile(null);
    setStatus(STATUS.IDLE);
    setMessages([{ role: "assistant", content: "Upload a PDF to begin." }]);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center px-4 py-8">
      
      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-2">VigilantDoc</h1>
      <p className="text-gray-400 mb-6 text-sm">
        Upload PDF → Chat with it
      </p>

      {/* BEFORE UPLOAD */}
      {status !== STATUS.SUCCESS && (
        <div className="w-full max-w-xl space-y-4">
          
          {/* DROPZONE */}
          <div
            onClick={() => inputRef.current.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition 
            ${dragging ? "border-green-400 bg-green-400/10" : "border-gray-700"}`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              hidden
              onChange={(e) => handleFile(e.target.files[0])}
            />

            {file ? (
              <p className="text-green-400">{file.name}</p>
            ) : (
              <p className="text-gray-400">Click or drag PDF here</p>
            )}
          </div>

          {/* BUTTON */}
          <button
            onClick={upload}
            disabled={!file || status === STATUS.UPLOADING}
            className="w-full bg-green-400 text-black py-3 rounded-xl font-semibold disabled:opacity-40"
          >
            {status === STATUS.UPLOADING
              ? "Processing..."
              : "Upload & Start Chat"}
          </button>

          {status === STATUS.ERROR && (
            <p className="text-red-400 text-sm">{errorMsg}</p>
          )}
        </div>
      )}

      {/* CHAT UI */}
      {status === STATUS.SUCCESS && (
        <div className="w-full max-w-2xl flex flex-col gap-4">
          
          {/* CHAT BOX */}
          <div className="h-[60vh] bg-gray-900 rounded-xl p-4 overflow-y-auto space-y-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg max-w-xs ${
                  m.role === "user"
                    ? "bg-green-400 text-black ml-auto"
                    : "bg-gray-800"
                }`}
              >
                {m.content}
              </div>
            ))}
          </div>

          {/* INPUT */}
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 outline-none"
              placeholder="Ask about your PDF..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="bg-green-400 text-black px-4 rounded-xl">
              →
            </button>
          </form>

          {/* RESET */}
          <button
            onClick={reset}
            className="text-gray-400 text-sm hover:text-white"
          >
            Upload another PDF
          </button>
        </div>
      )}
    </div>
  );
}