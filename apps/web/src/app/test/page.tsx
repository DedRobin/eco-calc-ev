"use client";

import { useState } from "react";

import { API_URL } from "@/shared/api/client";

export default function TestPage() {
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");

  const testApi = async () => {
    try {
      const response = await fetch(`${API_URL}/health/live`);
      if (!response.ok) {
        throw new Error("Status not ok");
      }
      console.log(await response.json());
      setStatus("ok");
    } catch (e) {
      console.log(e);
      setStatus("error");
    }
  };

  return (
    <div>
      <h1>Test API</h1>
      <h2>Status = {status}</h2>
      <button onClick={() => void testApi()}>Test API</button>
    </div>
  );
}
