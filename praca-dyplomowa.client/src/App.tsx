import './App.css';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ThemeWrapper from './components/theme/ThemeWrapper';
import Navbar from './components/navbar/Navbar';
import { Outlet } from 'react-router';

function App() {
    return (
        <ThemeProvider >
            <ThemeWrapper>
                <AuthProvider>
                   <Navbar />
                   <Outlet />
                </AuthProvider>
            </ThemeWrapper>
        </ThemeProvider>
    );
}

export default App;