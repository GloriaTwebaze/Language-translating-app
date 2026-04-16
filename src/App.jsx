import { useState } from "react";
import "./App.css";
import Header from "./components/Header";
import { marked } from "marked";
import DOMPurify from "dompurify";

export default function App() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("French");
  const [translated, setTranslated] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return alert("Enter text to translate");
    setLoading(true);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({ text, language })
      })
      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let translation = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        translation += chunk;
        const htmlTranslation = marked.parse(translation);
        const cleanTranslation = DOMPurify.sanitize(htmlTranslation);
        setShowResult(true);
        setTranslated(cleanTranslation);
        await new Promise(resolve => setTimeout(resolve, 15)); // Simulate streaming delay

      }
     

    } catch (error) {
      console.error("Translation error:", error);
      alert("Sorry, something went wrong with the translation. Please try again.");
      return;
    } finally {
      setLoading(false);
    }

  }

  function handleReset() {
    setText("");
    setTranslated("");
    setShowResult(false);
  }

  return (
    <div className="app">
      {/* LEFT PANEL */}
      {!showResult && (
        <div className="card">
          <Header />

          <form onSubmit={handleSubmit}>
            <h3>Text to translate 👇</h3>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="How are you?"
            />

            <h3>Select language 👇</h3>

            <div className="radio-group">
              {["French", "Spanish", "German", "South Korean", "Kiswahili"].map((lang) => (
                <label key={lang}>
                  <input
                    type="radio"
                    name="language"
                    value={lang}
                    checked={language === lang}
                    onChange={(e) => setLanguage(e.target.value)}
                  />
                  {lang}
                </label>
              ))}
            </div>

            <button type="submit">{loading ? "Translating..." : "Translate"}</button>
          </form>
        </div>
      )}

      {/* RIGHT PANEL */}
      {showResult && (
        <div className="card">
          <Header />

          <h3>Original text 👇</h3>
          <div className="output">{text}</div>

          <h3>Your translation 👇</h3>
          <div className="output" dangerouslySetInnerHTML={{ __html: translated + (loading ? "▌" : "") }}></div>

          <button onClick={handleReset}>Start Over</button>
        </div>
      )}
    </div>
  );
}

