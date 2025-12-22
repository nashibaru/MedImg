import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

interface UserData {
    id: string;
    displayName: string;
    pictureUrl?: string;
    email: string;
    locale: string;
}

const Dashboard: React.FC = () => {
    const { clearAuth } = useContext(AuthContext);
    const { accessToken } = localStorage.getItem('access_token') ? { accessToken: localStorage.getItem('access_token') } : useContext(AuthContext);
    const navigate = useNavigate();
    const [user, setUser] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        console.log("Dashboard - accessToken:", accessToken);
        console.log("Dashboard - localStorage access_token:", localStorage.getItem('access_token'));

        if (!accessToken) {
            console.log("No accessToken in context, redirecting to login");
            navigate("/login");
            return;
        }

        const fetchUserData = async () => {
            try {
                setError(null);

                // ✅ SPRAWDŹ CZY TOKEN JEST POPRAWNY
                if (!accessToken || accessToken === "undefined" || !accessToken.includes(".")) {
                    console.error("Invalid access token:", accessToken);
                    setError("Invalid authentication token");
                    clearAuth();
                    navigate("/login");
                    return;
                }

                console.log("Fetching user data with token:", accessToken.substring(0, 20) + "...");

                // ✅ UŻYJ fetch Z credentials: 'include' (cookie)
                const response = await fetch("http://localhost:5247/api/auth/me", {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${accessToken}`,
                        "Content-Type": "application/json"
                    },
                    credentials: "include" // Ważne dla cookies!
                });

                console.log("Response status:", response.status);
                console.log("Response headers:", response.headers);

                if (!response.ok) {
                    if (response.status === 401) {
                        // Token wygasł, spróbuj refresh
                        try {
                            console.log("Token expired, trying refresh...");
                            const refreshResponse = await fetch("http://localhost:5247/api/auth/refresh", {
                                method: "POST",
                                credentials: "include"
                            });

                            if (refreshResponse.ok) {
                                const data = await refreshResponse.json();
                                console.log("Refresh successful, new token:", data.accessToken?.substring(0, 20) + "...");

                                // Zapisz nowy token
                                localStorage.setItem('access_token', data.accessToken);
                                localStorage.setItem('access_token_expires', data.expiresAt);

                                // Ponów żądanie
                                window.location.reload();
                                return;
                            } else {
                                throw new Error("Refresh failed");
                            }
                        } catch (refreshError) {
                            console.error("Refresh error:", refreshError);
                            clearAuth();
                            navigate("/login");
                            return;
                        }
                    }

                    const errorText = await response.text();
                    console.error("API error response:", errorText);
                    throw new Error(`Failed to fetch user: ${response.status} - ${errorText}`);
                }

                const userData: UserData = await response.json();
                console.log("User data received:", userData);
                setUser(userData);
            } catch (error) {
                console.error("Error fetching user data:", error);
                setError(error instanceof Error ? error.message : "Unknown error");

                // Jeśli błąd 401, wyloguj
                if (error instanceof Error && error.message.includes("401")) {
                    clearAuth();
                    navigate("/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [accessToken, navigate, clearAuth]);

    // ✅ ALTERNATYWNIE: Spróbuj endpoint /api/test/me (bez autoryzacji)
    const testEndpoint = async () => {
        try {
            const response = await fetch("http://localhost:5247/api/test/me", {
                credentials: "include"
            });
            const data = await response.json();
            console.log("Test endpoint response:", data);
        } catch (error) {
            console.error("Test endpoint error:", error);
        }
    };

    // ✅ TEST: Dodaj przycisk do testowania
    useEffect(() => {
        testEndpoint();
    }, []);

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                flexDirection: 'column',
                gap: '20px'
            }}>
                <div>Ładowanie danych użytkownika...</div>
                <button onClick={testEndpoint} style={{ padding: '10px 20px' }}>
                    Testuj endpoint
                </button>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: 32 }}>
                <h1>Error</h1>
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>Odśwież</button>
                <button onClick={() => {
                    clearAuth();
                    navigate("/login");
                }}>Wróć do logowania</button>
            </div>
        );
    }

    const handleLogout = async () => {
        try {
            await fetch("http://localhost:5247/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
        } catch (err) {
            console.error("Logout error", err);
        } finally {
            clearAuth();
            navigate("/login");
        }
    };

if (loading) {
    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh'
        }}>
            <div>Ładowanie danych użytkownika...</div>
        </div>
    );
}

return (
    <div style={{ padding: 32 }}>
        <header
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 32,
                paddingBottom: 16,
                borderBottom: "1px solid #e0e0e0"
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <h1>Dashboard</h1>
                {user && (
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {user.pictureUrl && (
                            <img
                                src={user.pictureUrl}
                                alt={user.displayName}
                                style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: "50%",
                                    border: "2px solid #1976d2"
                                }}
                            />
                        )}
                        <div>
                            <div style={{ fontWeight: 600, fontSize: 16 }}>
                                {user.displayName}
                            </div>
                            <div style={{ fontSize: 14, color: "#666" }}>
                                {user.email}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <button
                onClick={handleLogout}
                style={{
                    padding: "8px 16px",
                    borderRadius: 6,
                    border: "none",
                    background: "#d32f2f",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: 500,
                    transition: "background-color 0.2s"
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#b71c1c"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#d32f2f"}
            >
                Wyloguj się
            </button>
        </header>

        <section>
            <div style={{
                backgroundColor: "#f5f5f5",
                padding: 24,
                borderRadius: 8,
                marginBottom: 24
            }}>
                <h2 style={{ marginTop: 0 }}>Witaj, {user?.email}!</h2>
                <p>Jesteś zalogowany w systemie autoryzacji.</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
                <div style={{
                    border: "1px solid #e0e0e0",
                    borderRadius: 8,
                    padding: 20,
                    backgroundColor: "white"
                }}>
                    <h3>Twoje dane</h3>
                    <ul style={{ listStyle: "none", padding: 0 }}>
                        <li style={{ marginBottom: 8 }}><strong>Email:</strong> {user?.email}</li>
                        <li><strong>Nazwa użytkownika:</strong> {user?.displayName}</li>
                    </ul>
                </div>

                <div style={{
                    border: "1px solid #e0e0e0",
                    borderRadius: 8,
                    padding: 20,
                    backgroundColor: "white"
                }}>
                    <h3>Szybkie akcje</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <button style={{
                            padding: "12px",
                            border: "1px solid #1976d2",
                            borderRadius: 6,
                            background: "white",
                            color: "#1976d2",
                            cursor: "pointer"
                        }}>
                            Edytuj profil
                        </button>
                        <button style={{
                            padding: "12px",
                            border: "1px solid #4caf50",
                            borderRadius: 6,
                            background: "white",
                            color: "#4caf50",
                            cursor: "pointer"
                        }}>
                            Zmień hasło
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: 32 }}>
                <h3>Statystyki</h3>
                <div style={{ display: "flex", gap: 24 }}>
                    <div style={{
                        padding: 20,
                        border: "1px solid #e0e0e0",
                        borderRadius: 8,
                        flex: 1,
                        textAlign: "center"
                    }}>
                        <div style={{ fontSize: 24, fontWeight: "bold", color: "#1976d2" }}>0</div>
                        <div>Zalogowań dzisiaj</div>
                    </div>
                    <div style={{
                        padding: 20,
                        border: "1px solid #e0e0e0",
                        borderRadius: 8,
                        flex: 1,
                        textAlign: "center"
                    }}>
                        <div style={{ fontSize: 24, fontWeight: "bold", color: "#4caf50" }}>1</div>
                        <div>Aktywnych sesji</div>
                    </div>
                </div>
            </div>
        </section>
    </div>
);
};

export default Dashboard;