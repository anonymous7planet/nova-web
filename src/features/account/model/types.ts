/**
 * 계정 관리 요청 타입 (nova-api `AccountDto`)
 */
import type { YesNo } from '@/shared/api/codes';

/** 비밀번호 변경 요청 (`PasswordChangeRequest`) */
export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}

/** 탈퇴 요청 (`WithdrawRequest`). 사유는 선택, 200자까지 */
export interface WithdrawRequest {
  password: string;
  reason: string | null;
}

/** 선택 약관 동의 변경 요청 (`AgreementsUpdateRequest`) */
export interface AgreementsUpdateRequest {
  isLocationAgreed: YesNo;
  isMarketingAgreed: YesNo;
}
