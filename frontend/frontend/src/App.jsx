import { useState } from "react";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    try {
      setError("");

      const edges = input
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      const response = await fetch(`${import.meta.env.VITE_API_URL}/bfhl`, 
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            data: edges,
          }),
        }
      );

      const data = await response.json();

      setResult(data);
    } catch (err) {
      setError("API Request Failed");
    }
  };

  return (
    <div className="container">
      <h1>BFHL Hierarchy Builder</h1>

      <textarea
        rows="10"
        placeholder={`A->B
A->C
B->D`}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <button onClick={handleSubmit}>
        Submit
      </button>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="result">
          <pre>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default App;