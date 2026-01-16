import React, { useState } from 'react';
import { BlogPost, Comment } from '../types';
import { useAuth } from '../context/AuthContext';
import { blogService } from '../services/blogService';
import { Send, MessageSquare, ThumbsUp, Lock, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

interface CommentSectionProps {
  post: BlogPost;
  onUpdate: () => void;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ post, onUpdate }) => {
  const { user, isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [liking, setLiking] = useState(false);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;

    setLoading(true);
    try {
      await blogService.addComment(post.id, commentText, user.username);
      setCommentText('');
      onUpdate(); // Refresh parent
    } catch (error) {
      console.error('Failed to post comment', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated || !user) return;
    setLiking(true);
    try {
      await blogService.toggleLike(post.id, user.username);
      onUpdate();
    } catch (error) {
      console.error('Like failed', error);
    } finally {
      setLiking(false);
    }
  };

  const isLiked = user ? post.likes.includes(user.username) : false;

  return (
    <div className="mt-12 border-t border-cyber-light pt-8">
      {/* Interaction Bar */}
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-display font-bold text-white flex items-center gap-2">
          <MessageSquare size={20} className="text-cyber-primary" />
          COMM_LOGS <span className="text-cyber-muted text-sm font-mono">({post.comments.length})</span>
        </h3>
        
        <button 
          onClick={handleLike}
          disabled={!isAuthenticated || liking}
          className={`flex items-center gap-2 px-4 py-2 rounded-sm border transition-all font-mono text-sm uppercase ${
            isLiked 
              ? 'bg-cyber-primary/20 border-cyber-primary text-cyber-primary' 
              : 'border-cyber-light text-cyber-muted hover:border-cyber-primary hover:text-white'
          } ${!isAuthenticated ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {liking ? <Loader2 size={16} className="animate-spin" /> : <ThumbsUp size={16} />}
          {post.likes.length} Acks
        </button>
      </div>

      {/* Comment Form */}
      <div className="mb-10">
        {isAuthenticated ? (
          <form onSubmit={handleCommentSubmit} className="flex flex-col gap-3 bg-cyber-dark/50 p-4 border border-cyber-light rounded-sm">
            <div className="flex items-center gap-2 mb-2">
               <div className="w-6 h-6 rounded-full bg-cyber-primary/20 flex items-center justify-center text-xs text-cyber-primary font-bold border border-cyber-primary/50">
                  {user?.username.charAt(0).toUpperCase()}
               </div>
               <span className="text-xs text-cyber-primary font-mono">@{user?.username} // posting as operative</span>
            </div>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Inject commentary..."
              className="w-full bg-black border border-cyber-light p-3 text-sm text-gray-300 focus:border-cyber-primary focus:outline-none transition-colors font-mono resize-y min-h-[80px]"
            />
            <div className="flex justify-end">
              <button 
                type="submit" 
                disabled={loading || !commentText.trim()}
                className="px-4 py-2 bg-cyber-light hover:bg-cyber-primary hover:text-black border border-cyber-light text-cyber-primary transition-all text-xs font-bold uppercase flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Transmit
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-cyber-black/80 border border-cyber-light p-6 text-center border-dashed">
            <Lock size={24} className="mx-auto text-cyber-muted mb-2" />
            <p className="text-cyber-muted text-sm font-mono mb-3">ENCRYPTED CHANNEL: AUTHENTICATION REQUIRED</p>
            <div className="flex justify-center gap-4">
               <Link to="/login" className="text-cyber-primary hover:underline text-sm font-bold font-mono">[ Login ]</Link>
               <Link to="/register" className="text-cyber-accent hover:underline text-sm font-bold font-mono">[ Register ]</Link>
            </div>
          </div>
        )}
      </div>

      {/* Comments List */}
      <div className="space-y-6">
        {post.comments.length === 0 ? (
          <p className="text-cyber-muted text-sm italic font-mono text-center py-4">No chatter on this frequency.</p>
        ) : (
          post.comments.map(comment => (
            <div key={comment.id} className="flex gap-4 group">
              <div className="flex-shrink-0 mt-1">
                 <div className="w-8 h-8 rounded-sm bg-cyber-light border border-cyber-light flex items-center justify-center text-cyber-muted font-bold font-mono group-hover:border-cyber-primary group-hover:text-cyber-primary transition-colors">
                   {comment.author.charAt(0).toUpperCase()}
                 </div>
              </div>
              <div className="flex-1">
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-cyber-primary font-bold text-sm font-mono">{comment.author}</span>
                  <span className="text-xs text-cyber-muted font-mono">{format(new Date(comment.createdAt), 'yyyy-MM-dd HH:mm')}</span>
                </div>
                <div className="text-gray-400 text-sm leading-relaxed border-l-2 border-cyber-light pl-3 group-hover:border-cyber-primary transition-colors">
                  {comment.content}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};