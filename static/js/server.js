// ==================================================================
// النسخة النهائية الكاملة والمُصححة - server.js (مع زر الطباعة)
// ==================================================================
'use strict';

const RecruitmentIcon=()=>(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 24 24',fill:'currentColor',style:{width:'1.5rem',height:'1.5rem'}},React.createElement('path',{d:'M12 2a5 5 0 0 0-5 5c0 1.43.62 2.7 1.59 3.61L4 16.17V19h16v-2.83l-4.59-5.56A4.98 4.98 0 0 0 17 7a5 5 0 0 0-5-5zm0 2a3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3z'}    )));
const ChatIcon=()=>(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 24 24',fill:'currentColor',style:{width:'1.5rem',height:'1.5rem'}},React.createElement('path',{d:'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z'}    )));
const SettingsIcon=()=>(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 24 24',fill:'currentColor',style:{width:'1.5rem',height:'1.5rem'}},React.createElement('path',{d:'M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61-.25-1.17.59-1.69-.98l-2.49-1c-.23-.09-.49 0-.61-.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19-.15-.24.42.12.64l2 3.46c.12.22.39.3.61-.22l2.49-1c.52.4 1.08.73 1.69-.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59-1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z'}    )));
const Header=()=>(React.createElement('header',null,React.createElement('div',{className:'w-8 h-8'}),React.createElement('div',{className:'text-center'},React.createElement('h1',null,'AL-ETEHAD'),React.createElement('p',null,'مساعد التوظيف الذكي')),React.createElement('div',{className:'w-8 h-8'})));
const Sidebar=({activeTab,setActiveTab,onOpenSettings})=>{const navItems=[{id:'recruitment',label:'التوظيف الذكي',icon:React.createElement(RecruitmentIcon)},{id:'chat',label:'المحادثة الذكية',icon:React.createElement(ChatIcon)}];return React.createElement('aside',null,React.createElement('nav',null,React.createElement('ul',null,navItems.map(item=>React.createElement('li',{key:item.id},React.createElement('button',{onClick:()=>setActiveTab(item.id),className:activeTab===item.id?'active':''},item.icon,React.createElement('span',null,item.label)))))),React.createElement('div',{className:'mt-auto pt-4 border-t'},React.createElement('button',{onClick:onOpenSettings},React.createElement(SettingsIcon),React.createElement('span',null,'إعدادات'))));};

const SettingsModal = ({ isOpen, onClose, onSave, currentSettings }) => {
    if (!isOpen) return null;
    const [settings, setSettings] = React.useState(currentSettings);
    const [testStatus, setTestStatus] = React.useState('idle');
    const [testMessage, setTestMessage] = React.useState('');

    const modelOptions = [
        { id: 'gemini', name: 'Google Gemini' },
        { id: 'openai', name: 'OpenAI (GPT)' },
        { id: 'groq', name: 'Groq (Llama3)' },
    ];

    const handleModelChange = (e) => {
        setSettings({ ...settings, activeModel: e.target.value });
        setTestStatus('idle'); setTestMessage('');
    };

    const handleApiKeyChange = (model, key) => {
        const newApiKeys = { ...settings.apiKeys, [model]: key };
        setSettings({ ...settings, apiKeys: newApiKeys });
        setTestStatus('idle'); setTestMessage('');
    };

    const handleTestKey = async () => {
        const apiKey = settings.apiKeys[settings.activeModel];
        if (!apiKey) {
            setTestStatus('error'); setTestMessage('يرجى إدخال مفتاح API أولاً.');
            return;
        }
        setTestStatus('testing'); setTestMessage('جاري اختبار المفتاح...');
        try {
            const response = await fetch('/test_api', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ apiKey: apiKey, modelProvider: settings.activeModel })
            });
            const result = await response.json();
            if (!response.ok) { throw new Error(result.error || 'فشل الاختبار'); }
            setTestStatus('success'); setTestMessage(result.message);
        } catch (err) {
            setTestStatus('error'); setTestMessage(err.message);
        }
    };

    const handleSave = () => { onSave(settings); };
    const getTestMessageColor = () => {
        if (testStatus === 'success') return '#4ade80';
        if (testStatus === 'error') return '#f87171';
        return '#8b949e';
    };

    return React.createElement('div', { className: 'modal-overlay', onClick: onClose },
        React.createElement('div', { className: 'modal-content', onClick: e => e.stopPropagation() },
            React.createElement('h2', null, 'إعدادات النماذج'),
            React.createElement('div', { className: 'space-y-6' },
                React.createElement('div', null,
                    React.createElement('label', { htmlFor: 'modelProvider' }, 'اختر النموذج'),
                    React.createElement('select', { id: 'modelProvider', value: settings.activeModel, onChange: handleModelChange, className: 'modal-input' },
                        modelOptions.map(opt => React.createElement('option', { key: opt.id, value: opt.id }, opt.name))
                    )
                ),
                React.createElement('div', null,
                    React.createElement('label', { htmlFor: 'apiKey' }, `مفتاح API لـ ${modelOptions.find(o => o.id === settings.activeModel)?.name}`),
                    React.createElement('div', { style: { display: 'flex', gap: '0.5rem' } },
                        React.createElement('input', { id: 'apiKey', type: 'password', value: settings.apiKeys[settings.activeModel] || '', onChange: e => handleApiKeyChange(settings.activeModel, e.target.value), placeholder: 'أدخل مفتاح الـ API هنا', className: 'modal-input', style: { flexGrow: 1 } }),
                        React.createElement('button', { onClick: handleTestKey, disabled: testStatus === 'testing', className: 'btn-secondary' }, testStatus === 'testing' ? '...' : 'اختبار')
                    ),
                    testMessage && React.createElement('p', { style: { marginTop: '0.5rem', textAlign: 'center', minHeight: '1.25rem', color: getTestMessageColor(), fontWeight: '600' } }, testMessage)
                )
            ),
            React.createElement('div', { className: 'modal-buttons' },
                React.createElement('button', { onClick: onClose, className: 'btn-secondary' }, 'إلغاء'),
                React.createElement('button', { onClick: handleSave, className: 'btn-primary-modal' }, 'حفظ الإعدادات')
            )
        )
    );
};

const Recruitment = ({ settings }) => {
    const [jobDescription, setJobDescription] = React.useState('');
    const [cvText, setCvText] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const [analysisResult, setAnalysisResult] = React.useState(null);
    const [suggestedJobs, setSuggestedJobs] = React.useState([]);
    const [error, setError] = React.useState(null);
    const [currentDate, setCurrentDate] = React.useState(new Date().toISOString().split('T')[0]);
    const [candidateDob, setCandidateDob] = React.useState('');

    const performServerRequest = async (currentJobDesc) => {
        const activeModel = settings.activeModel;
        const apiKey = settings.apiKeys[activeModel];
        if (!cvText.trim()) { setError('يرجى إدخال نص السيرة الذاتية أولاً.'); return; }
        if (!apiKey) { setError(`يرجى إدخال مفتاح API لنموذج ${activeModel.toUpperCase()} في الإعدادات أولاً.`); return; }

        setIsLoading(true); setError(null); setAnalysisResult(null); setSuggestedJobs([]);
        try {
            const body = { modelProvider: activeModel, apiKey, jobDescription: currentJobDesc, cvText, currentDate, candidateDob };
            const response = await fetch('/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            if (!response.ok) { const errData = await response.json(); throw new Error(errData.error || `خطأ من الخادم: ${response.statusText}`); }
            const result = await response.json();
            if (result.suggestions) { setSuggestedJobs(result.suggestions); } else { setAnalysisResult(result); }
        } catch (err) { console.error('Error:', err); setError(err.message || 'فشل الاتصال بالخادم.'); } finally { setIsLoading(false); }
    };

    const handleInitialAnalysis = () => { performServerRequest(jobDescription); };
    const handleSelectJob = (selectedJob) => { setJobDescription(selectedJob); performServerRequest(selectedJob); };

    const handlePrint = () => {
        const printArea = document.getElementById('analysis-results-content');
        if (!printArea) return;

        const printWindow = window.open('', '_blank');
        printWindow.document.write('<html><head><title>طباعة نتائج التحليل</title>');
        printWindow.document.write('<link rel="stylesheet" href="/static/css/style.css" type="text/css" media="all" />');
        printWindow.document.write('</head><body>');
        printWindow.document.write(printArea.innerHTML);
        printWindow.document.write('</body></html>');

        printWindow.document.close();
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
            printWindow.close();
        }, 500);
    };

    return React.createElement('div', null,
        React.createElement('h2', { style: { fontSize: '1.875rem', fontWeight: '700', marginBottom: '1.5rem', backgroundImage: 'linear-gradient(to right, #34d399, #38bdf8)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } }, 'التوظيف الذكي بمساعدة AL-ETEHAD'),
        React.createElement('div', { className: 'grid grid-cols-2 gap-8' },
            React.createElement('div', { className: 'card space-y-4' },
                React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                    React.createElement('div', null, React.createElement('label', { htmlFor: 'candidateDob' }, 'تاريخ ميلاد المرشح'), React.createElement('input', { type: 'date', id: 'candidateDob', value: candidateDob, onChange: e => setCandidateDob(e.target.value) })),
                    React.createElement('div', null, React.createElement('label', { htmlFor: 'currentDate' }, 'تاريخ اليوم'), React.createElement('input', { type: 'date', id: 'currentDate', value: currentDate, onChange: e => setCurrentDate(e.target.value) }))
                ),
                React.createElement('div', null, React.createElement('label', { htmlFor: 'jobDescription' }, 'المسمى الوظيفي (اختياري)'), React.createElement('textarea', { id: 'jobDescription', rows: 6, value: jobDescription, onChange: e => setJobDescription(e.target.value), placeholder: 'اتركه فارغاً لاقتراح وظائف بناءً على السيرة الذاتية' })),
                React.createElement('div', null, React.createElement('label', { htmlFor: 'cvText' }, 'السيرة الذاتية للمرشح'), React.createElement('textarea', { id: 'cvText', rows: 10, value: cvText, onChange: e => setCvText(e.target.value) })),
                React.createElement('button', { onClick: handleInitialAnalysis, disabled: isLoading, className: 'primary' }, isLoading ? `جاري التحليل عبر ${settings.activeModel.toUpperCase()}...` : 'تحليل / اقتراح')
            ),
            React.createElement('div', { className: 'card' },
                React.createElement('h3', { className: 'results-title' }, 'نتائج التحليل'),
                isLoading && React.createElement('p', { className: 'animate-pulse' }, 'يتصل بالخادم...'),
                error && React.createElement('p', { className: 'text-red-400' }, error),
                !analysisResult && suggestedJobs.length > 0 && React.createElement('div', { className: 'space-y-4' },
                    React.createElement('h4', { className: 'text-sky-400', style:{fontWeight: '600'} }, 'وظائف مقترحة بناءً على السيرة الذاتية:'),
                    suggestedJobs.map((job, index) => React.createElement('button', { key: index, onClick: () => handleSelectJob(job), style: { width: '100%', padding: '0.75rem', backgroundColor: '#21262d', borderRadius: '0.5rem', textAlign: 'right', cursor: 'pointer', color: '#c9d1d9', border: 'none' } }, job))
                ),
                analysisResult && React.createElement('div', null,
                    React.createElement('button', { onClick: handlePrint, className: 'print-button' }, '🖨️ طباعة النتائج'),
                    React.createElement('div', { id: 'analysis-results-content', className: 'space-y-5' },
                        React.createElement('div', { className: 'result-box', style: { textAlign: 'center' } },
                            React.createElement('h4', { style: { fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '0.25rem' } }, analysisResult.candidateName),
                            analysisResult.candidateAge && React.createElement('p', { style: { color: '#8b949e', fontWeight: '600' } }, `العمر: ${analysisResult.candidateAge} سنة`)
                        ),
                        React.createElement('div', null, React.createElement('p', { className: 'score' }, analysisResult.score, ' / 10'), React.createElement('p', { className: 'score-label' }, 'درجة التوافق')),
                        analysisResult.salarySuggestion && React.createElement('div', { className: 'result-box', style: { border: '1px solid #f59e0b' } },
                            React.createElement('h4', { className: 'text-yellow-400' }, 'توقع الراتب (شهريًا)'),
                            React.createElement('p', { style: { fontSize: '1.5rem', fontWeight: 'bold', color: 'white', textAlign: 'center', margin: '0.5rem 0' } }, `${analysisResult.salarySuggestion.min.toLocaleString()} - ${analysisResult.salarySuggestion.max.toLocaleString()} ${analysisResult.salarySuggestion.currency}`),
                            React.createElement('p', { style: { fontSize: '0.9rem', color: '#8b949e', textAlign: 'center' } }, analysisResult.salarySuggestion.justification)
                        ),
                        React.createElement('div', { className: 'result-box' }, React.createElement('h4', { className: 'text-sky-400' }, 'الملخص:'), React.createElement('p', { className: 'whitespace-pre-wrap' }, analysisResult.summary)),
                        React.createElement('div', { className: 'result-box' }, React.createElement('h4', { className: 'text-green-400' }, 'نقاط القوة:'), React.createElement('ul', { className: 'list-disc' }, analysisResult.strengths.map((s, i) => React.createElement('li', { key: i }, s)))),
                        React.createElement('div', { className: 'result-box' }, React.createElement('h4', { className: 'text-yellow-400' }, 'نقاط الضعف:'), React.createElement('ul', { className: 'list-disc' }, analysisResult.weaknesses.map((w, i) => React.createElement('li', { key: i }, w)))),
                        analysisResult.interviewQuestions && React.createElement('div', { className: 'result-box', style: { border: '1px solid #a78bfa' } },
                            React.createElement('h4', { className: 'text-violet-400' }, 'أسئلة مقترحة للمقابلة'),
                            analysisResult.interviewQuestions.map((item, index) => React.createElement('details', { key: index, className: 'interview-question' },
                                React.createElement('summary', null, item.question),
                                React.createElement('p', { className: 'ideal-answer' }, React.createElement('strong', null, 'إجابة نموذجية: '), item.idealAnswer)
                            ))
                        ),
                        analysisResult.developmentPlan && React.createElement('div', { className: 'result-box', style: { border: '1px solid #22d3ee' } },
                            React.createElement('h4', { className: 'text-cyan-400' }, analysisResult.developmentPlan.title),
                            analysisResult.developmentPlan.recommendations.map((rec, index) => React.createElement('div', { key: index, style: { marginTop: '1rem' } },
                                React.createElement('p', { style: { fontWeight: '600', color: '#c9d1d9' } }, `• ${rec.area}`),
                                React.createElement('p', { style: { paddingRight: '1rem', color: '#8b949e' } }, rec.suggestion)
                            ))
                        )
                    )
                ),
                !isLoading && !analysisResult && suggestedJobs.length === 0 && !error && React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#6b7280' } }, React.createElement('p', null, 'ستظهر نتائج التحليل أو الاقتراحات هنا.'))
            )
        )
    );
};

const App=()=>{
    const[activeTab,setActiveTab]=React.useState('recruitment');
    const[isSettingsOpen,setIsSettingsOpen]=React.useState(false);

    const getDefaultSettings = () => ({
        activeModel: 'gemini',
        apiKeys: {
            gemini: '',
            openai: '',
            groq: '',
        }
    });

    const[settings,setSettings]=React.useState(()=>{
        try {
            const stored = localStorage.getItem('hrAppSettings');
            if (stored) {
                const parsed = JSON.parse(stored);
                const defaultKeys = getDefaultSettings().apiKeys;
                const mergedKeys = { ...defaultKeys, ...parsed.apiKeys };
                return { ...getDefaultSettings(), ...parsed, apiKeys: mergedKeys };
            }
            return getDefaultSettings();
        } catch {
            return getDefaultSettings();
        }
    });

    React.useEffect(()=>{
        localStorage.setItem('hrAppSettings',JSON.stringify(settings))
    },[settings]);

    const handleSaveSettings=newSettings=>{
        setSettings(newSettings);
        setIsSettingsOpen(false);
    };

    const renderContent=()=>{
        switch(activeTab){
            case'recruitment':return React.createElement(Recruitment,{settings});
            case'chat':return React.createElement('div',{style:{textAlign:'center',color:'#6b7280',padding:'2rem'}},'واجهة المحادثة قيد التطوير حاليًا.');
            default:return React.createElement(Recruitment,{settings})
        }
    };

    return React.createElement('div',null,
        React.createElement(Header),
        React.createElement('div',{className:'main-layout'},
            React.createElement(Sidebar,{activeTab,setActiveTab,onOpenSettings:()=>setIsSettingsOpen(true)}),
            React.createElement('main',null,renderContent())
        ),
        React.createElement('footer',null,'© 2025 جميع الحقوق محفوظة – تطوير AL-ETEHAD (Flask Version)'),
        React.createElement(SettingsModal,{isOpen:isSettingsOpen,onClose:()=>setIsSettingsOpen(false),onSave:handleSaveSettings,currentSettings:settings})
    );
};

const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);
root.render(React.createElement(App));
