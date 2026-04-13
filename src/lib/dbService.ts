import { supabase } from './supabase';
import { UserProfile, Analysis, Comment } from '../types';

export const dbService = {
  // --- Users ---
  async getUser(uid: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('uid', uid)
      .single();
    
    if (error) return null;
    return data as UserProfile;
  },

  async getUserByEmail(email: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    
    if (error) return null;
    return data as UserProfile;
  },

  async upsertUser(user: UserProfile): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(user, { onConflict: 'uid' })
      .select()
      .single();
    
    if (error) throw error;
    return data as UserProfile;
  },

  // --- Analyses ---
  async getAnalyses(): Promise<Analysis[]> {
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data as Analysis[];
  },

  async createAnalysis(analysis: Omit<Analysis, 'id' | 'createdAt' | 'likes'>): Promise<Analysis> {
    const { data, error } = await supabase
      .from('analyses')
      .insert({
        ...analysis,
        likes: [],
        createdAt: Date.now()
      })
      .select()
      .single();
    
    if (error) throw error;
    return data as Analysis;
  },

  async updateAnalysis(id: string, updates: Partial<Analysis>): Promise<Analysis> {
    const { data, error } = await supabase
      .from('analyses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data as Analysis;
  },

  async deleteAnalysis(id: string): Promise<void> {
    const { error } = await supabase
      .from('analyses')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  async toggleLike(analysisId: string, userId: string): Promise<Analysis> {
    const { data: analysis, error: fetchError } = await supabase
      .from('analyses')
      .select('likes')
      .eq('id', analysisId)
      .single();
    
    if (fetchError) throw fetchError;

    let newLikes = [...(analysis.likes || [])];
    if (newLikes.includes(userId)) {
      newLikes = newLikes.filter(id => id !== userId);
    } else {
      newLikes.push(userId);
    }

    const { data, error } = await supabase
      .from('analyses')
      .update({ likes: newLikes })
      .eq('id', analysisId)
      .select()
      .single();
    
    if (error) throw error;
    return data as Analysis;
  },

  // --- Comments ---
  async getComments(analysisId: string): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('analysisId', analysisId)
      .order('createdAt', { ascending: true });
    
    if (error) throw error;
    return data as Comment[];
  },

  async addComment(comment: Omit<Comment, 'id' | 'createdAt'>): Promise<Comment> {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        ...comment,
        createdAt: Date.now()
      })
      .select()
      .single();
    
    if (error) throw error;
    return data as Comment;
  }
};
