import { evaluate } from "mathjs";

/**
 * 수식을 안전하게 평가해 숫자 반환.
 * @param expression "x * 1450" 같은 수식
 * @param scope 변수 바인딩 (예: { x: 1000 })
 */
export function evaluateExpression(
  expression: string,
  scope: Record<string, number>
): number {
  const result = evaluate(expression, { ...scope });
  if (typeof result !== "number") {
    throw new Error(`수식 결과가 숫자가 아닙니다: ${expression} → ${result}`);
  }
  return result;
}

/**
 * 조건식을 평가해 boolean 반환.
 * @param expression "x > 1000000" 같은 조건식
 * @param scope 변수 바인딩
 */
export function evaluateCondition(
  expression: string,
  scope: Record<string, number>
): boolean {
  const result = evaluate(expression, { ...scope });
  // mathjs는 boolean 또는 숫자(0/1)를 반환할 수 있음
  if (typeof result === "boolean") return result;
  if (typeof result === "number") return result !== 0;
  throw new Error(`조건식 결과를 boolean으로 변환할 수 없습니다: ${expression} → ${result}`);
}
