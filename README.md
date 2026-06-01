# 구글 시트 생성기

Vite + React + TypeScript로 만든 구글 시트 생성 테스트 웹사이트입니다.
버튼 클릭 → Google OAuth 로그인 → 내 Google Drive에 새 구글 시트를 생성합니다.

## Google Cloud 설정 방법

### 1. Google Cloud Console에서 새 프로젝트 생성
1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 상단 프로젝트 선택 드롭다운 → **새 프로젝트**
3. 프로젝트 이름 입력 후 생성

### 2. Google Sheets API 사용 설정
1. 왼쪽 메뉴 → **API 및 서비스** → **라이브러리**
2. "Google Sheets API" 검색 → 선택 → **사용**

### 3. OAuth 동의 화면 설정
1. **API 및 서비스** → **OAuth 동의 화면**
2. 사용자 유형: **외부(External)** 선택 → **만들기**
3. 앱 이름: 예) `HWPX 자동화 테스트`
4. 사용자 지원 이메일: 본인 이메일
5. 연락처 이메일: 본인 이메일
6. **저장 후 계속**

### 4. 테스트 사용자 추가
1. OAuth 동의 화면 → **테스트 사용자**
2. **ADD USERS** → 본인 Gmail 주소 입력 → 저장

### 5. Data Access / Scopes 추가
1. OAuth 동의 화면 → **범위 추가 또는 삭제**
2. `https://www.googleapis.com/auth/drive.file` 추가
3. 저장

### 6. OAuth Client ID 생성
1. **API 및 서비스** → **사용자 인증 정보**
2. **사용자 인증 정보 만들기** → **OAuth 클라이언트 ID**
3. 애플리케이션 유형: **웹 애플리케이션**
4. 이름 입력 (예: `시트 생성기`)
5. **승인된 JavaScript 원본**에 추가:
   ```
   http://localhost:5173
   ```
6. **만들기** → Client ID 복사

### 7. 환경 변수 설정
1. 프로젝트 루트에 `.env.local` 파일 생성:
   ```env
   VITE_GOOGLE_CLIENT_ID=복사한_Client_ID.apps.googleusercontent.com
   ```

### 8. 실행
```bash
npm install
npm run dev
```

### 9. 테스트
1. 브라우저에서 `http://localhost:5173` 열기
2. **Google 시트 생성하기** 버튼 클릭
3. Google 계정 선택 및 권한 승인
4. 내 Google Drive에 `테스트(YYYYMMDD_HHMMSS)` 시트가 생성되었는지 확인
5. 화면에 생성된 구글 시트 링크가 표시됨

## 배포 (Cloudflare Pages)
배포 후에는 Google Cloud Console의 **승인된 JavaScript 원본**에 배포 URL을 추가:
```
https://프로젝트명.pages.dev
```
