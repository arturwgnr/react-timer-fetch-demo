import { useState, useRef } from "react";
import "./App.css";

function App() {
  // --- Timer State ---
  const [time, setTime] = useState(0);
  const timerRef = useRef(null);

  // --- Users State ---
  const [users, setUsers] = useState([]);
  const abortControllerRef = useRef(null);

  if (!timerRef.current) {
    timerRef.current = createTimer();
  }

  // ---------- TIMER ----------
  function createTimer() {
    let elapsedSeconds = 0;
    let intervalId = null;

    return {
      start: function () {
        if (intervalId !== null) return;
        intervalId = setInterval(() => {
          elapsedSeconds++;
          setTime(elapsedSeconds);
        }, 1000);
      },
      pause: function () {
        if (intervalId !== null) {
          clearInterval(intervalId);
          intervalId = null;
        }
      },
      reset: function () {
        if (intervalId !== null) {
          clearInterval(intervalId);
          intervalId = null;
        }
        elapsedSeconds = 0;
        setTime(0);
      },
    };
  }

  const hours = String(Math.floor(time / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((time % 3600) / 60)).padStart(2, "0");
  const seconds = String(time % 60).padStart(2, "0");

  // ---------- FETCH USERS ----------
  async function fetchUsers() {
    try {
      abortControllerRef.current = new AbortController();
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/users",
        { signal: abortControllerRef.current.signal }
      );
      if (!response.ok) throw new Error("Erro na requisição");
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      if (err.name === "AbortError") {
        console.log("Requisição cancelada");
      } else {
        console.error("Erro:", err);
      }
    }
  }

  function cancelFetch() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }

  function clearUsers() {
    setUsers([]);
  }

  return (
    <div className="app">
      {/* TIMER */}
      <h1 className="title">React Timer</h1>
      <p className="timer-display">
        {hours}:{minutes}:{seconds}
      </p>
      <div className="buttons">
        <button className="btn start" onClick={() => timerRef.current.start()}>
          Start
        </button>
        <button className="btn pause" onClick={() => timerRef.current.pause()}>
          Pause
        </button>
        <button className="btn reset" onClick={() => timerRef.current.reset()}>
          Reset
        </button>
      </div>

      {/* FETCH USERS */}
      <h2 className="title" style={{ marginTop: "2rem" }}>
        User Fetcher
      </h2>
      <div className="buttons">
        <button className="btn start" onClick={fetchUsers}>
          Load Users
        </button>
        <button className="btn reset" onClick={cancelFetch}>
          Cancel
        </button>
        <button className="btn clear" onClick={clearUsers}>
          Clear
        </button>
      </div>
      <ul className="user-list">
        {users.map((user) => (
          <li key={user.id} className="user-item">
            {user.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
