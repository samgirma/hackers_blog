import React, { useState, useEffect } from 'react';
import { BlogPost, BlogPostInput, AIActionType } from '../types';
import { geminiService } from '../services/geminiService';
import { Save, Bot, ArrowLeft, Loader2, Cpu, Tag, Terminal } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface PostEditorProps {
  initialData?: BlogPost;
  onSave: (data: BlogPostInput) => Promise<void>;
}

export const PostEditor: React.FC<PostEditorProps> = ({ initialData, onSave }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [formData, setFormData] = useState<BlogPostInput>({
    title: '',
    content: '',
    excerpt: '',
    author: 'root',
    tags: [],
    coverImage: ''
  });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        content: initialData.content,
        excerpt: initialData.excerpt,
        author: initialData.author,
        tags: initialData.tags,
        coverImage: initialData.coverImage
      });
      setTagInput(initialData.tags.join(', '));
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTagChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagInput(e.target.value);
    setFormData(prev => ({ 
      ...prev, 
      tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(formData);
      navigate('/');
    } catch (error) {
      console.error('Failed to save post', error);
      alert('Failed to save post');
    } finally {
      setLoading(false);
    }
  };

  const handleAIAction = async (action: AIActionType) => {
    setAiLoading(action);
    try {
      let result = '';
      if (action === AIActionType.FIX_GRAMMAR) {
        if (!formData.content) return;
        result = await geminiService.generateContent(formData.content, action);
        setFormData(prev => ({ ...prev, content: result }));
      } else if (action === AIActionType.SUMMARIZE) {
        if (!formData.content) return;
        result = await geminiService.generateContent(formData.content, action);
        setFormData(prev => ({ ...prev, excerpt: result }));
      } else if (action === AIActionType.GENERATE_TAGS) {
        if (!formData.content) return;
        result = await geminiService.generateContent('', action, formData.content);
        const tags = result.replace(/Tags: /i, '').split(',').map(t => t.trim());
        setTagInput(tags.join(', '));
        setFormData(prev => ({ ...prev, tags }));
      } else if (action === AIActionType.EXPAND) {
        if (!formData.content) return;
        result = await geminiService.generateContent(formData.content, action);
        setFormData(prev => ({ ...prev, content: result }));
      }
    } catch (err) {
      console.error(err);
      alert('AI Generation failed. Check API Key.');
    } finally {
      setAiLoading(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 text-cyber-text">
      <div className="mb-6 flex items-center justify-between border-b border-cyber-light pb-4">
        <Link to="/" className="flex items-center text-cyber-muted hover:text-cyber-primary transition-colors font-mono text-sm">
          <ArrowLeft size={16} className="mr-2" /> ./cd back
        </Link>
        <h1 className="text-2xl font-bold text-cyber-primary font-display tracking-wider">
          {initialData ? 'EDIT_PROTOCOL' : 'INIT_NEW_WRITEUP'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 font-mono">
        <div className="bg-cyber-dark border border-cyber-light p-6 space-y-6 relative rounded-sm">
           {/* Decorative elements */}
           <div className="absolute top-0 right-0 p-2 text-xs text-cyber-muted opacity-30">
              SYS_WRITE_ACCESS: GRANTED
           </div>
          
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-cyber-primary uppercase tracking-widest mb-2">Target / Title</label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-cyber-black border border-cyber-light text-white focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all font-display text-lg placeholder-gray-700"
              placeholder="e.g. Exploit Walkthrough: EternalBlue"
            />
          </div>

          {/* Author & Image URL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-cyber-primary uppercase tracking-widest mb-2">Agent ID (Author)</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-cyber-black border border-cyber-light text-cyber-text focus:border-cyber-primary outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-cyber-primary uppercase tracking-widest mb-2">Asset URL (Cover Image)</label>
              <input
                type="url"
                name="coverImage"
                value={formData.coverImage || ''}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full px-4 py-2 bg-cyber-black border border-cyber-light text-cyber-text focus:border-cyber-primary outline-none transition-all"
              />
            </div>
          </div>

          {/* Content Area */}
          <div>
             <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-cyber-primary uppercase tracking-widest">Main Payload (Content)</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAIAction(AIActionType.EXPAND)}
                    disabled={!!aiLoading || !formData.content}
                    className="flex items-center gap-1 text-[10px] px-3 py-1 bg-cyber-light text-cyber-accent hover:bg-gray-800 border border-cyber-light transition-colors disabled:opacity-30 font-bold uppercase"
                  >
                    {aiLoading === AIActionType.EXPAND ? <Loader2 size={12} className="animate-spin" /> : <Cpu size={12} />}
                    Expand_Vector
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAIAction(AIActionType.FIX_GRAMMAR)}
                    disabled={!!aiLoading || !formData.content}
                    className="flex items-center gap-1 text-[10px] px-3 py-1 bg-cyber-light text-cyber-primary hover:bg-gray-800 border border-cyber-light transition-colors disabled:opacity-30 font-bold uppercase"
                  >
                    {aiLoading === AIActionType.FIX_GRAMMAR ? <Loader2 size={12} className="animate-spin" /> : <Bot size={12} />}
                    Debug_Syntax
                  </button>
                </div>
             </div>
            <textarea
              name="content"
              required
              rows={15}
              value={formData.content}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-cyber-black border border-cyber-light text-gray-300 focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary outline-none transition-all font-mono text-sm leading-relaxed"
              placeholder="Inject your writeup here. Markdown supported."
            />
          </div>

          {/* Excerpt */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-cyber-primary uppercase tracking-widest">Mission Brief (Excerpt)</label>
              <button
                type="button"
                onClick={() => handleAIAction(AIActionType.SUMMARIZE)}
                disabled={!!aiLoading || !formData.content}
                className="flex items-center gap-1 text-[10px] px-3 py-1 bg-cyber-light text-yellow-400 hover:bg-gray-800 border border-cyber-light transition-colors disabled:opacity-30 font-bold uppercase"
              >
                 {aiLoading === AIActionType.SUMMARIZE ? <Loader2 size={12} className="animate-spin" /> : <Terminal size={12} />}
                 Gen_Brief
              </button>
            </div>
            <textarea
              name="excerpt"
              rows={3}
              value={formData.excerpt}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-cyber-black border border-cyber-light text-cyber-text focus:border-cyber-primary outline-none transition-all"
              placeholder="Short abstract..."
            />
          </div>

          {/* Tags */}
          <div>
             <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-cyber-primary uppercase tracking-widest">Metadata Tags</label>
              <button
                type="button"
                onClick={() => handleAIAction(AIActionType.GENERATE_TAGS)}
                disabled={!!aiLoading || !formData.content}
                className="flex items-center gap-1 text-[10px] px-3 py-1 bg-cyber-light text-blue-400 hover:bg-gray-800 border border-cyber-light transition-colors disabled:opacity-30 font-bold uppercase"
              >
                 {aiLoading === AIActionType.GENERATE_TAGS ? <Loader2 size={12} className="animate-spin" /> : <Tag size={12} />}
                 Auto_Tag
              </button>
            </div>
            <input
              type="text"
              value={tagInput}
              onChange={handleTagChange}
              className="w-full px-4 py-2 bg-cyber-black border border-cyber-light text-cyber-primary focus:border-cyber-primary outline-none transition-all placeholder-gray-700"
              placeholder="Exploit, Linux, Kernel"
            />
          </div>

        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 border-t border-cyber-light pt-6">
          <Link to="/" className="px-6 py-2.5 rounded-sm border border-cyber-light text-cyber-muted hover:text-white hover:border-white transition-colors font-medium font-mono uppercase text-sm">
            Abort
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-2.5 rounded-sm bg-cyber-primary/10 border border-cyber-primary text-cyber-primary hover:bg-cyber-primary hover:text-black transition-all font-bold flex items-center disabled:opacity-50 font-display tracking-wide uppercase text-sm shadow-[0_0_10px_rgba(34,197,94,0.2)] hover:shadow-[0_0_20px_rgba(34,197,94,0.6)]"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin mr-2" /> Encrypting...
              </>
            ) : (
              <>
                <Save size={16} className="mr-2" /> Execute_Save
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};