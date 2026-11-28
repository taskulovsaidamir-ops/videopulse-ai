import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  evaluateMetadataWithGemini,
  GeminiApiError,
  MissingApiKeyError,
} from "@/lib/gemini";
import { EvaluateMetadataRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Некорректный формат JSON в теле запроса." },
        { status: 400 }
      );
    }

    const validated = EvaluateMetadataRequestSchema.parse(body);
    const result = await evaluateMetadataWithGemini(validated);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0]?.message ?? "Проверьте корректность введённых данных.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }
    if (error instanceof MissingApiKeyError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof GeminiApiError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера при оценке метаданных. Попробуйте снова." },
      { status: 500 }
    );
  }
}
