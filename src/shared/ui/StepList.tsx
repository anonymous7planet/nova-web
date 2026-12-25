import { Card } from './Card';

export interface StepListProps {
  steps: readonly { title: string; description: string }[];
}

/**
 * 번호가 붙은 순서 목록
 *
 * @example <StepList steps={[{ title: '가입', description: '프로필을 입력합니다.' }]} />
 */
export function StepList({ steps }: StepListProps) {
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, index) => (
        <li key={step.title}>
          <Card className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm break-keep text-muted-foreground">{step.description}</p>
            </div>
          </Card>
        </li>
      ))}
    </ol>
  );
}
