import { useState, useEffect } from 'react';

export default function Login({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const images = [
    '/carousel/Slide_1.jpeg',
    '/carousel/Slide_2.jpeg',
    '/carousel/Slide_3.jpeg'
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || (isRegister ? 'Registration failed' : 'Login failed'));
      }
      
      if (isRegister) {
        // Registration successful
        setIsRegister(false);
        setError('');
        alert('Account created! Please sign in to complete your profile.');
        return;
      }

      localStorage.setItem('access_token', data.access_token);
      // Pass full response so App.jsx can store user_data (org info, role, etc.)
      onLoginSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>

    <div className="flex min-h-screen relative bg-slate-900 overflow-hidden">
      {/* Background Image Carousel */}
      <div className="absolute inset-0 z-0 hidden md:block w-[calc(100%-28rem)]">
        {images.map((img, index) => (
          <div
            key={img}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentImageIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="absolute inset-0 bg-slate-900/40 mix-blend-multiply z-10" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-slate-900/90 z-10" />
            <img
              src={img}
              alt="Background"
              className="w-full h-full object-cover object-center"
            />
          </div>
        ))}
        {/* Carousel Indicators */}
        <div className="absolute bottom-12 left-12 z-20 flex gap-3">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`w-12 h-1 transition-all ${
                index === currentImageIndex ? 'bg-blue-500' : 'bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
        {/* Overlay Text */}
        <div className="absolute top-12 left-12 z-20 max-w-xl">
          <h1 className="text-4xl font-bold text-white tracking-tight mb-4">The Expert Analyst Platform</h1>
          <p className="text-slate-300 font-mono text-sm leading-relaxed">Advanced data intelligence and reporting capabilities engineered for precision.</p>
        </div>
      </div>

      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white border-l-[5px] border-blue-500/50 shadow-[-20px_0_25px_-5px_rgba(0,0,0,0.1)] flex flex-col justify-center p-8 sm:p-12 z-50 animate-in slide-in-from-right duration-500 ease-out">
        <div className="text-left mb-8">
          <div className="flex items-center gap-3 mb-6">
            <img src="/logo.png" alt="RotriDASH Logo" className="h-10 w-auto object-contain" />
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">RotriDASH</h1>
          </div>
          <p className="text-slate-500 mt-2 font-mono text-xs">
            {isRegister ? 'Register to access the portal' : 'Enter your credentials to access the analyst portal.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-800 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block font-mono text-xs font-semibold text-slate-900 uppercase tracking-widest">
              Email Address
            </label>
            <input
              type="email"
              required
              className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900"
              placeholder="analyst@organization.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-xs font-semibold text-slate-900 uppercase tracking-widest">
              Password
            </label>
            <input
              type="password"
              required
              className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {isRegister && (
            <div className="space-y-2">
              <label className="block font-mono text-xs font-semibold text-slate-900 uppercase tracking-widest">
                Confirm Password
              </label>
              <input
                type="password"
                required
                className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 transition-colors disabled:opacity-50 mt-6 flex justify-between items-center group"
          >
            <span>{loading ? 'Processing...' : (isRegister ? 'Register' : 'Authenticate')}</span>
            <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
          </button>
        </form>

        <div className="mt-auto pt-10">
          <p className="text-sm text-slate-500">
            {isRegister ? 'Existing user?' : 'New user?'}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="ml-2 text-slate-900 hover:text-blue-600 font-medium border-b border-transparent hover:border-blue-600 transition-colors"
            >
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
