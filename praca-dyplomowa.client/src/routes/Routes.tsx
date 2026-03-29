import { createBrowserRouter } from "react-router";
import App from "../App";
import LoginPage from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import AuthCallback from "../pages/AuthCallback";
import AddImages from "../pages/AddImages";
import MyContributions from "../pages/MyContributions";
import ProtectedRoute from "./ProtectedRoute";
import Settings from "../pages/Settings";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            { path: "", element: <LoginPage /> },
            { path: "auth-callback", element: <AuthCallback /> },
            { path: "images", element: <ProtectedRoute allowGuests={true}><Dashboard /></ProtectedRoute> },
            { path: "settings", element: <ProtectedRoute allowGuests={false}><Settings /></ProtectedRoute> },
            { path: "add-images", element: <ProtectedRoute allowGuests={false}><AddImages /></ProtectedRoute> },
            { path: "my-contributions", element: <ProtectedRoute allowGuests={false}><MyContributions /></ProtectedRoute> },
        ]
    }
])