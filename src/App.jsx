import { useContext, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthContext from './store/AuthContext';
import AuthForm from './components/Auth/AuthForm';
import Profile from './pages/Profile';
import './App.css';
import CompleteProfile from './components/CompleteProfile';

function App() {
  const authCtx = useContext(AuthContext);
  const isLoggedIn = authCtx.isLoggedIn;
  const [isProfileComplete, setIsProfileComplete] = useState(false);

  return (
    <div className="app">
      <Routes>
        <Route
          path="/"
          element={
            isLoggedIn ? (
              isProfileComplete ? (
                <div style={{ textAlign: 'center', marginTop: '5rem' }}>
                  <h1>Welcome to Expense Tracker</h1>
                </div>
              ) : (<CompleteProfile />)) : (<Navigate to="/login" />)
          }
        />

        <Route
          path="/profile"
          element={
            isLoggedIn ? (<Profile onComplete={() => setIsProfileComplete(true)} />) : (<Navigate to="/login" />)
          }
        />

        <Route path="/login" element={!isLoggedIn ? <AuthForm /> : <Navigate to="/" />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default App;