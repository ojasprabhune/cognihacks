export const config = { api: { bodyParser: false } };

import OpenAI from "openai";
import ffmpegPath from "ffmpeg-static";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req) {
  try {
    const arrayBuffer = await req.arrayBuffer();
    const wavBuffer = Buffer.from(arrayBuffer);

    // Save WAV to temp file
    const tempDir = path.join(process.cwd(), "tmp");
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);
    const wavPath = path.join(tempDir, `audio_${Date.now()}.wav`);
    const mp3Path = wavPath.replace(".wav", ".mp3");
    fs.writeFileSync(wavPath, wavBuffer);

    // Convert WAV to MP3
    await new Promise((resolve, reject) => {
      ffmpeg(wavPath)
        .setFfmpegPath(ffmpegPath)
        .output(mp3Path)
        .on("end", resolve)
        .on("error", reject)
        .run();
    });

    // Transcribe MP3 using OpenAI Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(mp3Path),
      model: "whisper-1",
    });

    // Clean up temp files
    fs.unlinkSync(wavPath);
    fs.unlinkSync(mp3Path);

    return new Response(JSON.stringify({ text: transcription.text }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}