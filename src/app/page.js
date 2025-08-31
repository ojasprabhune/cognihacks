"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Input } from "@material-tailwind/react";
import "./globals.css";

export default function Home() {
  const videoRef = useRef(null);
  const [description, setDescription] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [findObject, setFindObject] = useState("");

  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [recordingData, setRecordingData] = useState("");

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    audioChunksRef.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      audioChunksRef.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
      setAudioURL(URL.createObjectURL(audioBlob));
      uploadAudio(audioBlob);
    };

    mediaRecorderRef.current.start();
    setRecording(true);
    setTimeout(() => stopRecording(), 2500);
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  const uploadAudio = async (blob) => {
    const formData = new FormData();
    formData.append("file", blob, "audio.wav");
    // TODO: Add your fetch call here
    // const response = await fetch("/api/stt", { method: "POST", body: formData });
    // const data = await response.json();
    // setFindObject(data.text);
  };

  useEffect(() => {
    async function enableWebcam() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    }
    enableWebcam();
  }, []);

  async function analyzeFrame() {
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL("image/jpeg").split(",")[1];

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64Image, findObject }),
      });
      const data = await res.json();

      setDescription(data.description);
      setShowPopup(true);

      const audioBlob = new Blob([new Uint8Array(data.audio)], {
        type: "audio/wav",
      });
      const audioUrl = URL.createObjectURL(audioBlob);
      new Audio(audioUrl).play();

      setTimeout(() => setShowPopup(false), 10000);
    } catch (err) {
      console.error(err);
      setDescription("Failed to analyze image.");
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 10000);
    }
  }

  return (
    <div className="font-sans min-h-screen relative">
      {/* Floating Orbs */}
      <div className="bg-animation">
        <div className="floating-orb orb-1"></div>
        <div className="floating-orb orb-2"></div>
        <div className="floating-orb orb-3"></div>
      </div>

      {/* Header */}
      <header>
        <nav className="container">
          <div className="logo">EyesUp</div>
        </nav>
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="container hero-content">
            <div className="hero-subtitle">
              The Future of Blind-Assisted Vision
            </div>
            <h1>Visionary</h1>
            <p className="hero-description">
              No eyes, no problem! Let your voice guide your path, with
              Visionary's innovative AI-powered assistant.{" "}
            </p>
            <div className="hero-cta-group">
              <a href="#start" className="hero-cta primary">
                Experience EyesUp
              </a>
            </div>
          </div>
        </section>

        {/* Webcam + Buttons */}
        <section
          className="flex flex-col sm:flex-row items-center justify-center gap-12 py-20 px-6"
          id="start"
        >
          {/* Webcam */}
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-white/[.12] bg-black relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-[320px] h-[240px] sm:w-[320px] sm:h-[240px] object-cover"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-6 w-full sm:w-[280px]">
            {showPopup && (
              <div className="popup-description absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white dark:bg-black text-black dark:text-white px-5 py-3 rounded-xl shadow-lg transition-opacity opacity-100 text-sm sm:text-base">
                {description}
              </div>
            )}
            <button
              onClick={analyzeFrame}
            >
              Analyze surroundings
            </button>
            <input
              placeholder="Object to find"
              type="text"
              value={findObject}
              onChange={(e) => setFindObject(e.target.value)}
            ></input>
          </div>
        </section>

        {/* Features Section */}
        <section className="features">
          <div className="container features-grid">
            <div className="feature-card">
              <div className="feature-number">01</div>
              <h3>Phone Camera Integration</h3>
              <p>
                Captures user's surroundings using their phone camera, allowing for accessible use anywhere
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-number">02</div>
              <h3>Environment Analysis</h3>
              <p>
                Get instant AI-powered detection of surroundings, including hazards and navigation assistance.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-number">03</div>
              <h3>Object Locator</h3>
              <p>
                Put in .
              </p>
            </div>
          </div>
        </section>

        {/* Vision Section */}
        <section className="vision">
          <div className="container vision-content"></div>
        </section>
      </main>

      {/* Footer */}
      <footer>
        <div className="container footer-content">
          <div className="footer-brand"></div>
          <div className="footer-section"></div>
        </div>
      </footer>
    </div>
  );
}
