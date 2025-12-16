import React, { useState } from 'react';
import { Employee, PayrollRecord, Role, EmployeeHistory } from '../types';
import { Users, CreditCard, Calendar, Briefcase, Plus, UserPlus, UserMinus, FileText, Camera, Save, X, Settings, Mail, Lock, MapPin, Eye, EyeOff, Edit2, History, CheckCircle, AlertTriangle } from 'lucide-react';

interface HRModuleProps {
  employees: Employee[];
  payrollHistory: PayrollRecord[];
  currentRole: Role;
  onUpdateEmployee: (emp: Employee) => void;
}

const HRModule: React.FC<HRModuleProps> = ({ employees, payrollHistory, currentRole, onUpdateEmployee }) => {
  const [activeTab, setActiveTab] = useState<'Active' | 'Resigned'>('Active');
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'profile'>('list');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Custom Positions State
  const [jobPositions, setJobPositions] = useState<string[]>(['Managing Director', 'Sales & Operations', 'Technical Lead', 'General Staff', 'Driver', 'Freelance']);

  // Employee Form State
  const [formData, setFormData] = useState<Partial<Employee>>({});

  // Permissions
  const canEdit = currentRole === Role.MD || currentRole === Role.MANAGER;

  const filteredEmployees = employees.filter(e => e.status === activeTab);

  const handleOpenAddModal = () => {
    if (!canEdit) {
        alert("ขออภัย เฉพาะ MD และ Manager เท่านั้นที่สามารถเพิ่มพนักงานได้");
        return;
    }
    setIsEditing(true);
    setSelectedEmployee(null); // Null means adding new
    setFormData({
        name: '', role: Role.TECH, position: '', salaryType: 'รายเดือน', 
        baseSalary: 0, bankAccount: '', phone: '', email: '', password: '', 
        joinedDate: new Date().toISOString().split('T')[0], notes: '', address: '',
        personalId: '', birthDate: '', photoUrl: ''
    });
    setShowModal(true);
  };

  const handleOpenProfile = (emp: Employee) => {
      setSelectedEmployee(emp);
      setViewMode('profile');
      setIsEditing(false);
  };

  const handleEditProfile = () => {
      if (!canEdit) return;
      setFormData({ ...selectedEmployee });
      setIsEditing(true);
      setShowModal(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const url = URL.createObjectURL(file);
          setFormData(prev => ({ ...prev, photoUrl: url }));
      }
  };

  const handleSave = () => {
      if (!canEdit) return;
      if (!formData.name || !formData.role) {
          alert("กรุณากรอกข้อมูลสำคัญ (ชื่อ, Role) ให้ครบถ้วน");
          return;
      }

      const confirmMsg = selectedEmployee 
        ? `ยืนยันการแก้ไขข้อมูลของ "${formData.name}"?` 
        : `ยืนยันการเพิ่มพนักงานใหม่ "${formData.name}"?`;

      if (window.confirm(confirmMsg)) {
          // Create History Log
          const logEntry: EmployeeHistory = {
              timestamp: new Date().toLocaleString(),
              action: selectedEmployee ? 'แก้ไขข้อมูล (Update)' : 'เพิ่มพนักงาน (Create)',
              by: currentRole,
              details: selectedEmployee ? 'อัปเดตข้อมูลส่วนตัว/รูปภาพ' : 'ลงทะเบียนเข้าสู่ระบบ'
          };

          const updatedHistory = selectedEmployee 
            ? [logEntry, ...(selectedEmployee.history || [])] 
            : [logEntry];

          const empToSave: Employee = {
              ...formData as Employee,
              id: selectedEmployee ? selectedEmployee.id : `E${String(employees.length + 1).padStart(3, '0')}`,
              status: formData.status || 'Active',
              history: updatedHistory
          };

          onUpdateEmployee(empToSave);
          setShowModal(false);
          
          if (selectedEmployee) {
              setSelectedEmployee(empToSave); // Update current view
          }
      }
  };

  const handleResign = () => {
      if (!selectedEmployee || !canEdit) return;
      if (window.confirm(`คำเตือน: คุณต้องการเปลี่ยนสถานะพนักงาน "${selectedEmployee.name}" เป็น "พ้นสภาพ/ลาออก"?`)) {
          const logEntry: EmployeeHistory = {
              timestamp: new Date().toLocaleString(),
              action: 'เปลี่ยนสถานะ (Resign)',
              by: currentRole,
              details: 'พ้นสภาพพนักงาน'
          };
          
          const updatedEmp: Employee = {
              ...selectedEmployee,
              status: 'Resigned',
              history: [logEntry, ...selectedEmployee.history]
          };
          
          onUpdateEmployee(updatedEmp);
          setSelectedEmployee(updatedEmp);
          // Don't close profile view, just update it
      }
  };

  // --- RENDER HELPERS ---

  const renderProfileView = () => {
      if (!selectedEmployee) return null;
      return (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden animate-fade-in">
              {/* Header Cover */}
              <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
                  <button onClick={() => setViewMode('list')} className="absolute top-4 left-4 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors">
                      <X size={20} />
                  </button>
                  {canEdit && (
                      <div className="absolute top-4 right-4 flex gap-2">
                          <button onClick={handleResign} className="bg-red-500/80 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors">
                              <UserMinus size={16} /> พ้นสภาพ
                          </button>
                          <button onClick={handleEditProfile} className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors">
                              <Edit2 size={16} /> แก้ไขข้อมูล
                          </button>
                      </div>
                  )}
              </div>
              
              <div className="px-8 pb-8">
                  {/* Profile Image & Name */}
                  <div className="flex flex-col md:flex-row items-start md:items-end -mt-12 mb-6 gap-6">
                      <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white bg-gray-200 shadow-md flex items-center justify-center overflow-hidden bg-white">
                          {selectedEmployee.photoUrl ? (
                              <img src={selectedEmployee.photoUrl} className="w-full h-full object-cover" />
                          ) : (
                              <Users size={48} className="text-gray-400" />
                          )}
                      </div>
                      <div className="flex-1">
                          <h1 className="text-2xl font-bold text-gray-900">{selectedEmployee.name}</h1>
                          <p className="text-gray-500 font-medium">{selectedEmployee.position} • <span className="text-blue-600">{selectedEmployee.role}</span></p>
                          <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs mt-2 ${selectedEmployee.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              <div className={`w-2 h-2 rounded-full ${selectedEmployee.status === 'Active' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                              {selectedEmployee.status === 'Active' ? 'พนักงานปัจจุบัน' : 'พ้นสภาพ'}
                          </div>
                      </div>
                  </div>

                  {/* Tabs / Sections */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {/* Left Column: Personal Info */}
                      <div className="md:col-span-2 space-y-6">
                          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2">
                                  <Briefcase size={18} className="text-blue-600"/> ข้อมูลการทำงาน
                              </h3>
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                      <p className="text-gray-500">รหัสพนักงาน</p>
                                      <p className="font-medium">{selectedEmployee.id}</p>
                                  </div>
                                  <div>
                                      <p className="text-gray-500">วันที่เริ่มงาน</p>
                                      <p className="font-medium">{selectedEmployee.joinedDate}</p>
                                  </div>
                                  <div>
                                      <p className="text-gray-500">รูปแบบการจ้าง</p>
                                      <p className="font-medium">{selectedEmployee.salaryType}</p>
                                  </div>
                                  <div>
                                      <p className="text-gray-500">ฐานเงินเดือน</p>
                                      <p className="font-medium text-green-600">฿{selectedEmployee.baseSalary.toLocaleString()}</p>
                                  </div>
                                  <div className="col-span-2">
                                      <p className="text-gray-500">เลขที่บัญชี</p>
                                      <p className="font-medium font-mono">{selectedEmployee.bankAccount}</p>
                                  </div>
                              </div>
                          </div>

                          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2">
                                  <Users size={18} className="text-orange-600"/> ข้อมูลส่วนตัว
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                  <div>
                                      <p className="text-gray-500">เบอร์โทรศัพท์</p>
                                      <p className="font-medium">{selectedEmployee.phone || '-'}</p>
                                  </div>
                                  <div>
                                      <p className="text-gray-500">อีเมล</p>
                                      <p className="font-medium">{selectedEmployee.email || '-'}</p>
                                  </div>
                                  <div>
                                      <p className="text-gray-500">เลขบัตรประชาชน</p>
                                      <p className="font-medium">{selectedEmployee.personalId || '-'}</p>
                                  </div>
                                  <div>
                                      <p className="text-gray-500">วันเกิด</p>
                                      <p className="font-medium">{selectedEmployee.birthDate || '-'}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                      <p className="text-gray-500">ที่อยู่</p>
                                      <p className="font-medium">{selectedEmployee.address || '-'}</p>
                                  </div>
                              </div>
                          </div>
                      </div>

                      {/* Right Column: Audit Log & Docs */}
                      <div className="space-y-6">
                          <div className="bg-white border rounded-xl p-4 shadow-sm">
                              <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                                  <History size={16} /> ประวัติการแก้ไข
                              </h3>
                              <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                  {selectedEmployee.history && selectedEmployee.history.length > 0 ? (
                                      selectedEmployee.history.map((log, idx) => (
                                          <div key={idx} className="relative pl-4 border-l-2 border-gray-200 text-xs pb-2 last:pb-0">
                                              <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-blue-400 border border-white"></div>
                                              <p className="font-bold text-gray-800">{log.action}</p>
                                              <p className="text-gray-500 mb-1">{log.timestamp}</p>
                                              <p className="text-gray-400">โดย: {log.by}</p>
                                          </div>
                                      ))
                                  ) : (
                                      <p className="text-gray-400 text-xs text-center">ไม่มีประวัติ</p>
                                  )}
                              </div>
                          </div>

                          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                              <h3 className="font-bold text-blue-800 mb-2 text-sm">เอกสารแนบ</h3>
                              <div className="space-y-2 text-xs">
                                  <div className="flex items-center justify-between bg-white p-2 rounded border border-blue-100">
                                      <span className="flex items-center gap-2 text-gray-600"><FileText size={14}/> บัตรประชาชน</span>
                                      {selectedEmployee.idCardDocUrl ? <span className="text-green-600">มีไฟล์</span> : <span className="text-gray-400">ไม่มี</span>}
                                  </div>
                                  <div className="flex items-center justify-between bg-white p-2 rounded border border-blue-100">
                                      <span className="flex items-center gap-2 text-gray-600"><FileText size={14}/> วุฒิการศึกษา</span>
                                      {selectedEmployee.educationDocUrl ? <span className="text-green-600">มีไฟล์</span> : <span className="text-gray-400">ไม่มี</span>}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Area */}
      {viewMode === 'list' && (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <Users className="text-blue-600" />
                    บริหารงานบุคคล (HR)
                </h2>
                {canEdit && (
                    <div className="flex gap-2 w-full md:w-auto">
                        <button 
                            onClick={handleOpenAddModal}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm hover:bg-green-700 flex-1 md:flex-none justify-center"
                        >
                            <UserPlus size={18} /> รับพนักงานใหม่
                        </button>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200">
                <button 
                    onClick={() => setActiveTab('Active')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'Active' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    พนักงานปัจจุบัน ({employees.filter(e => e.status === 'Active').length})
                </button>
                <button 
                    onClick={() => setActiveTab('Resigned')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'Resigned' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    ลาออกแล้ว ({employees.filter(e => e.status === 'Resigned').length})
                </button>
            </div>

            {/* Employee List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEmployees.map(emp => (
                <div 
                    key={emp.id} 
                    onClick={() => handleOpenProfile(emp)}
                    className={`bg-white p-5 rounded-xl shadow-sm border cursor-pointer hover:shadow-md transition-all relative overflow-hidden group ${emp.status === 'Resigned' ? 'border-red-100 opacity-75' : 'border-gray-100 hover:border-blue-300'}`}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border">
                            {emp.photoUrl ? (
                                <img src={emp.photoUrl} alt="profile" className="w-full h-full object-cover" />
                            ) : (
                                <Users size={24} className="text-gray-400" />
                            )}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">{emp.name}</h3>
                            <p className="text-xs text-blue-600 font-medium">{emp.position}</p>
                            <p className="text-[10px] text-gray-500 mt-1">{emp.role}</p>
                        </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-dashed border-gray-200 flex justify-between items-center text-sm">
                        <span className="text-gray-500">เบอร์โทร</span>
                        <span className="font-medium text-gray-800">{emp.phone || '-'}</span>
                    </div>
                    
                    {/* View Profile Hint */}
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="bg-gray-100 p-1.5 rounded-full text-blue-600">
                            <Eye size={16} />
                        </div>
                    </div>
                </div>
                ))}
            </div>
          </>
      )}

      {/* Profile View */}
      {viewMode === 'profile' && renderProfileView()}

      {/* Add/Edit Modal */}
      {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
              <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="p-4 border-b flex justify-between items-center bg-gray-50 sticky top-0 z-10">
                      <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                        {selectedEmployee ? <Edit2 size={20} /> : <UserPlus size={20} />} 
                        {selectedEmployee ? 'แก้ไขข้อมูลพนักงาน' : 'เพิ่มพนักงานใหม่'}
                      </h3>
                      <button onClick={() => setShowModal(false)}><X size={20} className="text-gray-400" /></button>
                  </div>
                  
                  <div className="p-6 space-y-6">
                      
                      {/* Section 0: Profile Photo Upload */}
                      <div className="flex flex-col items-center mb-6">
                           <div className="relative group">
                               <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-gray-200 overflow-hidden flex items-center justify-center">
                                   {formData.photoUrl ? (
                                       <img src={formData.photoUrl} className="w-full h-full object-cover" alt="Profile" />
                                   ) : (
                                       <Users size={48} className="text-gray-400" />
                                   )}
                               </div>
                               {/* Upload Button overlay */}
                               <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer shadow-sm hover:bg-blue-700 transition-all hover:scale-110">
                                   <Camera size={14} />
                                   <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                               </label>
                           </div>
                           <p className="text-xs text-gray-400 mt-2">แตะที่กล้องเพื่อเปลี่ยนรูป (เฉพาะไฟล์ภาพ)</p>
                      </div>

                      {/* Section 1: Basic Info */}
                      <div>
                          <h4 className="text-sm font-bold text-blue-600 mb-3 border-b pb-1">1. ข้อมูลพื้นฐาน (Basic Info)</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="md:col-span-2">
                                  <label className="text-xs font-bold text-gray-700">ชื่อ-นามสกุล *</label>
                                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border p-2 rounded mt-1" />
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-700">ตำแหน่ง (Position)</label>
                                  <input 
                                    list="positions" 
                                    value={formData.position} 
                                    onChange={e => setFormData({...formData, position: e.target.value})} 
                                    className="w-full border p-2 rounded mt-1" 
                                  />
                                  <datalist id="positions">
                                      {jobPositions.map(p => <option key={p} value={p}/>)}
                                  </datalist>
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-700">Role (สิทธิ์ในระบบ)</label>
                                  <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})} className="w-full border p-2 rounded mt-1">
                                      {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                                  </select>
                              </div>
                          </div>
                      </div>

                      {/* Section 2: Contact & Login */}
                      <div>
                          <h4 className="text-sm font-bold text-orange-600 mb-3 border-b pb-1">2. การติดต่อและเข้าระบบ (Contact & Login)</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                  <label className="text-xs font-bold text-gray-700">เบอร์โทรศัพท์</label>
                                  <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border p-2 rounded mt-1" />
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-700">อีเมล (Email)</label>
                                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border p-2 rounded mt-1" />
                              </div>
                              <div className="md:col-span-2 bg-gray-100 p-3 rounded-lg border border-gray-200">
                                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1 mb-1"><Lock size={12}/> รหัสผ่านสำหรับเข้าใช้งาน (Password)</label>
                                  <div className="relative">
                                      <input 
                                        type={showPassword ? "text" : "password"} 
                                        value={formData.password} 
                                        onChange={e => setFormData({...formData, password: e.target.value})} 
                                        className="w-full border p-2 rounded pr-10"
                                        placeholder="ตั้งรหัสผ่าน..."
                                      />
                                      <button 
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                                      >
                                          {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                                      </button>
                                  </div>
                                  <p className="text-[10px] text-gray-500 mt-1">* เฉพาะ Admin สามารถกำหนดรหัสผ่านได้</p>
                              </div>
                          </div>
                      </div>

                      {/* Section 3: Salary & Bank */}
                      <div>
                          <h4 className="text-sm font-bold text-green-600 mb-3 border-b pb-1">3. เงินเดือนและบัญชี (Payroll)</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                  <label className="text-xs font-bold text-gray-700">รูปแบบการจ้าง</label>
                                  <select value={formData.salaryType} onChange={e => setFormData({...formData, salaryType: e.target.value as any})} className="w-full border p-2 rounded mt-1">
                                      <option value="รายเดือน">รายเดือน</option>
                                      <option value="รายวัน/รายจ๊อบ">รายวัน/รายจ๊อบ</option>
                                  </select>
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-700">ฐานเงินเดือน (บาท)</label>
                                  <input type="number" value={formData.baseSalary} onChange={e => setFormData({...formData, baseSalary: Number(e.target.value)})} className="w-full border p-2 rounded mt-1" />
                              </div>
                              <div className="md:col-span-2">
                                  <label className="text-xs font-bold text-gray-700">เลขที่บัญชี (ธนาคาร - เลขบัญชี)</label>
                                  <input type="text" value={formData.bankAccount} onChange={e => setFormData({...formData, bankAccount: e.target.value})} className="w-full border p-2 rounded mt-1" />
                              </div>
                          </div>
                      </div>

                      {/* Section 4: Personal Details */}
                      <div>
                          <h4 className="text-sm font-bold text-purple-600 mb-3 border-b pb-1">4. ข้อมูลส่วนตัว (Personal Details)</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                  <label className="text-xs font-bold text-gray-700">เลขบัตรประชาชน</label>
                                  <input type="text" value={formData.personalId} onChange={e => setFormData({...formData, personalId: e.target.value})} className="w-full border p-2 rounded mt-1" />
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-700">วันเกิด</label>
                                  <input type="date" value={formData.birthDate} onChange={e => setFormData({...formData, birthDate: e.target.value})} className="w-full border p-2 rounded mt-1" />
                              </div>
                              <div className="md:col-span-2">
                                  <label className="text-xs font-bold text-gray-700">ที่อยู่ตามทะเบียนบ้าน/ปัจจุบัน</label>
                                  <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full border p-2 rounded mt-1" rows={2} />
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-700">วันที่เริ่มงาน</label>
                                  <input type="date" value={formData.joinedDate} onChange={e => setFormData({...formData, joinedDate: e.target.value})} className="w-full border p-2 rounded mt-1" />
                              </div>
                          </div>
                      </div>

                      <div className="pt-4 flex gap-3 border-t">
                          <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 text-gray-500 border rounded-lg hover:bg-gray-50">ยกเลิก</button>
                          <button onClick={handleSave} className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 font-bold flex items-center justify-center gap-2">
                              <Save size={18} /> บันทึกข้อมูล
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default HRModule;