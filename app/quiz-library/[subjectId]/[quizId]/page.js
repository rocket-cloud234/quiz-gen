
import QuizClient from "./QuizClient";

export const instant = false;

export default async function Page({ params }) {
  const { quizId } = await params;

  return <QuizClient quizId={quizId} />;
}
