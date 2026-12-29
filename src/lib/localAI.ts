let engine: any;

export async function localAnswer(message:string,onProgress?: (text:string)=>void):Promise<string> {
  if (!engine) {
    const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
    engine = await CreateMLCEngine("Llama-3.2-1B-Instruct-q4f16_1-MLC", {
      initProgressCallback: (report:{text:string}) => onProgress?.(report.text),
    });
  }
  const reply = await engine.chat.completions.create({
    messages:[
      {role:"system",content:"You are Lorien, an academic tutor for University of The Gambia students. Explain clearly, use simple language, and distinguish sourced facts from your explanation."},
      {role:"user",content:message},
    ],
    temperature:0.4,
    max_tokens:700,
  });
  return reply.choices[0]?.message?.content || "The local model returned no response.";
}
