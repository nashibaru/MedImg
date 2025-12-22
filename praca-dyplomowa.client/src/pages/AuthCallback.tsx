import React, { useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";

const AuthCallback: React.FC = () => {
    const { setAccessTokenFromServer } = useContext(AuthContext);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const handleAuthCallback = async () => {
            console.log("AuthCallback - URL params:", {
                accessToken: searchParams.get('accessToken'),
                expiresAt: searchParams.get('expiresAt')
            });

            // SPRAWDŹ CZY TOKEN JEST W URL (Google OAuth)
            const accessToken = searchParams.get('accessToken');
            const expiresAt = searchParams.get('expiresAt');

            if (accessToken && expiresAt) {
                console.log("Using token from URL");
                if (!accessToken || accessToken === "undefined" || !accessToken.includes(".")) {
                    console.error("Invalid token received:", accessToken);
                    navigate("/login", { replace: true });
                    return;
                }
                setAccessTokenFromServer(accessToken, expiresAt);

                localStorage.setItem('access_token', accessToken);
                localStorage.setItem('access_token_expires', expiresAt);

                navigate("/dashboard", { replace: true });
                return;
            }

            // ❌ BRAK TOKENU W URL - SPRÓBUJ REFRESH (dla normalnego logowania)
            console.log("No token in URL, trying refresh...");
            try {
                const resp = await fetch("/api/auth/refresh", {
                    method: "POST",
                    credentials: "include"
                });

                if (!resp.ok) {
                    console.error("Refresh failed:", resp.status);
                    navigate("/login");
                    return;
                }

                const data = await resp.json();
                if (!accessToken || accessToken === "undefined" || !accessToken.includes(".")) {
                    console.error("Invalid token received:", accessToken);
                    navigate("/login", { replace: true });
                    return;
                }
                setAccessTokenFromServer(data.accessToken, data.expiresAt);
                navigate("/dashboard", { replace: true });
            } catch (err) {
                console.error("AuthCallback error:", err);
                navigate("/login");
            }
        };

        handleAuthCallback();
    }, [navigate, setAccessTokenFromServer, searchParams]);

    return <div>Trwa logowanie... jeśli nic się nie dzieje — odśwież stronę.</div>;
};

export default AuthCallback;