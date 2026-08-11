import index from "../utils/pinecone.js";
import { embeddings, mistral } from "../utils/mistral.js";

export async function askQuestion(question) {
  try {
    // Step 1: Convert question to embedding
    const queryEmbedding = await embeddings.embedQuery(question);

    // Step 2: Search Pinecone
    const result = await index.query({
      vector: queryEmbedding,
      topK: 3,
      includeMetadata: true,
    });

    // Step 3: Extract context
    const context = result.matches
      .map((match) => match.metadata.text)
      .join("\n\n");

    // Step 4: Create prompt
    const prompt = `
You are a helpful AI assistant.

Use ONLY the context below to answer the question.

Context:
${context}

Question:
${question}

Answer:
`;

    // Step 5: Ask Mistral
    const response = await mistral.chat.complete({
      model: "mistral-small-latest",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error(error);
    throw error;
  }
}