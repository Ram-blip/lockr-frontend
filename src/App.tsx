import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './pages/Landing';
import CreateSecret from './pages/CreateSecret';
import Success from './pages/Success';
import ViewSecret from './pages/ViewSecret';
import Burned from './pages/Burned';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/create" element={<CreateSecret />} />
        <Route path="/success" element={<Success />} />
        <Route path="/s/:token" element={<ViewSecret />} />
        <Route path="/burned" element={<Burned />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
