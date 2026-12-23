import { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthContext from './store/AuthContext';
import AuthForm from './components/Auth/AuthForm';
import './App.css';

function App() {
  const authCtx = useContext(AuthContext);
  const isLoggedIn = authCtx.isLoggedIn;

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={
          isLoggedIn ? (
            <div style={{ textAlign: 'center', marginTop: '5rem' }}>
              <h1>Welcome to Expense Tracker</h1>
            </div>
          ) : (
            <Navigate to="/login" />
          )
        }
        />

        <Route path="/login" element={!isLoggedIn ? <AuthForm /> : <Navigate to="/" />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default App;