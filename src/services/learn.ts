import { v4 as uuidv4 } from "uuid";
import OpenAI from "openai";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

function client() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "sk-placeholder" });
}

const SAFE_SYSTEM = `You are a friendly, child-safe Nigerian teacher for DoyinTech Learn.
Rules: age-appropriate language, encourage learning, never discuss adult/sexual/violent topics,
never give harmful instructions, keep answers clear and positive. For ages under 13, use simple words.`;

export async function generateLesson(input: {
  topic: string;
  subject: string;
  classLevel: string;
  age?: number;
  language?: string;
}) {
  const age = input.age || 10;
  const lang = input.language || "English";

  if (!process.env.OPENAI_API_KEY) {
    return {
      requestId: uuidv4(),
      topic: input.topic,
      subject: input.subject,
      classLevel: input.classLevel,
      title: `${input.topic} – ${input.classLevel}`,
      objectives: [
        `Understand the basics of ${input.topic}`,
        `Practice with simple examples`,
        `Answer a short quiz`,
      ],
      content: `Today we learn about ${input.topic} in ${input.subject}.\n\n1. Introduction\n${input.topic} is an important idea for ${input.classLevel} students.\n\n2. Key points\n- Definition and meaning\n- Everyday examples in Nigeria\n- Why it matters\n\n3. Activity\nDraw or write one example of ${input.topic}.\n\n4. Summary\nReview the key points with a parent or teacher.`,
      durationMinutes: 25,
      mode: "fallback",
      timestamp: new Date().toISOString(),
    };
  }

  const completion = await client().chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: SAFE_SYSTEM },
      {
        role: "user",
        content: `Create a lesson plan as JSON for:\nTopic: ${input.topic}\nSubject: ${input.subject}\nClass: ${input.classLevel}\nAge: ~${age}\nLanguage: ${lang}\n\nJSON keys: title, objectives (array), content (markdown lesson text), activity, summary, durationMinutes`,
      },
    ],
    temperature: 0.6,
    max_tokens: 1200,
    response_format: { type: "json_object" },
  });

  const data = JSON.parse(completion.choices[0]?.message?.content || "{}");
  return {
    requestId: uuidv4(),
    topic: input.topic,
    subject: input.subject,
    classLevel: input.classLevel,
    ...data,
    mode: "live",
    timestamp: new Date().toISOString(),
  };
}

export async function generateQuiz(input: {
  topic: string;
  classLevel: string;
  count?: number;
  difficulty?: string;
}) {
  const count = Math.min(input.count || 5, 15);

  if (!process.env.OPENAI_API_KEY) {
    const questions = Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      question: `Sample question ${i + 1} about ${input.topic}?`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      answerIndex: 0,
      explanation: `Basic fact about ${input.topic}.`,
    }));
    return {
      requestId: uuidv4(),
      topic: input.topic,
      questions,
      mode: "fallback",
      timestamp: new Date().toISOString(),
    };
  }

  const completion = await client().chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: SAFE_SYSTEM },
      {
        role: "user",
        content: `Create ${count} multiple-choice questions as JSON for topic "${input.topic}", level ${input.classLevel}, difficulty ${input.difficulty || "medium"}.\nFormat: { "questions": [ { "id": 1, "question": "...", "options": ["A","B","C","D"], "answerIndex": 0, "explanation": "..." } ] }`,
      },
    ],
    temperature: 0.5,
    max_tokens: 1500,
    response_format: { type: "json_object" },
  });

  const data = JSON.parse(completion.choices[0]?.message?.content || "{}");
  return {
    requestId: uuidv4(),
    topic: input.topic,
    questions: data.questions || [],
    mode: "live",
    timestamp: new Date().toISOString(),
  };
}

export async function tutorChat(input: {
  message: string;
  age?: number;
  subject?: string;
  history?: { role: string; content: string }[];
}) {
  const age = input.age || 10;

  if (!process.env.OPENAI_API_KEY) {
    return {
      requestId: uuidv4(),
      reply: `That is a great question about ${input.subject || "your studies"}! Let us think step by step. Which part is confusing? (Enable OPENAI_API_KEY for full tutor answers.)`,
      mode: "fallback",
      timestamp: new Date().toISOString(),
    };
  }

  const messages: any[] = [
    {
      role: "system",
      content: `${SAFE_SYSTEM}\nStudent age ~${age}. Subject: ${input.subject || "general"}. Explain step-by-step, ask guiding questions, do not just give final answers for homework.`,
    },
    ...(input.history || []).slice(-6),
    { role: "user", content: input.message },
  ];

  const completion = await client().chat.completions.create({
    model: MODEL,
    messages,
    temperature: 0.5,
    max_tokens: 500,
  });

  return {
    requestId: uuidv4(),
    reply: completion.choices[0]?.message?.content?.trim() || "",
    mode: "live",
    timestamp: new Date().toISOString(),
  };
}
