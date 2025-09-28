
'use client'

import { useState } from "react";

export default function JokePage() {

    const [joke, setJoke ] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchJoke = async (prompt?: string) => {
  setLoading(true);
  setJoke("");
  try {
    const response = await fetch("/api/joke", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    });
    const data = await response.json();
    setJoke(data.joke);
  } catch (error) {
    setJoke("Failed to fetch joke. Please try again.");
  } finally {
    setLoading(false);
  }
};


    return (
      <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">😂</div>

          <p className="text-gray-800 text-lg mb-6">
            {joke || "Click the button to fetch a random dad joke!"}
          </p>

          <button
            onClick={() => fetchJoke("Tell me a funny many dad joke!")}
            className="bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-2 px-6 rounded-lg shadow-md transition"
          >
            {loading ? "Loading..." : "New Joke"}
          </button>
        </div>
      </main>
    );
}