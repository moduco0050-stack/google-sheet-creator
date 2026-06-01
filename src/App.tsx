import { useState, useEffect, useCallback } from "react";

const SCOPES = "https://www.googleapis.com/auth/drive.file";
const SHEETS_API_URL = "https://sheets.googleapis.com/v4/spreadsheets";

interface State {
  status: "idle" | "authorizing" | "creating" | "success" | "error";
  sheetUrl: string | null;
  errorMessage: string | null;
}

function formatDateTime(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const h = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  return `${y}${m}${d}_${h}${min}${s}`;
}

export default function App() {
  const [state, setState] = useState<State>({
    status: "idle",
    sheetUrl: null,
    errorMessage: null,
  });
  const [tokenClient, setTokenClient] = useState<TokenClient | null>(null);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setState({
        status: "error",
        sheetUrl: null,
        errorMessage: "VITE_GOOGLE_CLIENT_ID가 .env.local에 설정되지 않았습니다.",
      });
      return;
    }

    let attempts = 0;
    const maxAttempts = 50;

    function initGoogle() {
      if (window.google?.accounts) {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: SCOPES,
          callback: (response: TokenResponse) => {
            createSheet(response.access_token);
          },
          error_callback: (error: unknown) => {
            console.error("OAuth error:", error);
            setState({
              status: "error",
              sheetUrl: null,
              errorMessage: "Google 로그인에 실패했습니다. 다시 시도해주세요.",
            });
          },
        });
        setTokenClient(client);
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(initGoogle, 200);
      } else {
        setState({
          status: "error",
          sheetUrl: null,
          errorMessage: "Google API 스크립트를 불러오지 못했습니다. 페이지를 새로고침해주세요.",
        });
      }
    }

    initGoogle();
  }, []);

  const createSheet = useCallback(async (accessToken: string) => {
    setState({ status: "creating", sheetUrl: null, errorMessage: null });

    try {
      const title = `테스트(${formatDateTime()})`;

      const response = await fetch(SHEETS_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties: { title },
          sheets: [{ properties: { title: "첫번째시트" } }],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      const data = await response.json();
      setState({
        status: "success",
        sheetUrl: data.spreadsheetUrl,
        errorMessage: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
      setState({ status: "error", sheetUrl: null, errorMessage: message });
    }
  }, []);

  function handleClick() {
    if (!tokenClient) {
      setState({
        status: "error",
        sheetUrl: null,
        errorMessage: "Google API가 아직 로드되지 않았습니다. 잠시 후 다시 시도해주세요.",
      });
      return;
    }

    setState({ status: "authorizing", sheetUrl: null, errorMessage: null });
    tokenClient.requestAccessToken();
  }

  const isLoading = state.status === "authorizing" || state.status === "creating";

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>구글 시트 생성기</h1>
        <p style={styles.subtitle}>
          버튼을 클릭하면 Google OAuth 로그인 후 내 드라이브에 새 구글 시트가 생성됩니다.
        </p>

        <button
          onClick={handleClick}
          disabled={isLoading}
          style={{
            ...styles.button,
            ...(isLoading ? styles.buttonDisabled : {}),
          }}
        >
          {isLoading ? (
            <>
              <span style={styles.spinner} />
              {state.status === "authorizing" ? "Google 로그인 중..." : "시트 생성 중..."}
            </>
          ) : (
            "Google 시트 생성하기"
          )}
        </button>

        {state.status === "success" && state.sheetUrl && (
          <div style={styles.successBox}>
            <p style={styles.successText}>시트가 생성되었습니다!</p>
            <a
              href={state.sheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.link}
            >
              {state.sheetUrl}
            </a>
          </div>
        )}

        {state.status === "error" && state.errorMessage && (
          <div style={styles.errorBox}>
            <p style={styles.errorText}>{state.errorMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    padding: "20px",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "40px",
    maxWidth: "480px",
    width: "100%",
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    textAlign: "center",
  },
  title: {
    fontSize: "24px",
    fontWeight: 700,
    margin: "0 0 8px 0",
  },
  subtitle: {
    fontSize: "14px",
    color: "#666",
    margin: "0 0 32px 0",
    lineHeight: 1.6,
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "12px 32px",
    fontSize: "16px",
    fontWeight: 600,
    color: "#fff",
    background: "#1a73e8",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  buttonDisabled: {
    background: "#93b8f2",
    cursor: "not-allowed",
  },
  spinner: {
    display: "inline-block",
    width: "16px",
    height: "16px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
    borderRadius: "50%",
    animation: "spin 0.6s linear infinite",
  },
  successBox: {
    marginTop: "24px",
    padding: "16px",
    background: "#e8f5e9",
    borderRadius: "8px",
  },
  successText: {
    color: "#2e7d32",
    fontWeight: 600,
    margin: "0 0 8px 0",
  },
  link: {
    color: "#1a73e8",
    wordBreak: "break-all",
    fontSize: "14px",
  },
  errorBox: {
    marginTop: "24px",
    padding: "16px",
    background: "#fce8e6",
    borderRadius: "8px",
  },
  errorText: {
    color: "#c5221f",
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.6,
  },
};
