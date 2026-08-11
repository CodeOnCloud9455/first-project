import dotenv from "dotenv";
import { MistralAIEmbeddings } from "@langchain/mistralai";
import { Mistral } from "@mistralai/mistralai";

dotenv.config();

export const embeddings = new MistralAIEmbeddings({
  apiKey: process.env.MISTRAL_API_KEY,
  model: "mistral-embed",
});

export const mistral = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY,
});