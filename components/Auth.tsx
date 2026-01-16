import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User, Terminal, Loader2, AlertTriangle } from 'lucide-react';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    try {
      await login(username);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Authentication Failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 border border-cyber-light bg-cyber-dark relative rounded-sm shadow-[0_0_20px_rgba(0,0,0,0.5)]">
       <div className="absolute top-0 left-0 w-full h-1 bg-cyber-primary"></div>
       <div className="flex justify-center mb-6">
         <div className="p-3 bg-cyber-primary/10 rounded-full border border-cyber-primary">
            <Lock size={32} className="text-cyber-primary" />
         </div>
       </div>
       
       <h2 className="text-2xl font-bold text-center text-white font-display mb-1">SYSTEM ACCESS</h2>
       <p className="text-center text-cyber-muted text-xs font-mono mb-8">ENTER CREDENTIALS TO ESTABLISH SESSION</p>

       {error && (
         <div className="mb-4 p-3 bg-red-900/20 border border-red-500/50 text-red-400 text-xs font-mono flex items-center gap-2">
           <AlertTriangle size={14} />
           {error}
         </div>
       )}

       <form onSubmit={handleSubmit} className="space-y-4">
         <div className="relative">
           <User className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-muted" size={16} />
           <input
             type="text"
             value={username}
             onChange={(e) => setUsername(e.target.value)}
             className="w-full pl-10 pr-4 py-3 bg-cyber-black border border-cyber-light text-white font-mono focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all placeholder-gray-700"
             placeholder="Username"
           />
         </div>
         <button
           type="submit"
           disabled={isLoading}
           className="w-full py-3 bg-cyber-primary/90 hover:bg-cyber-primary text-black font-bold uppercase tracking-wider transition-all flex justify-center items-center gap-2 font-display"
         >
           {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'Authenticate'}
         </button>
       </form>
       
       <div className="mt-6 text-center">
         <p className="text-cyber-muted text-xs">New Agent?</p>
         <button onClick={() => navigate('/register')} className="text-cyber-primary text-sm hover:underline font-mono mt-1">
           &gt; Initialize_Registration
         </button>
       </div>
    </div>
  );
};

export const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    try {
      await register(username);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration Failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 border border-cyber-light bg-cyber-dark relative rounded-sm shadow-[0_0_20px_rgba(0,0,0,0.5)]">
       <div className="absolute top-0 left-0 w-full h-1 bg-cyber-accent"></div>
       <div className="flex justify-center mb-6">
         <div className="p-3 bg-cyber-accent/10 rounded-full border border-cyber-accent">
            <Terminal size={32} className="text-cyber-accent" />
         </div>
       </div>
       
       <h2 className="text-2xl font-bold text-center text-white font-display mb-1">CREATE IDENTITY</h2>
       <p className="text-center text-cyber-muted text-xs font-mono mb-8">REGISTER NEW OPERATIVE PROFILE</p>

       {error && (
         <div className="mb-4 p-3 bg-red-900/20 border border-red-500/50 text-red-400 text-xs font-mono flex items-center gap-2">
           <AlertTriangle size={14} />
           {error}
         </div>
       )}

       <form onSubmit={handleSubmit} className="space-y-4">
         <div className="relative">
           <User className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-muted" size={16} />
           <input
             type="text"
             value={username}
             onChange={(e) => setUsername(e.target.value)}
             className="w-full pl-10 pr-4 py-3 bg-cyber-black border border-cyber-light text-white font-mono focus:border-cyber-accent focus:ring-1 focus:ring-cyber-accent outline-none transition-all placeholder-gray-700"
             placeholder="Desired Handle"
           />
         </div>
         <button
           type="submit"
           disabled={isLoading}
           className="w-full py-3 bg-cyber-accent/90 hover:bg-cyber-accent text-black font-bold uppercase tracking-wider transition-all flex justify-center items-center gap-2 font-display"
         >
           {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'Register_Agent'}
         </button>
       </form>
       
       <div className="mt-6 text-center">
         <p className="text-cyber-muted text-xs">Already Authorized?</p>
         <button onClick={() => navigate('/login')} className="text-cyber-accent text-sm hover:underline font-mono mt-1">
           &gt; Return_To_Login
         </button>
       </div>
    </div>
  );
};