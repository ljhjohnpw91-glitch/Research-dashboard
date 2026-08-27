import React, { useState, useEffect } from 'react';
import { Batch, PropertyItem } from './types';
import { INITIAL_BATCHES, INITIAL_PROPERTIES } from './data/initialData';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { BatchManagementView } from './components/BatchManagementView';
import { PropertyDefinitionsView } from './components/PropertyDefinitionsView';
import { TrendGraphView } from './components/TrendGraphView';
import { ResearcherNotesView } from './components/ResearcherNotesView';
import { BatchPropertyInputModal } from './components/BatchPropertyInputModal';
import { BatchCompareModal } from './components/BatchCompareModal';
import { LoginView } from './components/LoginView';
import { getSupabaseClient } from './lib/supabase';
import { FlaskConical, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    return localStorage.getItem('klab_current_user');
  });

  // Check Supabase session on mount
  useEffect(() => {
    const client = getSupabaseClient();
    if (client) {
      client.auth.getSession().then(({ data: { session } }) => {
        if (session?.user?.email) {
          setCurrentUser(session.user.email);
          localStorage.setItem('klab_current_user', session.user.email);
        }
      });

      const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
        if (session?.user?.email) {
          setCurrentUser(session.user.email);
          localStorage.setItem('klab_current_user', session.user.email);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const handleLogout = async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    localStorage.removeItem('klab_current_user');
    setCurrentUser(null);
  };

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [batches, setBatches] = useState<Batch[]>(() => {
    const saved = localStorage.getItem('klab_batches');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_BATCHES;
  });

  const [properties, setProperties] = useState<PropertyItem[]>(() => {
    const saved = localStorage.getItem('klab_properties');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_PROPERTIES;
  });

  const [selectedBatchForProperties, setSelectedBatchForProperties] = useState<Batch | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('klab_batches', JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem('klab_properties', JSON.stringify(properties));
  }, [properties]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Batch Handlers
  const handleAddBatch = (newBatch: Omit<Batch, 'id'> & { id?: string }) => {
    const id = newBatch.id || `BAT-2026-${String(batches.length + 1).padStart(3, '0')}`;
    const batchToAdd: Batch = { ...newBatch, id };
    setBatches(prev => [...prev, batchToAdd]);
    showToast(`실험 Batch "${batchToAdd.id}"가 신규 등록되었습니다.`);
  };

  const handleUpdateBatch = (updated: Batch) => {
    setBatches(prev => prev.map(b => b.id === updated.id ? updated : b));
    showToast(`실험 Batch "${updated.id}" 정보가 수정되었습니다.`);
  };

  const handleDeleteBatch = (batchId: string) => {
    setBatches(prev => prev.filter(b => b.id !== batchId));
    showToast(`실험 Batch "${batchId}"가 삭제되었습니다.`);
  };

  // Property Handlers
  const handleAddProperty = (newProp: Omit<PropertyItem, 'id'>) => {
    const id = `prop-${Date.now()}`;
    const propToAdd: PropertyItem = { ...newProp, id };
    setProperties(prev => [...prev, propToAdd]);
    
    setBatches(prev => prev.map(b => ({
      ...b,
      properties: { ...b.properties, [id]: 0 }
    })));

    showToast(`물성치 항목 "${propToAdd.name}(${propToAdd.unit})"이(가) 등록되었습니다.`);
  };

  const handleUpdateProperty = (updated: PropertyItem) => {
    setProperties(prev => prev.map(p => p.id === updated.id ? updated : p));
    showToast(`물성치 항목 "${updated.name}"이(가) 수정되었습니다.`);
  };

  const handleDeleteProperty = (propId: string) => {
    setProperties(prev => prev.filter(p => p.id !== propId));
    showToast(`물성치 항목이 삭제되었습니다.`);
  };

  // If not logged in, show LoginView
  if (!currentUser) {
    return (
      <LoginView
        onLoginSuccess={(email) => {
          setCurrentUser(email);
          localStorage.setItem('klab_current_user', email);
          showToast(`환영합니다, ${email}님!`);
        }}
      />
    );
  }

  return (
    <div className="h-screen w-screen flex bg-[#F4F4F7] text-[#1F2937] font-sans overflow-hidden">
      {/* Sidebar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        batchCount={batches.length}
        propertyCount={properties.length}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Scrollable Content Container */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeTab === 'dashboard' && (
              <DashboardView
                batches={batches}
                properties={properties}
                onNavigate={setActiveTab}
                onOpenNewBatchModal={() => setActiveTab('batches')}
              />
            )}

            {activeTab === 'batches' && (
              <BatchManagementView
                batches={batches}
                properties={properties}
                onAddBatch={handleAddBatch}
                onUpdateBatch={handleUpdateBatch}
                onDeleteBatch={handleDeleteBatch}
                onSelectBatchForProperties={(batch) => setSelectedBatchForProperties(batch)}
                onOpenCompareModal={() => setIsCompareModalOpen(true)}
              />
            )}

            {activeTab === 'properties' && (
              <PropertyDefinitionsView
                properties={properties}
                onAddProperty={handleAddProperty}
                onUpdateProperty={handleUpdateProperty}
                onDeleteProperty={handleDeleteProperty}
              />
            )}

            {activeTab === 'trends' && (
              <TrendGraphView
                batches={batches}
                properties={properties}
              />
            )}

            {activeTab === 'notes' && (
              <ResearcherNotesView
                batches={batches}
                currentUser={currentUser}
                showToast={showToast}
              />
            )}
          </div>
        </main>
      </div>

      {/* Property Input Modal */}
      {selectedBatchForProperties && (
        <BatchPropertyInputModal
          batch={selectedBatchForProperties}
          properties={properties}
          onClose={() => setSelectedBatchForProperties(null)}
          onSave={(updated) => {
            handleUpdateBatch(updated);
            setSelectedBatchForProperties(null);
          }}
        />
      )}

      {/* Batch Comparison Modal */}
      {isCompareModalOpen && (
        <BatchCompareModal
          batches={batches}
          properties={properties}
          onClose={() => setIsCompareModalOpen(false)}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center space-x-3 animate-in fade-in slide-in-from-bottom-3 duration-200 border border-gray-700">
          <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
