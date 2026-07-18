import React, { useState, useEffect } from 'react';
import { AIPrompt } from '../types';
import { X, Copy, Check, Trash2, Edit2, Save } from 'lucide-react';

interface PromptDetailsModalProps {
  prompt: AIPrompt | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete: (id: string) => void;
  onUpdate: (prompt: AIPrompt) => void;
  existingCategories: string[];
}

export function PromptDetailsModal({ 
  prompt, 
  isOpen, 
  onClose, 
  onDelete, 
  onUpdate,
  existingCategories 
}: PromptDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [editTags, setEditTags] = useState('');

  useEffect(() => {
    if (prompt) {
      setEditTitle(prompt.title);
      setEditContent(prompt.content);
      setEditCategory(prompt.category);
      setEditTags(prompt.tags.join(', '));
      setIsEditing(false);
    }
  }, [prompt]);

  if (!isOpen || !prompt) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    const finalCategory = editCategory === 'new' ? newCategory.trim() : editCategory;
    if (!editTitle.trim() || !editContent.trim() || !finalCategory) return;

    onUpdate({
      ...prompt,
      title: editTitle.trim(),
      content: editContent.trim(),
      category: finalCategory,
      tags: editTags.split(',').map(t => t.trim()).filter(t => t !== ''),
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete(prompt.id);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-white px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
          <h2 className="text-xl font-bold text-slate-800">
            {isEditing ? 'تعديل التعليمة' : 'تفاصيل التعليمة'}
          </h2>
          <div className="flex items-center gap-2">
            {!isEditing && (
              <>
                <button onClick={handleCopy} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="نسخ التعليمة">
                  {copied ? <Check size={20} className="text-emerald-500" /> : <Copy size={20} />}
                </button>
                <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="تعديل">
                  <Edit2 size={20} />
                </button>
                <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors" title="حذف">
                  <Trash2 size={20} />
                </button>
              </>
            )}
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto">
          {isEditing ? (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">عنوان التعليمة</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">نص التعليمة (Prompt)</label>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow font-mono text-sm leading-relaxed"
                  dir="auto"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">التصنيف</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                  >
                    <option value="">اختر تصنيفاً...</option>
                    {existingCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="new">+ تصنيف جديد</option>
                  </select>
                </div>

                {editCategory === 'new' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">اسم التصنيف الجديد</label>
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">الوسوم (افصل بينها بفاصلة)</label>
                <input
                  type="text"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-5 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium shadow-sm"
                >
                  <Save size={18} />
                  <span>حفظ التعديلات</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">{prompt.title}</h3>
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-semibold rounded-full">
                  {prompt.category}
                </span>
                {prompt.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-600 text-sm rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
              
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 relative group">
                <button
                  onClick={handleCopy}
                  className="absolute top-3 left-3 p-2 bg-white border border-slate-200 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-50"
                  title="نسخ"
                >
                  {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} />}
                </button>
                <p className="text-slate-800 whitespace-pre-wrap font-mono leading-relaxed" dir="auto">
                  {prompt.content}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
