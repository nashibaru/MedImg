import GoogleLoginButton from "../components/GoogleLoginButton";

export default function LoginPage() {
    return (
        <div style={{ display: "flex", minHeight: "80vh", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 420, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", borderRadius: 8 }}>
                <h2>Logowanie</h2>
                <p>Zaloguj siê przez konto Google</p>
                <GoogleLoginButton />
            </div>
        </div>
    );
}