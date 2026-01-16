import React from 'react';
import { BlogPost } from '../types';
import { Link } from 'react-router-dom';
import { Calendar, User, Hash, Terminal, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

interface PostCardProps {
  post: BlogPost;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  return (
    <article className="flex flex-col bg-cyber-dark border border-cyber-light rounded-sm overflow-hidden hover:border-cyber-primary hover:shadow-[0_0_15px_rgba(34,197,94,0.15)] transition-all duration-300 group h-full relative">
      {/* Decorative scanline or border top */}
      <div className="h-1 w-full bg-cyber-light group-hover:bg-cyber-primary transition-colors duration-300" />
      
      {post.coverImage && (
        <div className="h-40 overflow-hidden relative opacity-80 group-hover:opacity-100 transition-opacity">
          <div className="absolute inset-0 bg-cyber-primary/10 mix-blend-overlay z-10"></div>
          <img 
            src={post.coverImage} 
            alt={post.title} 
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 grayscale hover:grayscale-0"
          />
        </div>
      )}
      <div className="p-5 flex-1 flex flex-col relative">
        <div className="flex flex-wrap items-center gap-2 mb-3">
           {post.tags.slice(0, 3).map((tag, idx) => (
             <span key={idx} className="bg-cyber-light/50 border border-cyber-light text-cyber-primary text-[10px] px-2 py-0.5 uppercase tracking-wider font-mono rounded-sm">
               {tag}
             </span>
           ))}
        </div>
        
        <h2 className="text-xl font-bold text-cyber-text mb-3 font-display leading-tight group-hover:text-cyber-primary transition-colors">
          <Link to={`/post/${post.id}`}>
            <span className="text-cyber-primary mr-2">&gt;</span>{post.title}
          </Link>
        </h2>
        
        <p className="text-cyber-muted mb-4 line-clamp-3 text-sm leading-relaxed font-sans border-l-2 border-cyber-light pl-3">
          {post.excerpt}
        </p>
        
        <div className="mt-auto pt-4 border-t border-cyber-light flex items-center justify-between text-xs text-gray-500 font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-cyber-muted">
              <User size={12} className="text-cyber-primary" />
              {post.author}
            </span>
            <span className="flex items-center gap-1 text-cyber-muted">
              <Calendar size={12} className="text-cyber-primary" />
              {format(new Date(post.createdAt), 'yyyy-MM-dd')}
            </span>
          </div>
          <Link to={`/post/${post.id}`} className="flex items-center gap-1 text-cyber-primary hover:text-cyber-accent font-bold uppercase tracking-wider">
            Access <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
};