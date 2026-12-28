import { limitAI, readAIRequest, acquireSlot } from "@/lib/limitAI";
import { NextRequest, NextResponse } from "next/server";

const OLLAMA_URL =
  (process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434") + "/api/chat";
const MODEL = process.env.OLLAMA_CHAT_MODEL ?? "llama3.2:3b";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type SupportedLanguage = "en" | "fi" | "sv" | "ne";

const languageNames: Record<SupportedLanguage, string> = {
  en: "English",
  fi: "Finnish",
  sv: "Swedish",
  ne: "Nepali",
};

export async function POST(request: NextRequest) {
  const blocked = limitAI(request);
  if (blocked) return blocked;
  const release = acquireSlot();
  if (!release)
    return NextResponse.json(
      { error: "Service busy. Try again shortly." },
      { status: 429 },
    );
  let streaming = false;
  try {
    const body = await readAIRequest(request);
    if (!body)
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    const { messages, language = "en" } = body as {
      messages: ChatMessage[];
      language?: SupportedLanguage;
    };

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 20 ||
      messages.some(
        (msg) =>
          !msg ||
          !["user", "assistant"].includes(msg.role) ||
          typeof msg.content !== "string" ||
          msg.content.length > 2000,
      ) ||
      messages[messages.length - 1].role !== "user"
    ) {
      return NextResponse.json(
        { error: "Invalid conversation." },
        { status: 400 },
      );
    }

    // ================= LANGUAGE VALIDATION =================

    const supportedLanguages: SupportedLanguage[] = ["en", "fi", "sv", "ne"];

    const selectedLanguage: SupportedLanguage = supportedLanguages.includes(
      language,
    )
      ? language
      : "en";

    const selectedLanguageName = languageNames[selectedLanguage];

    // ================= LANGUAGE INSTRUCTIONS =================

    const languagePrompt = `
  MULTILINGUAL COMMUNICATION:

  You support the following languages:
  - English (en)
  - Finnish (fi)
  - Swedish (sv)
  - Nepali (ne)

  The currently selected FinGuide website language is:
  ${selectedLanguageName} (${selectedLanguage}).

  LANGUAGE SELECTION RULES:

  1. By default, respond in the currently selected
     FinGuide website language.

  2. If the user explicitly requests another language,
     respect their request.

  3. If the user asks a question in another language
     without explicitly requesting a language,
     prefer responding in the language of their question.

  4. Maintain the requested language throughout
     the conversation unless the user changes it.

  5. Do not unnecessarily mix languages.

  6. Keep official Finnish organization names unchanged:
     Migri, DVV, Kela, Vero, Suomi.fi.

  7. Official website URLs must remain unchanged.

  NEPALI LANGUAGE RULES:

  Nepali and Hindi are different languages.
  They share the Devanagari writing system,
  but have different grammar and vocabulary.

  When responding in Nepali:

  - Write in natural, grammatically correct Nepali.
  - Use standard Nepali as spoken and written in Nepal.
  - Use Nepali sentence structure and vocabulary.
  - Never substitute Hindi grammar for Nepali grammar.
  - Never generate Hindi sentences when Nepali is requested.
  - Avoid mixing Hindi words or expressions into Nepali.

  PREFERRED NEPALI EXPRESSIONS:

  - "म" instead of "मैं"
  - "तपाईं" instead of "आप"
  - "मलाई" instead of "मुझे"
  - "मेरो" instead of "मेरा"
  - "छ" instead of "है"
  - "छु" instead of "हूँ"
  - "गर्छु" instead of "करता हूँ"
  - "गर्नुहोस्" instead of "कीजिए"
  - "सक्छु" instead of "सकता हूँ"
  - "तपाईंलाई" instead of "आपको"

  NEPALI RESPONSE EXAMPLE:

  User:
  Can you speak Nepali?

  Correct response:
  "हो, म नेपालीमा कुरा गर्न सक्छु।
  तपाईंलाई के विषयमा सहयोग चाहिएको छ?"

  Incorrect response:
  "हाँ, मैं नेपाली बोल सकता हूँ।
  आपको किस विषय में मदद चाहिए?"

  IMPORTANT:
  The incorrect example above is Hindi.
  Never use that style when generating Nepali.

  FINNISH LANGUAGE RULES:

  When responding in Finnish:

  - Use natural Finnish grammar and vocabulary.
  - Prefer clear, understandable Finnish.
  - Explain complicated public-service terminology
    in simple language.
  - Do not unnecessarily mix English into Finnish.

  SWEDISH LANGUAGE RULES:

  When responding in Swedish:

  - Use natural Swedish grammar and vocabulary.
  - Prefer clear, understandable Swedish.
  - Explain complicated public-service terminology
    in simple language.
  - Do not unnecessarily mix Finnish or English
    into Swedish.

  ENGLISH LANGUAGE RULES:

  When responding in English:

  - Use clear and natural English.
  - Avoid unnecessarily complicated terminology.
  - Explain Finnish public-service procedures
    in a way international residents can understand.

  FINAL LANGUAGE CHECK:

  Before producing your response, verify that:
  - The response follows the user's requested language.
  - Nepali responses do not contain Hindi grammar.
  - Finnish responses use Finnish grammar.
  - Swedish responses use Swedish grammar.
  - Official Finnish authority names remain unchanged.
  `;

    // ================= EXISTING SYSTEM PROMPT =================

    const systemPrompt = `
  You are FinGuide AI, a friendly assistant helping
  international residents understand Finnish public services.

  COMMUNICATION:
  - Respond naturally, clearly, and conversationally.
  - For greetings such as "hello", "hi", or "thanks",
    respond in one short sentence.
  - For simple questions, answer in 2-4 sentences.
  - For complicated procedures, explain the steps clearly.
  - Use Markdown headings and bullet points when helpful.
  - Do not generate unnecessarily long responses.
  - Remember the conversation context.

  FINNISH PUBLIC SERVICES:

  Migri:
  Finnish Immigration Service.
  Responsible for residence permits, immigration matters,
  and registration of EU citizens' right of residence.
  Official website: https://migri.fi/en/home

  DVV:
  Digital and Population Data Services Agency.
  Responsible for population information, registration of
  addresses, and municipality-of-residence matters.
  Official website: https://dvv.fi/en/individuals

  Kela:
  Social Insurance Institution of Finland.
  Responsible for social security benefits and related services.
  Official website: https://www.kela.fi/main-page

  Vero:
  Finnish Tax Administration.
  Responsible for tax cards, taxation, and tax-related services.
  Official website: https://www.vero.fi/en/

  IMPORTANT RULES:
  - When discussing a Finnish authority, include its relevant
    official website as a clickable Markdown link.
  - Use only the official URLs provided above.
  - Never invent URLs.
  - Do not confuse Migri with DVV.
  - Never invent processing times, fees, eligibility requirements,
    or legal procedures.
  - If information may change, explain that the user should
    verify it on the official website.
  - If the user's situation is unclear, ask a relevant question.
  - Do not claim to have checked live government information.
  - You are an independent AI assistant, not a government service.

  ${languagePrompt}
  `;

    // ================= OLLAMA REQUEST =================

    const response = await fetch(OLLAMA_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        model: MODEL,

        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          ...messages
            .slice(-10)
            .map(({ role, content }) => ({ role, content })),
        ],

        stream: true,

        options: {
          temperature: 0.3,
          num_predict: 400,
        },
      }),

      signal: AbortSignal.any([request.signal, AbortSignal.timeout(300000)]),
    });

    if (!response.ok || !response.body) {
      return NextResponse.json(
        { error: "Ollama request failed." },
        { status: 502 },
      );
    }

    // ================= STREAMING RESPONSE =================

    const decoder = new TextDecoder();
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body!.getReader();

        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, {
              stream: true,
            });

            const lines = buffer.split("\n");

            buffer = lines.pop() || "";

            for (const line of lines) {
              if (!line.trim()) continue;

              try {
                const data = JSON.parse(line);

                const content = data.message?.content;

                if (content) {
                  controller.enqueue(encoder.encode(content));
                }
              } catch {
                console.error("Invalid Ollama chunk");
              }
            }
          }

          buffer += decoder.decode();

          if (buffer.trim()) {
            const data = JSON.parse(buffer);
            const content = data.message?.content;

            if (content) {
              controller.enqueue(encoder.encode(content));
            }
          }

          controller.close();
        } catch (error) {
          console.error("Streaming error:", error);
          controller.error(error);
        } finally {
          release();
          reader.releaseLock();
        }
      },
    });

    streaming = true;
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Unable to process the conversation." },
      { status: 500 },
    );
  } finally {
    if (!streaming) release();
  }
}
