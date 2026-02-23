import { NextRequest, NextResponse } from "next/server";
import { calculateResults } from "@/lib/scoring";
import { getActiveSurveyDefinition } from "@/lib/survey";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const answersParam = url.searchParams.get("answers");

  if (!answersParam) {
    return NextResponse.json(
      { error: "Missing 'answers' parameter" },
      { status: 400 }
    );
  }

  let answers: Record<string, number>;
  try {
    answers = JSON.parse(answersParam as string);
  } catch {
    return NextResponse.json(
      { error: "Invalid 'answers' JSON" },
      { status: 400 }
    );
  }

  try {
    const survey = await getActiveSurveyDefinition({
      bootstrapFromJson: true,
      useCache: true,
    });

    if (!survey) {
      return NextResponse.json(
        { error: "No active survey configured" },
        { status: 500 }
      );
    }

    const result = await calculateResults(answers, survey.assessmentData);

    return NextResponse.json(result);
  } catch (error) {
    console.error("[api/results] Failed to calculate results:", error);
    return NextResponse.json(
      { error: "Failed to calculate results" },
      { status: 500 }
    );
  }
}
