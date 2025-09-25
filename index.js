import dotenv from "dotenv";
import TelegramBot from "node-telegram-bot-api";
import axios from "axios";
import express from "express";

dotenv.config();

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const HUGGINGFACE_TOKEN = process.env.HUGGINGFACE_TOKEN;
const HUGGINGFACE_API_URL =
  "https://api-inference.huggingface.co/models/facebook/bart-large-cnn";

if (!TELEGRAM_TOKEN || !HUGGINGFACE_TOKEN) {
  console.error("Missing TELEGRAM_TOKEN or HUGGINGFACE_TOKEN");
  process.exit(1);
}

const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

// Summarize text via Hugging Face with 20s timeout
const summarizeText = async (text) => {
  try {
    const response = await axios.post(
      HUGGINGFACE_API_URL,
      { inputs: text },
      {
        headers: { Authorization: `Bearer ${HUGGINGFACE_TOKEN}` },
        timeout: 20000,
      }
    );

    if (Array.isArray(response.data) && response.data[0]?.summary_text) {
      return response.data[0].summary_text;
    }
    return "⚠️ No summary generated.";
  } catch (error) {
    return "⚠️ Summary failed.";
  }
};

// Format summary into bullet points
const formatBullets = (summary) => {
  const points = summary
    .replace(/\.\s+/g, ".\n• ")
    .replace(/,\s+/g, ",\n• ")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!points[0].startsWith("•")) points[0] = `• ${points[0]}`;

  return points.join("\n");
};

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();
  if (!text) return;

  if (msg.chat.type !== "group" && msg.chat.type !== "supergroup") return;
  if (text.length < 30) return;

  try {
    bot.sendChatAction(chatId, "typing");

    const rawSummary = await summarizeText(text);
    const summary = formatBullets(rawSummary);

    const replyMessage = `
🧠 *No Bugs AI Summary:*

${summary}

\`\`\`
~ zero bug
\`\`\`
`;

    await bot.sendMessage(chatId, replyMessage, { parse_mode: "Markdown" });
  } catch (error) {
    await bot.sendMessage(
      chatId,
      "⚠️ Sorry, I couldn't summarize that message right now."
    );
  }
});

// ===== Minimal Express server for Render =====
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Telegram Bot is running 🚀");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
