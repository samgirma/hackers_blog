import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useParams, useNavigate, Navigate } from 'react-router-dom';
import { blogService } from './services/blogService';
import { BlogPost, BlogPostInput } from './types';
import { PostCard } from './components/PostCard';
import { PostEditor } from './components/PostEditor';
import { Login, Register } from './components/Auth';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CommentSection } from './components/CommentSection';
import { Terminal, Code, Search, PenTool, Loader2, ArrowLeft, Shield, Cpu, User, LogOut, LogIn } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';

// --- Protected Route Wrapper ---
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return <div className="p-10 text-center text-cyber-primary font-mono"><Loader2 className="animate-spin inline mr-2"/> VERIFYING CREDENTIALS...</div>;
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// --- Home Page Component ---
const HomePage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const data = await blogService.getAllPosts();
      setPosts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-cyber-light pb-6">
        <div>
          <h1 className="text-4xl md:text-6xl font-bold text-cyber-text font-display mb-2 tracking-tighter">
            0x<span className="text-cyber-primary">LOGS</span>
          </h1>
          <p className="text-cyber-muted font-mono text-sm md:text-base border-l-2 border-cyber-primary pl-3 mt-4">
             // SYSTEM STATUS: ONLINE<br/>
             // REPO: CTF_WRITEUPS && EXPLOIT_DB
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-muted group-focus-within:text-cyber-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="grep 'exploit'..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-cyber-black border border-cyber-light text-cyber-primary focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none w-64 transition-all font-mono text-sm"
            />
          </div>
          <Link 
            to="/create" 
            className="flex items-center gap-2 bg-cyber-primary/10 border border-cyber-primary text-cyber-primary px-5 py-2 hover:bg-cyber-primary hover:text-black transition-all font-bold shadow-[0_0_10px_rgba(34,197,94,0.1)] hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] font-mono uppercase text-sm"
          >
            <PenTool size={16} />
            init_writeup
          </Link>
        </div>
      </div>
      
      {/* Mobile Search */}
      <div className="md:hidden mb-8 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
        <input 
          type="text" 
          placeholder="grep search..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 pr-4 py-3 bg-cyber-black border border-cyber-light text-white w-full font-mono focus:border-cyber-primary outline-none"
        />
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-20 text-cyber-primary">
          <Loader2 className="animate-spin mb-4" size={40} />
          <p className="font-mono text-sm animate-pulse">ESTABLISHING CONNECTION...</p>
        </div>
      ) : (
        <>
          {filteredPosts.length === 0 ? (
            <div className="text-center py-20 text-cyber-muted border border-dashed border-cyber-light rounded-sm">
              <p className="text-lg font-mono">No vectors found matching query.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// --- Post Detail Page Component ---
const PostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPost = () => {
    if (id) {
      blogService.getPostById(id)
        .then(data => {
          if (!data) navigate('/');
          setPost(data || null);
        })
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    fetchPost();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (confirm('CONFIRM DELETION: This action cannot be undone. Proceed?')) {
      if (id) await blogService.deletePost(id);
      navigate('/');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-cyber-dark text-cyber-primary">
      <Loader2 className="animate-spin" size={40} />
    </div>
  );
  
  if (!post) return null;

  const isAuthor = user && user.username === post.author;

  return (
    <article className="max-w-4xl mx-auto px-4 py-10">
      <Link to="/" className="inline-flex items-center text-cyber-muted hover:text-cyber-primary mb-8 transition-colors font-mono text-sm group">
        <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> ./return_home
      </Link>
      
      {post.coverImage && (
        <div className="w-full h-64 md:h-96 overflow-hidden mb-10 border-y border-cyber-light relative">
          <div className="absolute inset-0 bg-green-500/10 mix-blend-overlay"></div>
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover grayscale opacity-80" />
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-cyber-primary to-transparent"></div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-6">
        {post.tags.map(tag => (
          <span key={tag} className="px-3 py-1 bg-cyber-light border border-cyber-light text-cyber-primary text-xs font-bold uppercase tracking-wider font-mono">
            #{tag}
          </span>
        ))}
      </div>

      <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 font-display leading-tight">{post.title}</h1>

      <div className="flex flex-col md:flex-row md:items-center justify-between border-y border-cyber-light py-4 mb-8 bg-cyber-black/50">
        <div className="flex items-center gap-4 mb-4 md:mb-0 px-4">
          <div className="w-10 h-10 bg-cyber-light rounded-sm flex items-center justify-center text-cyber-primary font-bold border border-cyber-primary/30">
            {post.author.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-bold text-cyber-primary font-mono uppercase">{post.author}</p>
            <p className="text-xs text-cyber-muted font-mono">{format(new Date(post.createdAt), 'yyyy-MM-dd HH:mm:ss')}</p>
          </div>
        </div>
        
        {isAuthor && (
          <div className="flex gap-2 px-4">
             <Link 
               to={`/edit/${post.id}`} 
               className="px-4 py-2 text-xs font-bold text-cyber-text border border-cyber-light hover:border-cyber-primary hover:text-cyber-primary transition-all font-mono uppercase"
             >
               [ Edit_Log ]
             </Link>
             <button 
               onClick={handleDelete}
               className="px-4 py-2 text-xs font-bold text-cyber-danger border border-cyber-danger/30 hover:bg-cyber-danger/10 transition-all font-mono uppercase"
             >
               [ Purge ]
             </button>
          </div>
        )}
      </div>

      <div className="prose prose-invert prose-lg max-w-none 
          prose-headings:font-display prose-headings:text-cyber-primary
          prose-p:text-gray-300 prose-p:font-sans
          prose-a:text-cyber-accent prose-a:no-underline hover:prose-a:underline
          prose-pre:bg-cyber-black prose-pre:border prose-pre:border-cyber-light
          prose-code:text-cyber-accent prose-code:font-mono prose-code:bg-cyber-light/20 prose-code:px-1 prose-code:py-0.5 prose-code:rounded-sm
          prose-img:rounded-sm prose-img:border prose-img:border-cyber-light">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      <CommentSection post={post} onUpdate={fetchPost} />
    </article>
  );
};

// --- Create/Edit Wrappers ---
const CreatePostPage: React.FC = () => {
  const { user } = useAuth();
  const handleSave = async (data: BlogPostInput) => {
    // Override author with currently logged in user
    await blogService.createPost({ ...data, author: user?.username || 'anon' });
  };
  return <PostEditor onSave={handleSave} />;
};

const EditPostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      blogService.getPostById(id).then(data => {
        setPost(data);
        setLoading(false);
      });
    }
  }, [id]);

  const handleSave = async (data: BlogPostInput) => {
    if (id) await blogService.updatePost(id, data);
  };

  if (loading) return <div className="p-8 text-center text-cyber-primary font-mono">LOADING DATA...</div>;
  if (!post) return <div className="p-8 text-center text-cyber-danger font-mono">ERROR: FILE NOT FOUND</div>;
  
  // Basic authorization check for edit
  if (user?.username !== post.author) {
      return (
          <div className="p-10 text-center border border-red-500/50 bg-red-900/10 text-red-500 font-mono mt-10 mx-auto max-w-lg">
              <Shield size={48} className="mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">ACCESS_DENIED</h2>
              <p>You do not have write permissions for this sector.</p>
              <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all uppercase text-sm">Return Home</button>
          </div>
      )
  }

  return <PostEditor initialData={post} onSave={handleSave} />;
};


// --- Layout & Main App ---
const LayoutComponent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
      logout();
      navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col font-sans bg-cyber-black text-gray-300 bg-[linear-gradient(rgba(18,18,18,0.9),rgba(18,18,18,0.9)),url('https://grainy-gradients.vercel.app/noise.svg')] bg-fixed">
      {/* Matrix-like top border */}
      <div className="h-1 w-full bg-gradient-to-r from-green-900 via-green-500 to-green-900"></div>
      
      <nav className="border-b border-cyber-light sticky top-0 z-50 bg-cyber-dark/90 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight group">
            <div className="p-1.5 bg-cyber-primary/10 border border-cyber-primary rounded-sm group-hover:bg-cyber-primary group-hover:text-black transition-colors">
               <Terminal size={20} className="text-cyber-primary group-hover:text-black" />
            </div>
            <span className="font-display text-white">0x<span className="text-cyber-primary">SHELL</span></span>
          </Link>
          
          <div className="flex items-center gap-6 text-sm font-medium font-mono">
             <div className="hidden md:flex items-center gap-6 text-cyber-muted">
                <Link to="/" className="hover:text-cyber-primary transition-colors hover:underline decoration-cyber-primary underline-offset-4">/home</Link>
                {isAuthenticated && (
                   <Link to="/create" className="hover:text-cyber-primary transition-colors hover:underline decoration-cyber-primary underline-offset-4">/write</Link>
                )}
             </div>

             {isAuthenticated ? (
               <div className="flex items-center gap-4 border-l border-cyber-light pl-6">
                 <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-cyber-primary font-bold">{user?.username}</span>
                 </div>
                 <button 
                   onClick={handleLogout}
                   className="text-cyber-muted hover:text-red-400 transition-colors"
                   title="Terminate Session"
                 >
                   <LogOut size={18} />
                 </button>
               </div>
             ) : (
               <div className="flex items-center gap-3 border-l border-cyber-light pl-6">
                  <Link to="/login" className="flex items-center gap-1 text-cyber-muted hover:text-cyber-primary transition-colors">
                    <LogIn size={16} /> Login
                  </Link>
                  <Link to="/register" className="hidden md:block px-3 py-1 border border-cyber-primary text-cyber-primary text-xs hover:bg-cyber-primary hover:text-black transition-all">
                    REGISTER
                  </Link>
               </div>
             )}
          </div>
        </div>
      </nav>
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-cyber-light py-8 mt-12 bg-cyber-dark text-center">
        <div className="container mx-auto px-4">
           <div className="flex justify-center items-center gap-2 mb-4 text-cyber-primary opacity-50">
             <Code size={16} />
             <Shield size={16} />
             <Cpu size={16} />
           </div>
          <p className="text-cyber-muted text-xs font-mono">
            © {new Date().getFullYear()} 0xShell Security Research.<br/>
            Running on Reactv18 // Gemini_AI Neural Backend
          </p>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <LayoutComponent>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/post/:id" element={<PostPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/create" element={
              <ProtectedRoute>
                <CreatePostPage />
              </ProtectedRoute>
            } />
            
            <Route path="/edit/:id" element={
              <ProtectedRoute>
                <EditPostPage />
              </ProtectedRoute>
            } />
          </Routes>
        </LayoutComponent>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;