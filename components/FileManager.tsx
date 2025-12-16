import React, { useState, useRef } from 'react';
import { Folder, FileText, Image as ImageIcon, Table, Upload, Plus, X, Search, MoreVertical, Trash2, Edit2, History, AlertTriangle, Lock } from 'lucide-react';
import { SystemFile, SystemFolder, Role } from '../types';

interface FileManagerProps {
  files: SystemFile[];
  folders: SystemFolder[];
  currentRole: Role;
  onUpload: (file: SystemFile) => void;
  onCreateFolder: (folder: SystemFolder) => void;
  onUpdateFile: (file: SystemFile) => void;
  onDeleteFile: (id: string) => void;
  onUpdateFolder: (folder: SystemFolder) => void;
  onDeleteFolder: (id: string) => void;
}

const FileManager: React.FC<FileManagerProps> = ({ 
    files, folders, currentRole, 
    onUpload, onCreateFolder, onUpdateFile, onDeleteFile, onUpdateFolder, onDeleteFolder 
}) => {
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit/Delete/History State
  const [editingItem, setEditingItem] = useState<{type: 'file' | 'folder', id: string, name: string} | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState<SystemFile | null>(null);

  // Restricted Access Logic
  const RESTRICTED_FOLDERS = ['f3']; // ID of '03_บัญชี_รายจ่าย'
  const canAccessRestricted = currentRole === Role.MD;

  // Filter Logic (Search & Folder)
  const currentFiles = files.filter(f => {
      const matchesFolder = activeFolderId ? f.folderId === activeFolderId : true;
      const matchesSearch = searchTerm ? f.name.toLowerCase().includes(searchTerm.toLowerCase()) : true;
      return matchesFolder && matchesSearch;
  });

  const currentFolders = folders.filter(f => {
      // If searching, show all matching folders. If not searching, show only root (assuming simple 1-level for now)
      // For this app structure, we only show folders at root level.
      if (activeFolderId) return false; 
      if (searchTerm) return f.name.toLowerCase().includes(searchTerm.toLowerCase());
      return true;
  });

  const handleFolderClick = (folderId: string) => {
      if (RESTRICTED_FOLDERS.includes(folderId) && !canAccessRestricted) {
          alert("คุณไม่มีสิทธิ์เข้าถึงโฟลเดอร์นี้ (Reserved for MD)");
          return;
      }
      setActiveFolderId(folderId);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (activeFolderId && RESTRICTED_FOLDERS.includes(activeFolderId) && !canAccessRestricted) {
        alert("คุณไม่มีสิทธิ์อัปโหลดไฟล์ในโฟลเดอร์นี้");
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const base64 = event.target?.result as string;
        let type: SystemFile['type'] = 'Other';
        if (file.type.includes('image')) type = 'Image';
        else if (file.type.includes('pdf')) type = 'PDF';
        else if (file.type.includes('sheet') || file.type.includes('excel')) type = 'Excel';

        const newFile: SystemFile = {
            id: `file-${Date.now()}`,
            name: file.name,
            type: type,
            size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
            url: base64,
            date: new Date().toISOString().split('T')[0],
            folderId: activeFolderId || 'root',
            history: [{ timestamp: new Date().toLocaleString(), action: 'Created', by: currentRole }]
        };
        onUpload(newFile);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCreateFolder = () => {
      if (!newFolderName.trim()) return;
      const newFolder: SystemFolder = {
          id: `folder-${Date.now()}`,
          name: newFolderName,
          iconColor: 'text-gray-500'
      };
      onCreateFolder(newFolder);
      setShowNewFolderModal(false);
      setNewFolderName('');
  };

  const confirmDelete = (type: 'file' | 'folder', id: string, name: string) => {
      // Check restriction for folder deletion
      if (type === 'folder' && RESTRICTED_FOLDERS.includes(id) && !canAccessRestricted) {
          alert("คุณไม่มีสิทธิ์ลบโฟลเดอร์นี้");
          return;
      }
      // Check restriction for file deletion inside restricted folder
      if (type === 'file') {
          const file = files.find(f => f.id === id);
          if (file && RESTRICTED_FOLDERS.includes(file.folderId) && !canAccessRestricted) {
             alert("คุณไม่มีสิทธิ์ลบไฟล์ในโฟลเดอร์นี้");
             return;
          }
      }

      const msg = type === 'folder' 
        ? `คุณแน่ใจหรือไม่ที่จะลบโฟลเดอร์ "${name}"?\nไฟล์ทั้งหมดข้างในจะถูกลบด้วย` 
        : `คุณแน่ใจหรือไม่ที่จะลบไฟล์ "${name}"?`;
      
      if(window.confirm(msg)) {
          if(type === 'folder') onDeleteFolder(id);
          else onDeleteFile(id);
      }
  };

  const handleRename = () => {
      if(!editingItem || !editingItem.name.trim()) return;
      
      // Check restrictions
      if (editingItem.type === 'folder' && RESTRICTED_FOLDERS.includes(editingItem.id) && !canAccessRestricted) {
         alert("คุณไม่มีสิทธิ์แก้ไขโฟลเดอร์นี้");
         return;
      }
      
      if(editingItem.type === 'file') {
          const file = files.find(f => f.id === editingItem.id);
          if(file) {
               if (RESTRICTED_FOLDERS.includes(file.folderId) && !canAccessRestricted) {
                   alert("คุณไม่มีสิทธิ์แก้ไขไฟล์ในโฟลเดอร์นี้");
                   return;
               }
              const updatedFile = { 
                  ...file, 
                  name: editingItem.name,
                  history: [...(file.history || []), { timestamp: new Date().toLocaleString(), action: 'Renamed', by: currentRole }]
              };
              onUpdateFile(updatedFile);
          }
      } else {
          const folder = folders.find(f => f.id === editingItem.id);
          if(folder) {
              onUpdateFolder({ ...folder, name: editingItem.name });
          }
      }
      setEditingItem(null);
  };

  const getFileIcon = (type: string) => {
      switch (type) {
          case 'Image': return <ImageIcon size={16} className="text-blue-500"/>;
          case 'PDF': return <FileText size={16} className="text-red-500"/>;
          case 'Excel': return <Table size={16} className="text-green-500"/>;
          default: return <FileText size={16} className="text-gray-400"/>;
      }
  };

  return (
    <div className="space-y-6 pb-20 relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            {activeFolderId ? (
                <button onClick={() => { setActiveFolderId(null); setSearchTerm(''); }} className="hover:underline flex items-center">
                    คลังเอกสาร <span className="mx-2 text-gray-400">/</span> {folders.find(f => f.id === activeFolderId)?.name}
                </button>
            ) : (
                'คลังเอกสารออนไลน์ (Drive)'
            )}
          </h3>
          <div className="flex gap-2 w-full md:w-auto">
              {!activeFolderId && (
                <button 
                    onClick={() => setShowNewFolderModal(true)}
                    className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 text-sm"
                >
                    <Plus size={16} /> สร้างโฟลเดอร์
                </button>
              )}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-600 text-white px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 text-sm shadow-sm flex-1 md:flex-none justify-center"
              >
                  <Upload size={16} /> อัปโหลดไฟล์
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileUpload}
              />
          </div>
      </div>
      
      {/* Search Bar */}
      <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-gray-400"/>
          <input 
            type="text" 
            placeholder="ค้นหาเอกสาร หรือ โฟลเดอร์..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
          />
      </div>

      {/* Folders Grid */}
      {(!activeFolderId || searchTerm) && currentFolders.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {currentFolders.map((folder) => {
              const fileCount = files.filter(f => f.folderId === folder.id).length;
              const isRestricted = RESTRICTED_FOLDERS.includes(folder.id) && !canAccessRestricted;
              
              return (
                <div 
                    key={folder.id} 
                    className={`bg-white p-4 rounded-xl border border-gray-200 shadow-sm transition-all relative group ${isRestricted ? 'opacity-70 bg-gray-50' : 'hover:shadow-md'}`}
                >
                    <div onClick={() => handleFolderClick(folder.id)} className={`cursor-pointer flex flex-col items-center text-center ${isRestricted ? 'cursor-not-allowed' : ''}`}>
                        {isRestricted ? (
                             <div className="relative mb-3">
                                 <Folder size={48} className="text-gray-400 fill-current bg-opacity-10" />
                                 <div className="absolute -top-1 -right-1 bg-white rounded-full p-1 shadow-sm">
                                     <Lock size={14} className="text-red-500" />
                                 </div>
                             </div>
                        ) : (
                             <Folder size={48} className={`mb-3 ${folder.iconColor} fill-current bg-opacity-10`} />
                        )}
                        <h4 className="font-medium text-gray-700 text-sm truncate w-full">{folder.name}</h4>
                        <span className="text-xs text-gray-400 mt-1">{fileCount} รายการ</span>
                    </div>
                    {/* Folder Actions (Hide if restricted) */}
                    {!isRestricted && (
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 rounded">
                            <button onClick={() => setEditingItem({ type: 'folder', id: folder.id, name: folder.name })} className="p-1 hover:text-blue-600"><Edit2 size={12}/></button>
                            <button onClick={() => confirmDelete('folder', folder.id, folder.name)} className="p-1 hover:text-red-600"><Trash2 size={12}/></button>
                        </div>
                    )}
                </div>
              );
            })}
          </div>
      )}

      {/* Files List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden min-h-[300px]">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h4 className="font-semibold text-gray-700">รายการไฟล์ ({currentFiles.length})</h4>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 border-b">
                    <tr>
                        <th className="px-6 py-3 font-medium">ชื่อไฟล์</th>
                        <th className="px-6 py-3 font-medium hidden md:table-cell">ประเภท</th>
                        <th className="px-6 py-3 font-medium hidden md:table-cell">ขนาด</th>
                        <th className="px-6 py-3 font-medium">วันที่</th>
                        <th className="px-6 py-3 font-medium text-right">จัดการ</th>
                    </tr>
                </thead>
                <tbody>
                    {currentFiles.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="text-center py-12 text-gray-400">
                                <div className="flex flex-col items-center justify-center">
                                    <Folder size={48} className="text-gray-200 mb-2" />
                                    <p>ไม่พบไฟล์เอกสาร</p>
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-blue-500 underline mt-2 text-xs"
                                    >
                                        อัปโหลดไฟล์ใหม่
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        currentFiles.map((file) => (
                            <tr key={file.id} className="border-b last:border-0 hover:bg-gray-50 group">
                                <td className="px-6 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center">
                                            {getFileIcon(file.type)}
                                        </div>
                                        <div>
                                            <a href={file.url} target="_blank" rel="noreferrer" className="text-gray-700 font-medium hover:text-blue-600 hover:underline block truncate max-w-[150px] md:max-w-xs">
                                                {file.name}
                                            </a>
                                            <span className="md:hidden text-xs text-gray-400">{file.size}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-3 text-gray-500 hidden md:table-cell">{file.type}</td>
                                <td className="px-6 py-3 text-gray-500 hidden md:table-cell">{file.size}</td>
                                <td className="px-6 py-3 text-gray-500">{file.date}</td>
                                <td className="px-6 py-3 text-right">
                                    <div className="flex justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                        <button title="ประวัติ" onClick={() => setShowHistoryModal(file)} className="text-gray-400 hover:text-blue-500"><History size={16} /></button>
                                        <button title="แก้ไข" onClick={() => setEditingItem({ type: 'file', id: file.id, name: file.name })} className="text-gray-400 hover:text-orange-500"><Edit2 size={16} /></button>
                                        <button title="ลบ" onClick={() => confirmDelete('file', file.id, file.name)} className="text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {/* Modals */}
      
      {/* 1. New Folder Modal */}
      {showNewFolderModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl w-full max-w-sm p-6">
                  <h3 className="text-lg font-bold mb-4">สร้างโฟลเดอร์ใหม่</h3>
                  <input 
                    type="text" 
                    placeholder="ชื่อโฟลเดอร์..." 
                    className="w-full border p-2 rounded mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newFolderName}
                    onChange={e => setNewFolderName(e.target.value)}
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                      <button onClick={() => setShowNewFolderModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded">ยกเลิก</button>
                      <button onClick={handleCreateFolder} className="px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">สร้าง</button>
                  </div>
              </div>
          </div>
      )}

      {/* 2. Rename Modal */}
      {editingItem && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl w-full max-w-sm p-6">
                  <h3 className="text-lg font-bold mb-4">เปลี่ยนชื่อ (Rename)</h3>
                  <input 
                    type="text" 
                    className="w-full border p-2 rounded mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={editingItem.name}
                    onChange={e => setEditingItem({...editingItem, name: e.target.value})}
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                      <button onClick={() => setEditingItem(null)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded">ยกเลิก</button>
                      <button onClick={handleRename} className="px-4 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700">บันทึก</button>
                  </div>
              </div>
          </div>
      )}

      {/* 3. History Modal */}
      {showHistoryModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl w-full max-w-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold flex items-center gap-2"><History size={20}/> ประวัติการแก้ไข</h3>
                    <button onClick={() => setShowHistoryModal(null)}><X size={20} className="text-gray-500"/></button>
                  </div>
                  <p className="text-sm text-gray-600 mb-4 bg-gray-50 p-2 rounded">ไฟล์: <b>{showHistoryModal.name}</b></p>
                  
                  <div className="space-y-4 max-h-60 overflow-y-auto">
                      {showHistoryModal.history && showHistoryModal.history.length > 0 ? (
                          showHistoryModal.history.map((log, idx) => (
                              <div key={idx} className="text-sm border-l-2 border-blue-300 pl-3">
                                  <p className="font-bold text-gray-800">{log.action}</p>
                                  <p className="text-xs text-gray-500">{log.timestamp} โดย {log.by}</p>
                              </div>
                          ))
                      ) : (
                          <p className="text-center text-gray-400 py-4">ไม่มีประวัติการแก้ไข</p>
                      )}
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default FileManager;