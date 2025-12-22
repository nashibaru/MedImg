// TestLogin.tsx
export default function TestLogin() {
    return (
        <div>
            <h3>Test Google Auth Methods</h3>

            <div style={{ margin: '20px' }}>
                <h4>1. Current (Complex - Might Fail)</h4>
                <button onClick={() =>
                    window.location.href = 'https://localhost:7198/api/auth/login/google?returnUrl=https://localhost:51938'
                }>
                    Test Current Flow
                </button>
            </div>

            <div style={{ margin: '20px' }}>
                <h4>2. Simple (Like Tutorial - Should Work)</h4>
                <button onClick={() =>
                    window.location.href = 'https://localhost:7198/api/sauth/google?returnUrl=https://localhost:51938'
                }>
                    Test Simple Flow
                </button>
            </div>

            <div style={{ margin: '20px' }}>
                <h4>3. Direct Google (No Backend)</h4>
                <button onClick={() => {
                    const clientId = 'YOUR_CLIENT_ID';
                    const redirectUri = encodeURIComponent(
                        window.location.origin + '/auth/google-direct'
                    );
                    window.location.href =
                        `https://accounts.google.com/o/oauth2/v2/auth?` +
                        `client_id=${clientId}&` +
                        `redirect_uri=${redirectUri}&` +
                        `response_type=token&` +
                        `scope=email%20profile&` +
                        `prompt=select_account`;
                }}>
                    Test Direct Google
                </button>
            </div>
        </div>
    );
}