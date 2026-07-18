import React, { useState, useMemo, useRef } from 'react';
import { AIPrompt } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { PromptCard } from './components/PromptCard';
import { AddPromptModal } from './components/AddPromptModal';
import { SidebarFilters } from './components/SidebarFilters';
import { PromptDetailsModal } from './components/PromptDetailsModal';
import { INITIAL_PROMPTS } from './data';
import { Plus, Download, Upload, Sparkles, Search } from 'lucide-react';

export default function App() {
  const [prompts, setPrompts] = useLocalStorage<AIPrompt[]>('ai-prompts', INITIAL_PROMPTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<AIPrompt | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => {
    const cats = new Set(prompts.map(p => p.category));
    return Array.from(cats).sort();
  }, [prompts]);

  const filteredPrompts = useMemo(() => {
    return prompts.filter(prompt => {
      const matchesSearch = prompt.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            prompt.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            prompt.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory ? prompt.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
    }).sort((a, b) => b.createdAt - a.createdAt);
  }, [prompts, searchTerm, selectedCategory]);

  const handleAddPrompt = (newPrompt: Omit<AIPrompt, 'id' | 'createdAt'>) => {
    const prompt: AIPrompt = {
      ...newPrompt,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    setPrompts([...prompts, prompt]);
  };

  const handleDeletePrompt = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه التعليمة؟')) {
      setPrompts(prompts.filter(p => p.id !== id));
      setIsDetailsModalOpen(false);
    }
  };

  const handleUpdatePrompt = (updatedPrompt: AIPrompt) => {
    setPrompts(prompts.map(p => p.id === updatedPrompt.id ? updatedPrompt : p));
    setSelectedPrompt(updatedPrompt);
  };

  const handleOpenPrompt = (prompt: AIPrompt) => {
    setSelectedPrompt(prompt);
    setIsDetailsModalOpen(true);
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(prompts, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `ai-prompts-${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (Array.isArray(importedData)) {
          // Basic validation
          const valid = importedData.every(item => item.id && item.title && item.content && item.category);
          if (valid) {
            setPrompts(importedData);
            alert('تم استيراد التعليمات بنجاح!');
          } else {
            alert('ملف JSON غير صالح، يرجى التأكد من التنسيق.');
          }
        }
      } catch (error) {
        alert('حدث خطأ أثناء قراءة الملف.');
      }
    };
    reader.readAsText(file);
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                <Sparkles size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">مكتبة التعليمات</h1>
                <p className="text-sm text-slate-500 font-medium">مساعدك للذكاء الاصطناعي</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              <input 
                type="file" 
                accept=".json" 
                onChange={handleImportJSON} 
                ref={fileInputRef}
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium text-sm"
                title="استيراد من JSON"
              >
                <Upload size={18} />
                <span>استيراد</span>
              </button>
              <button 
                onClick={handleExportJSON}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium text-sm"
                title="تصدير كـ JSON"
              >
                <Download size={18} />
                <span>تصدير</span>
              </button>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all shadow-md shadow-blue-200 font-medium text-sm"
              >
                <Plus size={20} />
                <span>إضافة تعليمة</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex flex-col md:flex-row gap-8 items-start">
        <aside className="w-full md:w-64 lg:w-72 flex-shrink-0 sticky top-28">
          <SidebarFilters 
            searchTerm={searchTerm} 
            setSearchTerm={setSearchTerm} 
            selectedCategory={selectedCategory} 
            setSelectedCategory={setSelectedCategory} 
            categories={categories} 
          />
        </aside>

        <div className="flex-grow w-full">
          {filteredPrompts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPrompts.map(prompt => (
                <PromptCard key={prompt.id} prompt={prompt} onClick={handleOpenPrompt} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 border-dashed">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <Search size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">لا توجد تعليمات مطابقة</h3>
              <p className="text-slate-500 max-w-md mx-auto">
                جرب تغيير كلمات البحث أو التصنيف، أو قم بإضافة تعليمة جديدة.
              </p>
              <button 
                  onClick={() => setIsModalOpen(true)}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg transition-all font-medium text-sm"
                >
                  <Plus size={18} />
                  <span>إضافة تعليمة جديدة</span>
              </button>
            </div>
          )}
        </div>
      </main>

      <AddPromptModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={handleAddPrompt}
        existingCategories={categories}
      />

      <PromptDetailsModal
        isOpen={isDetailsModalOpen}
        prompt={selectedPrompt}
        onClose={() => setIsDetailsModalOpen(false)}
        onDelete={handleDeletePrompt}
        onUpdate={handleUpdatePrompt}
        existingCategories={categories}
      />
    </div>
  );
}
