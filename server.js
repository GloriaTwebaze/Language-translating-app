import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import { checkEnv } from "./utils.js";

dotenv.config()
checkEnv();

const PORT = 3000
const app = express();
app.use(express.json());

const openai = new OpenAI({
    apiKey: process.env.API_KEY,
    baseURL: process.env.API_URL,
});

app.post('/translate', async (req, res) => {
    const { text, language } = req.body;
    
    if (!text || !language) {
        return res.status(400).json({ error: "Missing text or language in request body." });
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.flushHeaders();
    try {
        const messages = [{
        role: "system",
        content: `
                Your job is to translate the user's text into the selected target language.

                Rules:
                - Only return the translated text.
                - Do NOT add explanations, notes, or extra sentences.
                - Preserve the original tone and meaning.
                - Keep it natural and fluent for a native speaker.
                - If the input is unclear, return your best possible translation.
                - If the input is not valid, respond with "Invalid input. Please provide text and a target language."
                Output ONLY the translated text
                Example:
                User: "How are you?" (target language: French)
                Assistant: "Comment ça va?"
                `
    },
    {
        role: "user",
        content: `Translate this text into ${language}: "${text}"`
    }
]
        const stream = await openai.chat.completions.create({
        model: process.env.API_MODEL,
        messages, 
        stream: true
    })
    for await (const chunk of stream){
        const translation = chunk.choices[0]?.delta?.content;
        if (translation) {
            res.write(translation);
        }
    }
    res.end();
   
    } catch (error) {
        console.error("Translation error:", error);
        return res.status(500).json({ error: "Failed to translate text." });
    }
    
})

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));