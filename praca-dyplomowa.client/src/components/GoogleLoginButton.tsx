import GoogleButton from "react-google-button";

export default function GoogleLoginButton() {
    const onClick = () => {
        //const returnUrl = encodeURIComponent(window.location.origin + "/auth/callback");
        //window.location.href = `https://localhost:7198/api/auth/login/google?returnUrl=${returnUrl}`;
        //window.location.href = `https://localhost:7198/api/auth/login/google?returnUrl=http://localhost:5173/auth/callback`;
        //const returnUrl = encodeURIComponent('http://localhost:5173/auth/callback');
        //window.location.href = `http://localhost:5247/api/auth/login/google?returnUrl=${returnUrl}`;
        //window.location.href = `https://localhost:7198/api/auth/login/google?returnUrl=http://localhost:5173/auth/callback`;
        window.location.href = `http://localhost:5247/api/auth/login/google?returnUrl=http://localhost:5173/auth/callback`;
    };

    return <GoogleButton onClick={onClick} />;
}