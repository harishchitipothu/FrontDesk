import React, { useState } from "react";

function App() {
  const [roomNumber, setRoomNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    setResult(null);
    setError("");
    if (!roomNumber.trim()) {
      setError("Please enter a room number.");
      return;
    }
    try {
      const response = await fetch(
        `http://localhost:5000/api/pdf-room/${roomNumber.trim()}`
      );
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Room not found.");
      }
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "50px auto" }}>
      <h2>Room Search</h2>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Enter room number"
          value={roomNumber}
          onChange={(e) => setRoomNumber(e.target.value)}
          style={{ width: "70%", marginRight: 10 }}
        />
        <button type="submit">Search</button>
      </form>
      {error && <div style={{ color: "red", marginTop: 10 }}>{error}</div>}
      {result && (
        <div style={{ marginTop: 20, border: "1px solid #ddd", padding: 15 }}>
          <p><strong>Room Number:</strong> {result.room}</p>
          <div>
            <strong>Lines:</strong>
            <ul>
              {result.lines.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;