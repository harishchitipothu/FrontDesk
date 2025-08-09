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
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)",
      fontFamily: "Segoe UI, Arial, sans-serif",
      padding: "40px 0"
    }}>
      <div style={{
        maxWidth: 420,
        margin: "0 auto",
        background: "#fff",
        borderRadius: "20px",
        boxShadow: "0 6px 32px rgba(60,60,80,0.12)",
        padding: "32px 28px"
      }}>
        <h2 style={{
          textAlign: "center",
          marginBottom: 28,
          fontWeight: 600,
          color: "#3a3a5a"
        }}>Room Search</h2>
        <form onSubmit={handleSearch} style={{ display: "flex", marginBottom: 20 }}>
          <input
            type="text"
            placeholder="Enter room number"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            style={{
              flex: 1,
              marginRight: 10,
              padding: "10px 12px",
              borderRadius: "6px",
              border: "1px solid #bfc9d9",
              fontSize: 16,
              outline: "none"
            }}
          />
          <button
            type="submit"
            style={{
              background: "linear-gradient(90deg,#6a93cb 0%,#a4b6d6 100%)",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              padding: "10px 20px",
              fontWeight: 600,
              fontSize: 16,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(60,60,80,0.07)"
            }}
          >Search</button>
        </form>
        {error && (
          <div style={{
            background: "#ffe8e8",
            color: "#b20000",
            borderRadius: 6,
            padding: "8px 12px",
            margin: "15px 0",
            fontWeight: 500,
            textAlign: "center"
          }}>{error}</div>
        )}
        {result && (
          <div>
            <div style={{
              marginBottom: 20,
              borderBottom: "1px solid #eee",
              paddingBottom: 6,
              fontSize: 18,
              fontWeight: 500,
              color: "#334"
            }}>
              Room Number: <span style={{ fontWeight: 700 }}>{result.room}</span>
            </div>
            {result.results.length === 0 ? (
              <div style={{
                color: "#888",
                padding: "10px 0",
                textAlign: "center"
              }}>No guests found for this room.</div>
            ) : (
              result.results.map((item, idx) => (
                <div key={idx} style={{
                  background: "#f8fafc",
                  borderRadius: 10,
                  padding: "16px 18px",
                  marginBottom: 14,
                  boxShadow: "0 2px 8px rgba(60,60,80,0.05)"
                }}>
                  <div style={{ marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, color: "#3a3a5a" }}>Name:</span>
                    <span style={{ marginLeft: 8 }}>{item.name}</span>
                  </div>
                  <div style={{ marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, color: "#3a3a5a" }}>Arrival Date:</span>
                    <span style={{ marginLeft: 8 }}>{item.arrival_date}</span>
                  </div>
                  <div>
                    <span style={{ fontWeight: 700, color: "#3a3a5a" }}>Departure Date:</span>
                    <span style={{ marginLeft: 8 }}>{item.departure_date}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      <div style={{ textAlign: "center", marginTop: 30, color: "#888" }}>
        <small>Hotel Security Check</small>
      </div>
    </div>
  );
}

export default App;