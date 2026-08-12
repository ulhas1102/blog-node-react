import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Login from './pages/public/Login';
import ProtectedRoute from './components/common/ProtectedRoute';
import Dashboard from './pages/admin/Dashboard';
import CreatePost from './pages/admin/CreatePost';
import "./assets/global.css"
import "./assets/theme.css"
import ManagePosts from './pages/admin/ManagePosts';
import PostView from './pages/admin/PostView';
import Home from './pages/admin/Home';
import ManageTags from './pages/admin/ManageTags';
import Profile from './pages/admin/Profile';
import Media from './pages/admin/Media';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          {/* Automatically redirect the root URL to the login page */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute adminOnly={true} />}>
            <Route path="/admin/dashboard" element={<Dashboard />}>
              <Route index element={<Home />} />
              <Route path="post/:id" element={<PostView />} />
              <Route path="create" element={<CreatePost />} />
              <Route path="posts" element={<ManagePosts />} />
              <Route path="edit/:id" element={<CreatePost />} />
              <Route path="categories" element={<ManageTags />} />
              <Route path="settings" element={<Profile />} />
              <Route path="media" element={<Media />} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;