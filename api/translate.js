import OpenAI from "openai";


const openai = new OpenAI({
    apiKey: process.env.OPEN_AI_API_KEY,
    baseURL: process.env.OPEN_AI_API_URL,
});

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { text, language } = req.body;

    if (!text || !language) {
        return res.status(400).json({ error: "Missing text or language in request body." });
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    // No need for flushHeaders() in most cases on Vercel

    try {
        const messages = [
            {
                role: "system",
                content: `Your job is to translate the user's text into the selected target language.

Rules:
- Only return the translated text.
- Do NOT add explanations, notes, or extra sentences.
- Preserve the original tone and meaning.
- Keep it natural and fluent for a native speaker.
- If the input is unclear, return your best possible translation.
- If the input is not valid, respond with "Invalid input. Please provide text and a target language."
Output ONLY the translated text.
Example:
User: "How are you?" (target language: French)
Assistant: "Comment ça va?"`
            },
            {
                role: "user",
                content: `Translate this text into ${language}: "${text}"`
            }
        ];

        const stream = await openai.chat.completions.create({
            model: process.env.OPEN_AI_API_MODEL,
            messages,
            stream: true
        });

        for await (const chunk of stream) {
            const translation = chunk.choices[0]?.delta?.content;
            if (translation) {
                res.write(translation);
            }
        }
        res.end();

    } catch (error) {
        console.error("Translation error:", error);
        // If headers already sent (due to streaming), this may not work — consider early error handling
        if (!res.headersSent) {
            return res.status(500).json({ error: "Failed to translate text." });
        }
    }
}