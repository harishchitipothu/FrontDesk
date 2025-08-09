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
        `http://172.20.75.75:5000/api/pdf-room/${roomNumber.trim()}`
      );
      if (!response.ok) {
        // Try to parse JSON error, fallback to text
        let errMsg = "Room not found.";
        try {
          const data = await response.json();
          errMsg = data.error || errMsg;
        } catch (e) {}
        throw new Error(errMsg);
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
          <ul>
            {result.results.map((item, idx) => (
              <li key={idx}>
                Name: {item.name}, Arrival: {item.arrival_date}, Departure: {item.departure_date}
                {item.raw && <div style={{color: 'gray', fontSize: '90%'}}>Raw: {item.raw}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;