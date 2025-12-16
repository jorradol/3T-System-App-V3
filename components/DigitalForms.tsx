import React, { useState, useRef } from 'react';
import { FileText, ClipboardCheck, AlertTriangle, PenTool, Receipt, X, Save, CheckCircle, Search, Eraser, Box, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import { Job, Customer, FinancialRecord, Role, Phase, Asset } from '../types';

interface DigitalFormsProps {
  jobs: Job[];
  customers: Customer[];
  currentRole: Role;
  assets: Asset[];
  onAddJob: (job: Job) => void;
  onUpdateJob: (job: Job) => void;
  onAddFinanceRecord: (record: FinancialRecord) => void;
  onSendMessage: (text: string, imageUrl?: string) => void;
  onAddAsset: (asset: Asset) => void;
  onUpdateAsset?: (asset: Asset) => void; // New Prop for approval
}

const DigitalForms: React.FC<DigitalFormsProps> = ({ 
  jobs, customers, currentRole, assets,
  onAddJob, onUpdateJob, onAddFinanceRecord, onSendMessage, onAddAsset, onUpdateAsset
}) => {
  const [activeForm, setActiveForm] = useState<string | null>(null);

  const forms = [
    { 
      id: 'quote', 
      title: 'สร้างใบเสนอราคา (Quotation)', 
      desc: 'สำหรับลูกค้าใหม่ ส่ง Line ได้ทันที',
      icon: FileText,
      color: 'bg-blue-100 text-blue-700 border-blue-200',
      allowedRoles: [Role.MD, Role.MANAGER]
    },
    { 
      id: 'receipt', 
      title: 'ออกใบเสร็จรับเงิน (Receipt)', 
      desc: 'สำหรับรับเงินมัดจำ/งวดสุดท้าย',
      icon: Receipt,
      color: 'bg-green-100 text-green-700 border-green-200',
      allowedRoles: [Role.MD]
    },
    { 
      id: 'qc', 
      title: 'ฟอร์ม QC อุปกรณ์', 
      desc: 'บังคับทำก่อนเอาของขึ้นรถ',
      icon: ClipboardCheck,
      color: 'bg-purple-100 text-purple-700 border-purple-200',
      allowedRoles: [Role.TECH, Role.MANAGER]
    },
    { 
      id: 'handover', 
      title: 'ใบส่งมอบงาน (E-Sign)', 
      desc: 'ให้ลูกค้าเซ็นรับของหน้างาน',
      icon: PenTool,
      color: 'bg-orange-100 text-orange-700 border-orange-200',
      allowedRoles: [Role.TECH, Role.MANAGER]
    },
    { 
        id: 'asset',
        title: 'ขึ้นทะเบียนทรัพย์สิน (Asset)',
        desc: 'สร้าง Serial Number อัตโนมัติ',
        icon: Box,
        color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        allowedRoles: [Role.MD, Role.MANAGER, Role.TECH]
    },
    { 
      id: 'incident', 
      title: 'แจ้งอุปกรณ์เสียหาย', 
      desc: 'ถ่ายรูปแจ้งซ่อม/เคลมประกัน',
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-700 border-red-200',
      allowedRoles: [Role.TECH, Role.MANAGER, Role.MD]
    },
  ];

  // --- SUB-COMPONENTS FOR EACH FORM ---

  // 1. QUOTATION FORM
  const QuotationForm = () => {
    const [formData, setFormData] = useState({
        clientName: '',
        date: new Date().toISOString().split('T')[0],
        items: [{ desc: '', price: 0 }]
    });

    const addItem = () => setFormData({...formData, items: [...formData.items, { desc: '', price: 0 }]});
    const updateItem = (index: number, field: string, value: any) => {
        const newItems = [...formData.items];
        (newItems as any)[index][field] = value;
        setFormData({...formData, items: newItems});
    };
    const total = formData.items.reduce((sum, item) => sum + Number(item.price), 0);

    const handleSubmit = () => {
        if(!formData.clientName || total === 0) return alert('กรุณากรอกข้อมูลให้ครบถ้วน');
        
        const newJob: Job = {
            id: `J-${Math.floor(Math.random() * 10000)}`,
            title: `งานเช่า - ${formData.clientName}`,
            clientName: formData.clientName,
            date: formData.date,
            amount: total,
            phase: Phase.SALES,
            isQuotationSent: true,
            isDepositReceived: false,
            isQCPassed: false, isAssetTagged: false, isGoBagReady: false,
            logisticsStatus: 'รอจอง', isInstalled: false, isSigned: false,
            isItemsCollected: false, isReviewRequested: false, isReceiptIssued: false, isTaxDocReceived: false,
            history: [{ timestamp: new Date().toLocaleString('th-TH'), action: 'สร้างใบเสนอราคา', actor: currentRole }]
        };
        onAddJob(newJob);
        setActiveForm(null);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-gray-700">ชื่อลูกค้า/บริษัท</label>
                    <input type="text" className="w-full border p-2 rounded" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-700">วันที่ใช้งาน</label>
                    <input type="date" className="w-full border p-2 rounded" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-700 mb-2 block">รายการสินค้า</label>
                {formData.items.map((item, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                        <input type="text" placeholder="รายละเอียดสินค้า" className="flex-grow border p-2 rounded text-sm" value={item.desc} onChange={e => updateItem(idx, 'desc', e.target.value)} />
                        <input type="number" placeholder="ราคา" className="w-24 border p-2 rounded text-sm" value={item.price} onChange={e => updateItem(idx, 'price', Number(e.target.value))} />
                    </div>
                ))}
                <button onClick={addItem} className="text-sm text-blue-600 underline">+ เพิ่มรายการ</button>
            </div>
            <div className="flex justify-between items-center border-t pt-2 font-bold text-lg">
                <span>ยอดรวมสุทธิ</span>
                <span className="text-blue-600">฿{total.toLocaleString()}</span>
            </div>
            <button onClick={handleSubmit} className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold">ออกใบเสนอราคา (Create)</button>
        </div>
    );
  };

  // 2. RECEIPT FORM
  const ReceiptForm = () => {
    const [selectedJobId, setSelectedJobId] = useState('');
    const [amount, setAmount] = useState(0);
    const [isDeposit, setIsDeposit] = useState(true);

    const selectedJob = jobs.find(j => j.id === selectedJobId);

    const handleSubmit = () => {
        if(!selectedJob || amount <= 0) return alert('กรุณาเลือกงานและระบุจำนวนเงิน');

        const record: FinancialRecord = {
            id: `R-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            description: `รับเงิน${isDeposit ? 'มัดจำ' : 'งวดสุดท้าย'} - ${selectedJob.title}`,
            amount: amount,
            type: 'รายรับ',
            category: 'การขาย'
        };
        onAddFinanceRecord(record);

        // Update Job Status
        const updatedJob = { ...selectedJob };
        if(isDeposit) {
            updatedJob.isDepositReceived = true;
            if(updatedJob.phase === Phase.SALES) updatedJob.phase = Phase.PREP;
            updatedJob.history.unshift({ timestamp: new Date().toLocaleString(), action: 'รับเงินมัดจำ', actor: currentRole });
        } else {
            updatedJob.isReceiptIssued = true;
            updatedJob.history.unshift({ timestamp: new Date().toLocaleString(), action: 'ออกใบเสร็จรับเงิน', actor: currentRole });
        }
        onUpdateJob(updatedJob);
        setActiveForm(null);
    };

    return (
        <div className="space-y-4">
             <div>
                <label className="text-xs font-bold text-gray-700">เลือกงาน (Job)</label>
                <select className="w-full border p-2 rounded" value={selectedJobId} onChange={e => {
                    setSelectedJobId(e.target.value);
                    const j = jobs.find(job => job.id === e.target.value);
                    if(j) setAmount(j.amount);
                }}>
                    <option value="">-- เลือกงาน --</option>
                    {jobs.map(j => <option key={j.id} value={j.id}>{j.id} - {j.title}</option>)}
                </select>
            </div>
            <div className="flex gap-4">
                <label className="flex items-center gap-2">
                    <input type="radio" checked={isDeposit} onChange={() => setIsDeposit(true)} /> มัดจำ (Deposit)
                </label>
                <label className="flex items-center gap-2">
                    <input type="radio" checked={!isDeposit} onChange={() => setIsDeposit(false)} /> งวดสุดท้าย (Final)
                </label>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-700">จำนวนเงิน (บาท)</label>
                <input type="number" className="w-full border p-2 rounded text-lg font-bold text-green-700" value={amount} onChange={e => setAmount(Number(e.target.value))} />
            </div>
            <button onClick={handleSubmit} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold">ยืนยันรับเงิน (Confirm)</button>
        </div>
    );
  };

  // 3. QC FORM
  const QCForm = () => {
    const prepJobs = jobs.filter(j => j.phase === Phase.PREP);
    const [selectedJobId, setSelectedJobId] = useState('');
    const [checklist, setChecklist] = useState({
        screenClean: false, cablesOk: false, touchTest: false, softwareReady: false
    });

    const handleSubmit = () => {
        const job = jobs.find(j => j.id === selectedJobId);
        if(!job) return;
        
        const updatedJob = { 
            ...job, 
            isQCPassed: true, 
            qcChecklist: checklist,
            history: [...job.history, { timestamp: new Date().toLocaleString(), action: 'ผ่าน QC (Digital Form)', actor: currentRole }]
        };
        onUpdateJob(updatedJob);
        setActiveForm(null);
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="text-xs font-bold text-gray-700">เลือกงานที่กำลังเตรียม (Phase 2)</label>
                <select className="w-full border p-2 rounded" value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)}>
                    <option value="">-- เลือกงาน --</option>
                    {prepJobs.map(j => <option key={j.id} value={j.id}>{j.id} - {j.title}</option>)}
                </select>
            </div>
            {selectedJobId && (
                <div className="bg-gray-50 p-4 rounded-lg space-y-3 border">
                     <label className="flex items-center gap-3"><input type="checkbox" checked={checklist.screenClean} onChange={e => setChecklist({...checklist, screenClean: e.target.checked})} className="w-5 h-5 accent-purple-600"/> 1. ทำความสะอาดหน้าจอ</label>
                     <label className="flex items-center gap-3"><input type="checkbox" checked={checklist.cablesOk} onChange={e => setChecklist({...checklist, cablesOk: e.target.checked})} className="w-5 h-5 accent-purple-600"/> 2. เช็คสายสัญญาณ (HDMI/USB)</label>
                     <label className="flex items-center gap-3"><input type="checkbox" checked={checklist.touchTest} onChange={e => setChecklist({...checklist, touchTest: e.target.checked})} className="w-5 h-5 accent-purple-600"/> 3. ทดสอบระบบ Touch</label>
                     <label className="flex items-center gap-3"><input type="checkbox" checked={checklist.softwareReady} onChange={e => setChecklist({...checklist, softwareReady: e.target.checked})} className="w-5 h-5 accent-purple-600"/> 4. ติดตั้งโปรแกรมครบ</label>
                </div>
            )}
            <button 
                onClick={handleSubmit} 
                disabled={!selectedJobId || !Object.values(checklist).every(Boolean)}
                className="w-full bg-purple-600 text-white py-3 rounded-lg font-bold disabled:opacity-50"
            >
                บันทึกผล QC
            </button>
        </div>
    );
  };

  // 4. HANDOVER FORM (E-SIGNATURE)
  const HandoverForm = () => {
    const executionJobs = jobs.filter(j => j.phase === Phase.EXECUTION && !j.isSigned);
    const [selectedJobId, setSelectedJobId] = useState('');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);

    // Canvas Logic
    const startDrawing = (e: any) => {
        const canvas = canvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || e.touches[0].clientX) - rect.left;
        const y = (e.clientY || e.touches[0].clientY) - rect.top;
        
        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: any) => {
        if(!isDrawing) return;
        const canvas = canvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || e.touches[0].clientX) - rect.left;
        const y = (e.clientY || e.touches[0].clientY) - rect.top;

        ctx.lineTo(x, y);
        ctx.stroke();
        setHasSignature(true);
    };

    const stopDrawing = () => setIsDrawing(false);
    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if(canvas) {
            const ctx = canvas.getContext('2d');
            ctx?.clearRect(0, 0, canvas.width, canvas.height);
            setHasSignature(false);
        }
    };

    const handleSubmit = () => {
        const job = jobs.find(j => j.id === selectedJobId);
        if(!job || !hasSignature) return alert('กรุณาเซ็นชื่อก่อนบันทึก');

        // In real app, convert canvas to blob/image URL
        // const signatureUrl = canvasRef.current?.toDataURL();

        const updatedJob = {
            ...job,
            isSigned: true,
            isInstalled: true,
            history: [...job.history, { timestamp: new Date().toLocaleString(), action: 'ลูกค้าเซ็นรับของ (E-Sign)', actor: 'Customer' }]
        };
        onUpdateJob(updatedJob);
        setActiveForm(null);
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="text-xs font-bold text-gray-700">เลือกงาน (Phase 3)</label>
                <select className="w-full border p-2 rounded" value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)}>
                    <option value="">-- เลือกงานที่ต้องส่งมอบ --</option>
                    {executionJobs.map(j => <option key={j.id} value={j.id}>{j.title} ({j.clientName})</option>)}
                </select>
            </div>
            
            <div className="border rounded-lg p-2 bg-gray-50">
                <p className="text-xs text-gray-500 mb-2">ลายเซ็นลูกค้า (Sign Here):</p>
                <canvas 
                    ref={canvasRef}
                    width={320} height={150}
                    className="bg-white border border-gray-300 w-full rounded cursor-crosshair touch-none"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                />
                <button onClick={clearCanvas} className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <Eraser size={12}/> ล้างลายเซ็น
                </button>
            </div>

            <button 
                onClick={handleSubmit} 
                disabled={!selectedJobId || !hasSignature}
                className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold disabled:opacity-50"
            >
                ยืนยันการส่งมอบ
            </button>
        </div>
    );
  };

  // 5. ASSET REGISTRATION FORM
  const AssetForm = () => {
    // Generate Serial Number Logic
    const generateNextSerial = () => {
        const date = new Date();
        const year = date.getFullYear().toString().slice(-2); // 23
        const month = (date.getMonth() + 1).toString().padStart(2, '0'); // 10
        // Find assets with matching YYMM pattern to determine running number
        const prefix = `3T-${year}${month}`;
        const existingRunners = assets
            .filter(a => a.serialNumber.startsWith(prefix))
            .map(a => parseInt(a.serialNumber.split('-')[2]));
        
        const nextRun = existingRunners.length > 0 ? Math.max(...existingRunners) + 1 : 1;
        return `${prefix}-${String(nextRun).padStart(4, '0')}`;
    };

    const [newAsset, setNewAsset] = useState<Partial<Asset>>({
        name: '',
        type: 'TouchScreen',
        brand: '',
        model: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        price: 0,
        status: 'Available',
        photoUrl: '',
        serialNumber: generateNextSerial()
    });

    const pendingAssets = assets.filter(a => !a.isApproved);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setNewAsset({ ...newAsset, photoUrl: URL.createObjectURL(file) });
        }
    };

    const handleSubmit = () => {
        if(!newAsset.name || !newAsset.price) return alert('กรุณากรอกชื่อและราคา');

        const finalAsset: Asset = {
            id: `A-${Date.now()}`,
            serialNumber: newAsset.serialNumber!, // Use the one in state
            name: newAsset.name!,
            type: newAsset.type as any,
            brand: newAsset.brand || '',
            model: newAsset.model || '',
            purchaseDate: newAsset.purchaseDate!,
            price: Number(newAsset.price),
            status: 'Available',
            photoUrl: newAsset.photoUrl,
            registeredBy: currentRole,
            registeredDate: new Date().toISOString(),
            isApproved: currentRole === Role.MD ? true : false // Only MD approves instantly
        };
        onAddAsset(finalAsset);
        setActiveForm(null);
    };

    const handleApprove = (asset: Asset) => {
        if (onUpdateAsset) {
            onUpdateAsset({ ...asset, isApproved: true });
        }
    };

    return (
        <div className="space-y-4">
            {/* Approval Section for MD */}
            {currentRole === Role.MD && pendingAssets.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
                    <h4 className="font-bold text-yellow-800 mb-2 flex items-center gap-2">
                        <ShieldCheck size={18} /> รายการรออนุมัติ ({pendingAssets.length})
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                        {pendingAssets.map(asset => (
                            <div key={asset.id} className="bg-white p-2 rounded border flex justify-between items-center text-sm">
                                <div>
                                    <p className="font-bold">{asset.name}</p>
                                    <p className="text-xs text-gray-500">{asset.serialNumber} • ฿{asset.price.toLocaleString()}</p>
                                    <p className="text-[10px] text-gray-400">โดย: {asset.registeredBy}</p>
                                </div>
                                <button 
                                    onClick={() => handleApprove(asset)}
                                    className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                                >
                                    อนุมัติ
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-lg text-center">
                <p className="text-xs text-indigo-500 uppercase font-bold">Generated Serial Number</p>
                <p className="text-2xl font-mono font-bold text-indigo-700 tracking-wider">{newAsset.serialNumber}</p>
            </div>

            <div className="space-y-3">
                <div>
                    <label className="text-xs font-bold text-gray-700">ชื่อทรัพย์สิน *</label>
                    <input type="text" className="w-full border p-2 rounded" placeholder="เช่น จอทัชสกรีน 55 นิ้ว" value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})} />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                     <div>
                        <label className="text-xs font-bold text-gray-700">ประเภท</label>
                        <select className="w-full border p-2 rounded" value={newAsset.type} onChange={e => setNewAsset({...newAsset, type: e.target.value as any})}>
                            <option value="TouchScreen">จอ Touch Screen</option>
                            <option value="Kiosk">ตู้ Kiosk</option>
                            <option value="Computer">คอมพิวเตอร์/Mini PC</option>
                            <option value="Accessory">อุปกรณ์เสริม (สาย/ขาตั้ง)</option>
                            <option value="Other">อื่นๆ</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-700">ราคาซื้อ (บาท) *</label>
                        <input type="number" className="w-full border p-2 rounded" value={newAsset.price} onChange={e => setNewAsset({...newAsset, price: Number(e.target.value)})} />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-bold text-gray-700">ยี่ห้อ (Brand)</label>
                        <input type="text" className="w-full border p-2 rounded" value={newAsset.brand} onChange={e => setNewAsset({...newAsset, brand: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-700">รุ่น (Model)</label>
                        <input type="text" className="w-full border p-2 rounded" value={newAsset.model} onChange={e => setNewAsset({...newAsset, model: e.target.value})} />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-700">วันที่ซื้อ</label>
                    <input type="date" className="w-full border p-2 rounded" value={newAsset.purchaseDate} onChange={e => setNewAsset({...newAsset, purchaseDate: e.target.value})} />
                </div>

                <div className="border border-dashed border-gray-300 p-3 rounded-lg bg-gray-50">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                        <ImageIcon size={16}/> รูปถ่ายทรัพย์สิน (ถ้ามี)
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </label>
                    {newAsset.photoUrl && (
                        <div className="mt-2 h-32 w-full rounded overflow-hidden bg-gray-200">
                            <img src={newAsset.photoUrl} className="w-full h-full object-contain" />
                        </div>
                    )}
                </div>
            </div>

            <button onClick={handleSubmit} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-lg mt-2">
                {currentRole === Role.MD ? 'บันทึกและอนุมัติทันที' : 'บันทึก (รอ MD อนุมัติ)'}
            </button>
        </div>
    );
  };

  // 6. INCIDENT FORM
  const IncidentForm = () => {
    const [desc, setDesc] = useState('');
    const handleSubmit = () => {
        if(!desc) return;
        onSendMessage(`[แจ้งซ่อม/อุบัติเหตุ] ${desc}`, ''); // Send to Internal Chat
        alert('ส่งรายงานแจ้งซ่อมไปยังทีม Tech แล้ว');
        setActiveForm(null);
    };

    return (
        <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded border border-red-200">
                <p className="text-sm text-red-800 font-bold mb-2">รายละเอียดความเสียหาย/อาการเสีย</p>
                <textarea 
                    className="w-full p-2 border rounded" 
                    rows={4} 
                    value={desc} 
                    onChange={e => setDesc(e.target.value)}
                    placeholder="ระบุอาการ เช่น จอเป็นเส้น, ทัชสกรีนไม่ติด, ขาตั้งหัก..."
                />
            </div>
            <button onClick={handleSubmit} className="w-full bg-red-600 text-white py-3 rounded-lg font-bold">แจ้งทีมช่างทันที</button>
        </div>
    );
  };

  return (
    <div className="space-y-6 pb-20 relative">
      <div className="flex items-center justify-between">
         <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <FileText className="text-blue-600" />
            แบบฟอร์มดิจิทัล (Digital Forms)
         </h2>
         <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded border border-green-200 flex items-center gap-1">
            <CheckCircle size={12} /> ระบบออนไลน์
         </span>
      </div>
      
      <p className="text-gray-500 text-sm">เลือกแบบฟอร์มด้านล่างเพื่อดำเนินการ ข้อมูลจะถูกบันทึกเข้าระบบทันที</p>

      {/* Form Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {forms.map(form => {
           const isAllowed = form.allowedRoles.includes(currentRole);
           return (
            <div 
                key={form.id} 
                onClick={() => isAllowed && setActiveForm(form.id)}
                className={`p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5 transition-all relative ${isAllowed ? 'bg-white hover:border-blue-400 hover:shadow-md cursor-pointer active:scale-[0.98]' : 'bg-gray-100 opacity-60 cursor-not-allowed'}`}
            >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner ${form.color} border`}>
                    <form.icon size={28} />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-lg leading-tight">{form.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{form.desc}</p>
                </div>
                {!isAllowed && (
                    <div className="absolute top-2 right-2 text-xs bg-gray-200 text-gray-500 px-2 py-1 rounded">
                        No Access
                    </div>
                )}
            </div>
           );
        })}
      </div>

      {/* MODAL FOR ACTIVE FORM */}
      {activeForm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in backdrop-blur-sm">
              <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
                  <div className="p-4 border-b flex justify-between items-center bg-gray-50 sticky top-0 z-10">
                      <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                          {forms.find(f => f.id === activeForm)?.icon && React.createElement(forms.find(f => f.id === activeForm)!.icon, { size: 20, className: 'text-blue-600' })}
                          {forms.find(f => f.id === activeForm)?.title.split('(')[0]}
                      </h3>
                      <button onClick={() => setActiveForm(null)} className="p-1 hover:bg-gray-200 rounded-full"><X size={20} className="text-gray-500" /></button>
                  </div>
                  
                  <div className="p-6">
                      {activeForm === 'quote' && <QuotationForm />}
                      {activeForm === 'receipt' && <ReceiptForm />}
                      {activeForm === 'qc' && <QCForm />}
                      {activeForm === 'handover' && <HandoverForm />}
                      {activeForm === 'incident' && <IncidentForm />}
                      {activeForm === 'asset' && <AssetForm />}
                  </div>
              </div>
          </div>
      )}

      {/* Tip Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100 mt-4">
          <h4 className="font-bold text-blue-900 mb-2 text-sm flex items-center gap-2">
            💡 ทิปการใช้งาน
          </h4>
          <ul className="text-xs md:text-sm text-blue-800 space-y-2">
              <li className="flex gap-2"><span className="text-blue-500">•</span> ข้อมูลจะถูกบันทึกลงใน Job History โดยอัตโนมัติ</li>
              <li className="flex gap-2"><span className="text-blue-500">•</span> การออกใบเสร็จจะไปเพิ่มยอดในระบบบัญชีทันที</li>
              <li className="flex gap-2"><span className="text-blue-500">•</span> การขึ้นทะเบียนทรัพย์สินโดย Manager/Tech ต้องรอ MD อนุมัติ</li>
          </ul>
      </div>
    </div>
  );
};

export default DigitalForms;