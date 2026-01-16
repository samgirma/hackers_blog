export interface User {
  id: string;
  username: string;
  avatar?: string;
  joinDate: string;
}

export interface Comment {
  id: string;
  author: string; // username
  content: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  tags: string[];
  createdAt: string; // ISO Date string
  updatedAt: string; // ISO Date string
  coverImage?: string;
  comments: Comment[];
  likes: string[]; // Array of usernames who liked the post
}

export type BlogPostInput = Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt' | 'comments' | 'likes'>;

export enum AIActionType {
  GENERATE_IDEAS = 'GENERATE_IDEAS',
  FIX_GRAMMAR = 'FIX_GRAMMAR',
  SUMMARIZE = 'SUMMARIZE',
  EXPAND = 'EXPAND',
  GENERATE_TAGS = 'GENERATE_TAGS'
}