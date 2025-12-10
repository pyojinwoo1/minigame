# AWS SES를 사용한 이메일 자동 전송 설정 가이드

## 1. AWS SES란?
Amazon Simple Email Service (SES)는 이메일을 안전하고 저렴하게 전송할 수 있는 클라우드 이메일 서비스입니다.

## 2. AWS SES 설정 단계

### 2.1 AWS 계정 및 IAM 사용자 생성
1. AWS 콘솔에 로그인 (https://aws.amazon.com)
2. IAM 서비스로 이동
3. 새 사용자 생성:
   - 사용자 이름: `ses-email-sender`
   - 액세스 유형: 프로그래밍 방식 액세스
   - 권한: `AmazonSESFullAccess` 정책 연결
4. 액세스 키 ID와 비밀 액세스 키를 안전하게 저장 (나중에 환경 변수로 사용)

### 2.2 이메일 주소/도메인 인증
**옵션 A: 이메일 주소 인증 (개발/테스트용)**
1. SES 콘솔 → Verified identities → Create identity
2. "Email address" 선택
3. 발신용 이메일 주소 입력 (예: noreply@yourcompany.com)
4. 해당 이메일로 인증 링크 클릭

**옵션 B: 도메인 인증 (프로덕션용 - 권장)**
1. SES 콘솔 → Verified identities → Create identity
2. "Domain" 선택
3. 도메인 입력 (예: yourcompany.com)
4. DNS 레코드 추가 (TXT, CNAME 등)
5. 인증 완료 대기

### 2.3 샌드박스 모드 해제 (프로덕션용)
- 기본적으로 SES는 샌드박스 모드로 시작
- 샌드박스 모드에서는 인증된 이메일/도메인으로만 전송 가능
- 프로덕션에서 모든 이메일로 전송하려면:
  1. SES 콘솔 → Account dashboard
  2. "Request production access" 클릭
  3. 사용 사례 작성 및 제출
  4. 승인 대기 (보통 24시간 이내)

### 2.4 리전 선택
- SES는 리전별로 관리됩니다
- 가장 가까운 리전 선택 (예: ap-northeast-2 - 서울)
- 리전을 선택하면 해당 리전의 엔드포인트를 사용해야 합니다

## 3. 비용
- 첫 62,000개 이메일/월: 무료 (인터넷으로 전송)
- 이후: $0.10 per 1,000 emails
- 매우 저렴한 비용으로 대량 이메일 전송 가능

## 4. 보안 주의사항
- **절대** 액세스 키를 코드에 하드코딩하지 마세요
- 환경 변수나 AWS Secrets Manager 사용
- IAM 사용자에게 최소 권한만 부여
- 정기적으로 액세스 키 로테이션

## 5. 다음 단계
설정이 완료되면 백엔드 코드에서 AWS SDK를 사용하여 이메일을 전송할 수 있습니다.
