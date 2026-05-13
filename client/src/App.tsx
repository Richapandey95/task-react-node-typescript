import React, { useState } from 'react';
import LoginForm from './components/LoginForm';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import { Student } from './utils/api';
import './App.css';

type View = 'login' | 'register' | 'dashboard';

const App: React.FC = () => {
  const [view, setView] = useState<View>('login');
  const [loggedInStudent, setLoggedInStudent] = useState<Student | null>(null);
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleLoginSuccess = (student: Student) => {
    setLoggedInStudent(student);
    setView('dashboard');
  };

  const handleFormSuccess = () => {
    setShowStudentForm(false);
    setEditStudent(null);
    setRefreshTrigger(t => t + 1);
  };

  const handleEdit = (student: Student) => {
    setEditStudent(student);
    setShowStudentForm(true);
  };

  const handleLogout = () => {
    setLoggedInStudent(null);
    setView('login');
    setShowStudentForm(false);
    setEditStudent(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo">🔐 SecureEdu</div>
          <div className="header-subtitle">2-Level AES Encrypted Student Management</div>
        </div>
        {view === 'dashboard' && loggedInStudent && (
          <div className="header-right">
            <span className="user-info">👤 {loggedInStudent.fullName}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        )}
      </header>

      <main className="app-main">
        {view === 'login' && (
          <div className="center-wrapper">
            <LoginForm
              onLoginSuccess={handleLoginSuccess}
              onSwitchToRegister={() => setView('register')}
            />
          </div>
        )}

        {view === 'register' && (
          <div className="center-wrapper">
            <StudentForm
              onSuccess={() => setView('login')}
              onCancel={() => setView('login')}
            />
          </div>
        )}

        {view === 'dashboard' && (
          <div className="dashboard">
            <div className="dashboard-actions">
              <div className="encryption-info">
                <span className="shield">🛡️</span>
                <span>All data is encrypted with <strong>2-level AES</strong> before storage</span>
              </div>
              {!showStudentForm && (
                <button className="btn-primary" onClick={() => { setEditStudent(null); setShowStudentForm(true); }}>
                  + Add New Student
                </button>
              )}
            </div>

            {showStudentForm && (
              <StudentForm
                onSuccess={handleFormSuccess}
                onCancel={() => { setShowStudentForm(false); setEditStudent(null); }}
                editStudent={editStudent}
              />
            )}

            <StudentList
              onEdit={handleEdit}
              refreshTrigger={refreshTrigger}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
