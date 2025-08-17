import dotenv from "dotenv";
import { OpenAI } from "openai";
import { systemPrompt } from "./prompt.js";
import { toolMap } from "./tools.js";
import readline from "node:readline/promises";

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.GEMENI_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

const aiAgent = async () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const messages = [
    {
      role: "system",
      content: systemPrompt,
    },
  ];

  while (true) {
    const question = await rl.question("ASK: ");
    if (question === "break") {
      break;
    }
    messages.push({
      role: "user",
      content: question,
    });
    while (true) {
      const response = await client.chat.completions.create({
        model: "gemini-2.5-flash",
        messages,
        response_format: { type: "json_object" },
      });
      messages.push({
        role: "assistant",
        content: response.choices[0].message.content,
      });
      const formattedResponse = JSON.parse(response.choices[0].message.content);
      if (formattedResponse.step === "start") {
        console.log(`🔥`, formattedResponse.content);
        continue;
      }

      if (formattedResponse.step === "think") {
        console.log(`\t🧠`, formattedResponse.content);
        continue;
      }

      if (formattedResponse?.step && formattedResponse.step === "output") {
        console.log("finished");
        break;
      }
      if (formattedResponse?.step && formattedResponse.step === "action") {
        const toolName = formattedResponse.tool;
        const inputParameter = formattedResponse.input;
        const response = await toolMap[toolName](inputParameter);
        console.log(`🛠️: ${toolName}(${inputParameter}) = `, response);
        messages.push({
          role: "developer",
          content: JSON.stringify({ step: "observe", content: response }),
        });
        continue;
      }
    }
  }
};

aiAgent();
