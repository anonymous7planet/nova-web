import { cn } from '@/shared/utils/cn';
import { Badge } from './Badge';
import { Card } from './Card';

export interface StepListProps {
  /** `badge` 는 제목 옆 작은 표시 (예: 준비 중) */
  steps: readonly { title: string; description: string; badge?: string }[];
  /** `horizontal` 은 넓은 화면(md 이상)에서 가로로 늘어놓는다. 좁은 화면은 항상 세로 */
  direction?: 'vertical' | 'horizontal';
}

/**
 * 번호가 붙은 순서 목록
 *
 * @example <StepList steps={[{ title: '가입', description: '프로필을 입력합니다.' }]} />
 */
export function StepList({ steps, direction = 'vertical' }: StepListProps) {
  return (
    <ol
      className={cn('flex flex-col gap-3', direction === 'horizontal' && 'md:grid md:grid-cols-3')}
    >
      {steps.map((step, index) => (
        <li key={step.title}>
          <Card className="flex h-full items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="flex flex-wrap items-center gap-2 font-semibold">
                {step.title}
                {step.badge && <Badge variant="solid">{step.badge}</Badge>}
              </h3>
              <p className="text-sm break-keep text-muted-foreground">{step.description}</p>
            </div>
          </Card>
        </li>
      ))}
    </ol>
  );
}
