import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

async function testSummary() {
  try {
    const text = "We are building a Telegram bot that automatically summarizes group chat messages using Hugging Face's BART model.";

    console.log("🚀 Sending request to Hugging Face...");

    const response = await axios.post(
      'https://api-inference.huggingface.co/models/facebook/bart-large-cnn',
      { inputs: text },
      {
        headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_TOKEN}` }
      }
    );

    console.log("✅ Hugging Face response:", JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("❌ Error:", error.response?.data || error.message);
  }
}

testSummary();
