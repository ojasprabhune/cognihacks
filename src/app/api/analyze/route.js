import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // keep key in .env.local
});

export async function POST(req) {
  try {
    const { imageBase64, findObject } = await req.json();

    let promptText =
      "I am a blind person. Describe the environment in the photo I just took in one sentence, including hazards, faces, and navigation suggestions. Max 15 words. Tell me about the locations of objects, potential danger, things close to me and where they are so I can maybe avoid them. Don't tell me the general vibe of a place. I want my safaty as my first priority.";

    if (findObject != "") {
      promptText += `I also want to find a ${findObject} in the photo. If the ${findObject} is/are not physically there in the photo, do not add anything to your response. If the ${findObject} is/are there, tell me exactly where it the ${findObject} is/are relative to the environment and relative to me. Tell me the approximate distance of the ${findObject} from me.`;
    }

    console.log(promptText);

    // get description
    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: promptText },
            {
              type: "input_image",
              image_url: `data:image/jpeg;base64,${imageBase64}`,
            },
          ],
        },
      ],
    });

    const description = response.output[0].content[0].text;

    // generate TTS audio
    const speech = await openai.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: "nova",
      input: description,
      response_format: "wav",
    });

    const audioBuffer = Buffer.from(await speech.arrayBuffer());

    return new Response(
      JSON.stringify({
        description,
        audio: Array.from(audioBuffer),
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to analyze image." }), {
      status: 500,
    });
  }
}
