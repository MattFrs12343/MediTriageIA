import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  ShieldAlert, 
  UserPlus, 
  LayoutDashboard, 
  Clock, 
  Search, 
  Users, 
  CheckCircle, 
  LogOut, 
  Sparkles, 
  AlertTriangle, 
  Printer, 
  Stethoscope, 
  Check, 
  AlertCircle,
  HelpCircle,
  ChevronRight,
  TrendingUp,
  User,
  Heart,
  FileText,
  FileSpreadsheet,
  Settings,
  Bell,
  Calendar,
  Menu,
  ChevronDown,
  Brain,
  Bone,
  Eye,
  MoreVertical,
  Trash2,
  ListFilter,
  Thermometer,
  Wind,
  Droplet,
  Zap,
  Volume2,
  VolumeX,
  Plus,
  RefreshCw,
  Info
} from 'lucide-react';
import { clasificarPaciente } from './triageService';

// Datos iniciales de prueba basados exactamente en las imágenes de referencia
const INITIAL_PATIENTS = [
  {
    id: '12345678',
    nombre: 'Juan Pérez Gómez',
    edad: 45,
    genero: 'Masculino',
    sintomas: 'Dolor fuerte en el pecho irradiado al brazo izquierdo, dificultad para respirar, sudoración y angustia severa.',
    tiempo_sintomas: 'Menos de 30 min',
    dolor: 9,
    dificultad_respiratoria: true,
    fiebre: false,
    nauseas: true,
    perdida_conciencia: false,
    prioridad: 'CRÍTICA',
    nivel: '1',
    area: 'Cardiología',
    recomendacion: 'Sospecha inminente de Síndrome Coronario Agudo (Infarto). Traslado prioritario a Shock Room. Tomar ECG de 12 derivaciones en menos de 10 minutos, canalizar vías periféricas, iniciar oxigenoterapia si sat < 94% y alertar cardiólogo.',
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 min en cola
    estado: 'En espera'
  },
  {
    id: '87654321',
    nombre: 'María López Fernández',
    edad: 32,
    genero: 'Femenino',
    sintomas: 'Dolor agudo e inflamación severa en tobillo derecho tras caída de escaleras. Incapacidad total para apoyar el miembro.',
    tiempo_sintomas: 'De 30 min a 2 horas',
    dolor: 7,
    dificultad_respiratoria: false,
    fiebre: false,
    nauseas: false,
    perdida_conciencia: false,
    prioridad: 'URGENTE',
    nivel: '2',
    area: 'Traumatología',
    recomendacion: 'Sospecha de fractura ósea o esguince de tercer grado. Inmovilizar articulación afectada, aplicar compresas frías, administrar analgesia oral/EV según pauta médica y derivar a toma de radiografía urgente.',
    created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(), // 12 min en cola
    estado: 'En espera'
  },
  {
    id: '11223344',
    nombre: 'Carlos Gómez Álvarez',
    edad: 28,
    genero: 'Masculino',
    sintomas: 'Cefalea intensa y repentina (tipo trueno) acompañada de fotofobia, rigidez de nuca moderada y náuseas.',
    tiempo_sintomas: 'De 30 min a 2 horas',
    dolor: 8,
    dificultad_respiratoria: false,
    fiebre: false,
    nauseas: true,
    perdida_conciencia: false,
    prioridad: 'URGENTE',
    nivel: '2',
    area: 'Neurología',
    recomendacion: 'Cefalea de bandera roja. Evaluar signos de focalidad neurológica y escala de Glasgow. Reposo absoluto en sala oscura, monitorizar presión arterial y derivar a especialista para tomografía computarizada craneal.',
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 min en cola
    estado: 'En espera'
  },
  {
    id: '44332211',
    nombre: 'Lucía Fernández Ruiz',
    edad: 19,
    genero: 'Femenino',
    sintomas: 'Dolor abdominal cólico en fosa ilíaca derecha, náuseas moderadas y picos febriles de hasta 38.2°C.',
    tiempo_sintomas: 'De 2 a 12 horas',
    dolor: 5,
    dificultad_respiratoria: false,
    fiebre: true,
    nauseas: true,
    perdida_conciencia: false,
    prioridad: 'ESTABLE',
    nivel: '3',
    area: 'Medicina General',
    recomendacion: 'Evaluación por sospecha de apendicitis aguda o cuadro infeccioso abdominal. Mantener en ayuno preventivo (NPO), canalizar vía periférica para hidratación y programar ecografía abdominal prioritaria.',
    created_at: new Date(Date.now() - 1000 * 60 * 28).toISOString(), // 28 min en cola
    estado: 'En espera'
  },
  {
    id: '99887766',
    nombre: 'Pedro Martínez Soto',
    edad: 60,
    genero: 'Masculino',
    sintomas: 'Tos persistente sin disnea, congestión nasal moderada, estornudos y dolor de garganta leve.',
    tiempo_sintomas: 'Más de un día',
    dolor: 2,
    dificultad_respiratoria: false,
    fiebre: false,
    nauseas: false,
    perdida_conciencia: false,
    prioridad: 'LEVE',
    nivel: '4',
    area: 'Medicina General',
    recomendacion: 'Cuadro respiratorio alto compatible con nasofaringitis aguda (resfriado común). Tratamiento sintomático: antipiréticos si hay dolor/fiebre, abundantes líquidos y reposo relativo. Consulta ambulatoria.',
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 min en cola
    estado: 'En espera'
  }
];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('triage_auth') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [patients, setPatients] = useState(() => {
    const saved = localStorage.getItem('triage_patients_list');
    return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
  });

  // Estado para el modal del ticket de impresión y detalles
  const [selectedTicketPatient, setSelectedTicketPatient] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [selectedDetailsPatient, setSelectedDetailsPatient] = useState(null);

  // Estados de los filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('TODOS');
  const [filterArea, setFilterArea] = useState('TODAS');
  const [sortBy, setSortBy] = useState('reciente');
  const [dateFilter, setDateFilter] = useState('hoy');

  // Formulario de Registro
  const [formData, setFormData] = useState({
    nombre: '',
    edad: '',
    genero: 'Seleccionar',
    documento: '',
    telefono: '',
    correo: '',
    sintomas: '',
    tiempoSintomas: 'Seleccionar tiempo',
    pain: 5,
    dificultadRespiratoria: false,
    fiebre: false,
    nauseas: false,
    dolorPecho: false,
    perdidaConciencia: false,
    sangrado: false,
    convulsiones: false,
    otroSintoma: false,
    especificarOtro: ''
  });

  const [formErrors, setFormErrors] = useState({});

  // Configuración de n8n y mock
  const [configWebhookUrl, setConfigWebhookUrl] = useState(() => {
    return localStorage.getItem('triage_n8n_webhook_url') || import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/clasificar';
  });
  const [configUseLocalMock, setConfigUseLocalMock] = useState(() => {
    const saved = localStorage.getItem('triage_use_local_mock');
    return saved !== null ? saved === 'true' : (import.meta.env.VITE_LOCAL_MOCK_API === 'true');
  });
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [showCriticalAlert, setShowCriticalAlert] = useState(false);
  const [lastCriticalPatient, setLastCriticalPatient] = useState(null);

  // Guardar pacientes en LocalStorage
  useEffect(() => {
    localStorage.setItem('triage_patients_list', JSON.stringify(patients));
  }, [patients]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setLoginError('Por favor, introduce tu usuario y contraseña.');
      return;
    }
    const userLower = username.toLowerCase();
    if (userLower === 'admin' || userLower === 'recepcion' || userLower === 'medico') {
      setIsAuthenticated(true);
      localStorage.setItem('triage_auth', 'true');
      setLoginError('');
    } else {
      setLoginError('Usuario no reconocido. Prueba con "admin", "recepcion" o "medico".');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('triage_auth');
    setCurrentTab('dashboard');
  };

  const getWaitTime = (isoString) => {
    const elapsedMs = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(elapsedMs / (1000 * 60));
    if (mins < 1) return 'Ahora';
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    return `${hours} h`;
  };

  // Validación y envío del formulario
  const validateForm = () => {
    const errors = {};
    if (!formData.nombre.trim()) errors.nombre = 'El nombre completo es obligatorio.';
    if (!formData.edad) errors.edad = 'La edad es obligatoria.';
    else {
      const ageNum = parseInt(formData.edad);
      if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
        errors.edad = 'Edad no válida (0-120).';
      }
    }
    if (formData.genero === 'Seleccionar') errors.genero = 'El género clínico es obligatorio.';
    if (!formData.sintomas.trim()) errors.sintomas = 'La descripción de los síntomas es obligatoria.';
    if (formData.tiempoSintomas === 'Seleccionar tiempo') errors.tiempoSintomas = 'Indica el tiempo transcurrido.';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEvaluateTriage = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsEvaluating(true);
    setEvaluationResult(null);
    try {
      const result = await clasificarPaciente({
        ...formData,
        dificultadRespiratoria: formData.dificultadRespiratoria || formData.dolorPecho // Vinculado al motor
      });
      if (result.success) {
        setEvaluationResult({
          ...result.data,
          source: result.source,
          paciente: { ...formData }
        });
      } else {
        alert('Error en el servicio de IA de triaje. Por favor, reintenta.');
      }
    } catch (error) {
      console.error(error);
      alert('Error inesperado durante la evaluación.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleConfirmAdmission = () => {
    if (!evaluationResult) return;
    
    const newPatient = {
      id: formData.documento.trim() || Math.floor(10000000 + Math.random() * 90000000).toString(),
      nombre: evaluationResult.paciente.nombre,
      edad: parseInt(evaluationResult.paciente.edad),
      genero: evaluationResult.paciente.genero,
      sintomas: evaluationResult.paciente.sintomas,
      tiempo_sintomas: evaluationResult.paciente.tiempoSintomas,
      dolor: evaluationResult.paciente.pain,
      dificultad_respiratoria: evaluationResult.paciente.dificultadRespiratoria,
      fiebre: evaluationResult.paciente.fiebre,
      nauseas: evaluationResult.paciente.nauseas,
      perdida_conciencia: evaluationResult.paciente.perdidaConciencia,
      prioridad: evaluationResult.prioridad,
      nivel: evaluationResult.nivel,
      area: evaluationResult.area,
      recomendacion: evaluationResult.recomendacion,
      source: evaluationResult.source,
      created_at: new Date().toISOString(),
      estado: 'En espera'
    };
    
    if (newPatient.prioridad === 'CRÍTICA') {
      setLastCriticalPatient(newPatient);
      setShowCriticalAlert(true);
      // Play audio alert
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(580, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.4);
      } catch (err) {
        console.warn('AudioContext bloqueado.');
      }
    }
    
    setPatients([newPatient, ...patients]);
    handleResetForm();
    setCurrentTab('dashboard');
  };

  const handleResetForm = () => {
    setFormData({
      nombre: '',
      edad: '',
      genero: 'Seleccionar',
      documento: '',
      telefono: '',
      correo: '',
      sintomas: '',
      tiempoSintomas: 'Seleccionar tiempo',
      pain: 5,
      dificultadRespiratoria: false,
      fiebre: false,
      nauseas: false,
      dolorPecho: false,
      perdidaConciencia: false,
      sangrado: false,
      convulsiones: false,
      otroSintoma: false,
      especificarOtro: ''
    });
    setFormErrors({});
    setEvaluationResult(null);
  };

  const handleDischargePatient = (id, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('¿Confirmar atención médica e ingresar alta de la cola activa?')) {
      setPatients(prev => prev.map(p => p.id === id ? { ...p, estado: 'Atendido' } : p));
      if (selectedDetailsPatient && selectedDetailsPatient.id === id) {
        setSelectedDetailsPatient(null);
      }
    }
  };

  const handleRemoveFromList = (id, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('¿Desea eliminar permanentemente este registro clínico?')) {
      setPatients(prev => prev.filter(p => p.id !== id));
    }
  };

  // Helper para iconos de especialidades médicas
  const getAreaIcon = (areaName) => {
    const name = areaName?.toLowerCase() || '';
    if (name.includes('cardio')) return <Heart className="w-4 h-4 text-red-500" />;
    if (name.includes('trauma')) return <Bone className="w-4 h-4 text-amber-600" />;
    if (name.includes('neuro')) return <Brain className="w-4 h-4 text-indigo-500" />;
    return <Stethoscope className="w-4 h-4 text-blue-500" />;
  };

  const getPriorityBadgeStyles = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'CRÍTICA':
        return 'badge-triage-1 font-bold';
      case 'URGENTE':
        return 'badge-triage-2 font-bold';
      case 'ESTABLE':
        return 'badge-triage-3 font-bold';
      case 'LEVE':
        return 'badge-triage-4 font-bold';
      default:
        return 'badge-triage-5 font-bold';
    }
  };

  const getPriorityTextColor = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'CRÍTICA': return 'text-rose-600';
      case 'URGENTE': return 'text-amber-600';
      case 'ESTABLE': return 'text-yellow-600';
      case 'LEVE': return 'text-green-600';
      default: return 'text-slate-500';
    }
  };

  // Filtrado y ordenado dinámico
  const activeQueuePatients = patients.filter(p => p.estado === 'En espera');
  const historyPatients = patients.filter(p => p.estado === 'Atendido');

  const filteredPatients = patients.filter(p => {
    const pNombre = p.nombre || '';
    const pSintomas = p.sintomas || '';
    const pId = p.id || '';
    const matchSearch = pNombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        pSintomas.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        pId.includes(searchQuery);
    const matchPriority = filterPriority === 'TODOS' || p.prioridad === filterPriority;
    const matchArea = filterArea === 'TODAS' || p.area === filterArea;
    const matchTab = currentTab === 'history' ? p.estado === 'Atendido' : p.estado === 'En espera';
    return matchSearch && matchPriority && matchArea && matchTab;
  }).sort((a, b) => {
    if (sortBy === 'reciente') return new Date(b.created_at) - new Date(a.created_at);
    if (sortBy === 'espera') return new Date(a.created_at) - new Date(b.created_at);
    if (sortBy === 'edad_desc') return b.edad - a.edad;
    if (sortBy === 'prioridad') {
      const pMap = { 'CRÍTICA': 4, 'URGENTE': 3, 'ESTABLE': 2, 'LEVE': 1 };
      return (pMap[b.prioridad] || 0) - (pMap[a.prioridad] || 0);
    }
    return 0;
  });

  const dashboardQueue = activeQueuePatients.slice(0, 5); // Listado limitado en dashboard

  // Estadísticas globales reactivas
  const stats = {
    total: activeQueuePatients.length,
    critico: activeQueuePatients.filter(p => p.prioridad === 'CRÍTICA').length,
    urgente: activeQueuePatients.filter(p => p.prioridad === 'URGENTE').length,
    estable: activeQueuePatients.filter(p => p.prioridad === 'ESTABLE').length,
    leve: activeQueuePatients.filter(p => p.prioridad === 'LEVE').length,
    atendidosTotal: historyPatients.length + 22 // mock de los ya atendidos del dia
  };

  // VISTA DE ACCESO CLINICO (AUTENTICACION PREMIUM)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 selection:bg-blue-100 font-sans">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
              <Stethoscope className="w-7 h-7 stroke-[1.8]" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-display">
              Triage AI
            </h1>
            <p className="text-xs text-slate-400 mt-1 font-semibold uppercase tracking-wider text-center">
              Sistema de Gestión y Clasificación Clínica
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2 animate-fadeIn font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block pl-0.5">Identificador del Profesional</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej: recepcion, medico, admin"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block pl-0.5">Contraseña de Control</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-all text-xs mt-6 shadow-sm uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Autenticar Profesional
            </button>
            
            <div className="text-[10px] text-center text-slate-400 font-semibold tracking-normal mt-6">
              Estación de Trabajo Protegida. Acceso restringido para personal médico.
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f8fafc] text-slate-800 font-sans selection:bg-indigo-100">
      
      {/* 1. BARRA LATERAL IZQUIERDA (WHITE PREMIUM LAYOUT EXACTO) */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 z-30 select-none">
        
        {/* Encabezado Logo */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-3.5">
          <div className="w-9 h-9 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-md shadow-indigo-150">
            <svg viewBox="0 0 24 24" className="w-5.5 h-5.5 fill-current">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4 11h-3v3h-2v-3H8v-2h3V8h2v3h3v2z"/>
            </svg>
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight font-display">Triage AI</h2>
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Sistema de Triage Hospitalario</span>
          </div>
        </div>

        {/* Links de Navegación Fijos */}
        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              currentTab === 'dashboard'
                ? 'bg-indigo-50/70 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 stroke-[2]" />
            <span>Dashboard</span>
          </button>
          
          <button
            onClick={() => {
              setCurrentTab('register');
              setEvaluationResult(null);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              currentTab === 'register'
                ? 'bg-indigo-50/70 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-4 h-4 stroke-[2]" />
            <span>Nuevo Paciente</span>
          </button>

          <button
            onClick={() => setCurrentTab('patients')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              currentTab === 'patients'
                ? 'bg-indigo-50/70 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 stroke-[2]" />
            <span>Pacientes</span>
          </button>

          <button
            onClick={() => setCurrentTab('history')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              currentTab === 'history'
                ? 'bg-indigo-50/70 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 stroke-[2]" />
            <span>Historial</span>
          </button>

          <button
            onClick={() => setCurrentTab('reports')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              currentTab === 'reports'
                ? 'bg-indigo-50/70 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4 stroke-[2]" />
            <span>Reportes</span>
          </button>

          <button
            onClick={() => setCurrentTab('config')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
              currentTab === 'config'
                ? 'bg-indigo-50/70 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4 stroke-[2]" />
            <span>Configuración</span>
          </button>
        </nav>

        {/* Bloque Inferior Cuenta de Profesional */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-3">
          <div className="flex items-center justify-between p-1.5 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs shrink-0 font-display">
                AR
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-800 truncate">Ana Rodríguez</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider truncate">Recepcionista</p>
              </div>
            </div>
            <ChevronDown className="w-4.5 h-4.5 text-slate-400 shrink-0" />
          </div>

          <button
            onClick={handleLogout}
            className="w-full bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-100 text-slate-500 hover:text-rose-600 font-bold py-2 px-3 rounded-xl text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>

      </aside>

      {/* 2. AREA DE TRABAJO PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Cabecera del Sistema */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-3">
            <Menu className="w-5 h-5 text-slate-400 md:hidden cursor-pointer" />
            <h1 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest font-display">
              {currentTab === 'dashboard' ? 'Dashboard' : 
               currentTab === 'register' ? 'Nuevo Paciente' : 
               currentTab === 'patients' ? 'Pacientes' :
               currentTab === 'history' ? 'Historial de Altas' :
               currentTab === 'reports' ? 'Reportes Analíticos' : 'Ajustes del Sistema'}
            </h1>
          </div>

          {/* Buscador Rápido y Notificaciones */}
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar paciente... Ctrl + K"
                className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium w-48"
              />
            </div>
            
            <button className="relative w-9 h-9 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 rounded-xl flex items-center justify-center cursor-pointer transition-colors">
              <Bell className="w-4 h-4 text-slate-600" />
              <span className="absolute top-1 right-1 h-3.5 w-3.5 rounded-full bg-rose-500 text-[8px] font-extrabold text-white flex items-center justify-center border border-white">
                3
              </span>
            </button>
          </div>
        </header>

        {/* ALERTA CRÍTICA TOP BANNER */}
        {showCriticalAlert && lastCriticalPatient && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 py-2.5 flex items-center justify-between gap-4 animate-fadeIn shrink-0">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-600 animate-pulse" />
              <span className="text-xs text-rose-850 font-medium">
                <strong>ALERTA DE INGRESO:</strong> Paciente crítico <strong>{lastCriticalPatient.nombre}</strong> registrado. Trasladar urgentemente a <strong>{lastCriticalPatient.area}</strong>.
              </span>
            </div>
            <button 
              onClick={() => setShowCriticalAlert(false)}
              className="text-[9px] uppercase font-extrabold tracking-wider bg-rose-100 hover:bg-rose-200 text-rose-700 px-3 py-1 rounded-lg transition-colors cursor-pointer"
            >
              Descartar
            </button>
          </div>
        )}

        {/* Contenido Dinámico con Scroll Dedicado */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#f8fafc] custom-scrollbar">

          {/* ========================================================================= */}
          {/* TAB 1: DASHBOARD (MOCKUP EXACTO IMAGEN 1)                                  */}
          {/* ========================================================================= */}
          {currentTab === 'dashboard' && (
            <div className="space-y-6 fade-in-section">
              
              {/* Resumen del Estado de Emergencias Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 font-display">Dashboard</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">Resumen general del estado de emergencias</p>
                </div>
              </div>

              {/* 4 Contadores de Triage (Imagen 1) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Críticos */}
                <div className="premium-card p-5 border-b-4 border-b-rose-500 flex items-center gap-4 relative overflow-hidden">
                  <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                      <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
                    </svg>
                  </div>
                  <div>
                    <span className="text-3xl font-extrabold text-slate-900 block font-display leading-tight">{stats.critico}</span>
                    <span className="text-xs font-extrabold text-slate-800 block">Críticos</span>
                    <span className="text-[10px] text-rose-500 font-bold block mt-0.5">Atención inmediata</span>
                  </div>
                </div>

                {/* Urgentes */}
                <div className="premium-card p-5 border-b-4 border-b-orange-500 flex items-center gap-4 relative overflow-hidden">
                  <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 stroke-[2]" />
                  </div>
                  <div>
                    <span className="text-3xl font-extrabold text-slate-900 block font-display leading-tight">{stats.urgente}</span>
                    <span className="text-xs font-extrabold text-slate-800 block">Urgentes</span>
                    <span className="text-[10px] text-orange-500 font-bold block mt-0.5">Atención &lt; 30 min</span>
                  </div>
                </div>

                {/* Estables */}
                <div className="premium-card p-5 border-b-4 border-b-amber-500 flex items-center gap-4 relative overflow-hidden">
                  <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center shrink-0">
                    <Activity className="w-6 h-6 stroke-[2]" />
                  </div>
                  <div>
                    <span className="text-3xl font-extrabold text-slate-900 block font-display leading-tight">{stats.estable}</span>
                    <span className="text-xs font-extrabold text-slate-800 block">Estables</span>
                    <span className="text-[10px] text-amber-500 font-bold block mt-0.5">Atención &lt; 2 horas</span>
                  </div>
                </div>

                {/* Leves */}
                <div className="premium-card p-5 border-b-4 border-b-green-500 flex items-center gap-4 relative overflow-hidden">
                  <div className="w-12 h-12 bg-green-50 text-green-500 rounded-full flex items-center justify-center shrink-0">
                    <CheckCircle className="w-6 h-6 stroke-[2]" />
                  </div>
                  <div>
                    <span className="text-3xl font-extrabold text-slate-900 block font-display leading-tight">{stats.leve}</span>
                    <span className="text-xs font-extrabold text-slate-800 block">Leves</span>
                    <span className="text-[10px] text-green-500 font-bold block mt-0.5">Atención general</span>
                  </div>
                </div>

              </div>

              {/* GRID SECUNDARIA: Cola de atención (Tab Izq) + Gráfico de hoy (Tab Der) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* COLA DE ATENCIÓN TABLE (Largo: 7) */}
                <div className="lg:col-span-7 premium-card p-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                    <h3 className="text-sm font-extrabold text-slate-900 tracking-tight font-display">Cola de atención</h3>
                  </div>

                  <div className="overflow-x-auto custom-scrollbar select-none">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 pl-1">Paciente</th>
                          <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 pr-2 text-center">Edad</th>
                          <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Nivel</th>
                          <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Área sugerida</th>
                          <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 text-right">Tiempo en cola</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardQueue.length > 0 ? (
                          dashboardQueue.map((patient) => (
                            <tr 
                              key={patient.id} 
                              className="border-b border-slate-100/50 hover:bg-slate-50/50 cursor-pointer transition-colors"
                              onClick={() => {
                                setSelectedDetailsPatient(patient);
                              }}
                            >
                              <td className="py-3.5 pl-1 font-bold text-slate-800 text-xs">{patient.nombre}</td>
                              <td className="py-3.5 pr-2 text-center text-slate-500 font-semibold text-xs">{patient.edad}</td>
                              <td className="py-3.5">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase ${getPriorityBadgeStyles(patient.prioridad)}`}>
                                  {patient.prioridad === 'CRÍTICA' ? 'Crítico' : 
                                   patient.prioridad === 'URGENTE' ? 'Urgente' : 
                                   patient.prioridad === 'ESTABLE' ? 'Estable' : 'Leve'}
                                </span>
                              </td>
                              <td className="py-3.5">
                                <span className="flex items-center gap-1.5 font-bold text-slate-700 text-xs">
                                  {getAreaIcon(patient.area)}
                                  {patient.area}
                                </span>
                              </td>
                              <td className="py-3.5 text-right font-extrabold text-xs">
                                <span className={
                                  patient.prioridad === 'CRÍTICA' ? 'text-rose-600' :
                                  patient.prioridad === 'URGENTE' ? 'text-orange-500' :
                                  patient.prioridad === 'ESTABLE' ? 'text-amber-500' : 'text-green-600'
                                }>
                                  {getWaitTime(patient.created_at)}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="5" className="py-8 text-center">
                              <AlertTriangle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                              <p className="text-xs text-slate-400 font-bold">No hay pacientes activos en cola de urgencia.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <button 
                    onClick={() => setCurrentTab('patients')}
                    className="w-full text-center text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Ver todos los pacientes <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* RESUMEN DE HOY: CHART + METRICAS (Largo: 5) */}
                <div className="lg:col-span-5 premium-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                      <h3 className="text-sm font-extrabold text-slate-900 tracking-tight font-display">Resumen de hoy</h3>
                      
                      <div className="relative">
                        <select 
                          value={dateFilter}
                          onChange={(e) => setDateFilter(e.target.value)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 text-[10px] font-bold text-slate-700 cursor-pointer focus:outline-none transition-all"
                        >
                          <option value="hoy">Hoy</option>
                          <option value="semana">Esta semana</option>
                          <option value="mes">Este mes</option>
                        </select>
                      </div>
                    </div>

                    {/* Precioso gráfico dinámico SVG con gradiente */}
                    <div className="relative pt-4 pb-2 select-none">
                      <svg viewBox="0 0 400 160" className="w-full h-auto overflow-visible">
                        <defs>
                          <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.00" />
                          </linearGradient>
                        </defs>
                        
                        {/* Líneas horizontales de guía */}
                        <line x1="0" y1="30" x2="400" y2="30" stroke="#f1f5f9" strokeWidth="1.5" strokeDasharray="3 3" />
                        <line x1="0" y1="70" x2="400" y2="70" stroke="#f1f5f9" strokeWidth="1.5" strokeDasharray="3 3" />
                        <line x1="0" y1="110" x2="400" y2="110" stroke="#f1f5f9" strokeWidth="1.5" strokeDasharray="3 3" />
                        
                        {/* Ejes y Etiquetas Y */}
                        <text x="-12" y="34" className="fill-slate-400 font-bold text-[9px]">20</text>
                        <text x="-12" y="74" className="fill-slate-400 font-bold text-[9px]">10</text>
                        <text x="-12" y="114" className="fill-slate-400 font-bold text-[9px]">0</text>
                        
                        {/* Área sombreada del gráfico */}
                        <path
                          d="M 10 110 C 60 90, 80 50, 110 55 C 140 60, 180 80, 220 40 C 265 30, 280 90, 310 80 C 340 70, 370 30, 390 40 L 390 120 L 10 120 Z"
                          fill="url(#purpleGradient)"
                        />
                        
                        {/* Línea del gráfico */}
                        <path
                          d="M 10 110 C 60 90, 80 50, 110 55 C 140 60, 180 80, 220 40 C 265 30, 280 90, 310 80 C 340 70, 370 30, 390 40"
                          fill="none"
                          stroke="#6366f1"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />

                        {/* Puntos y Nodos */}
                        <circle cx="110" cy="55" r="4.5" className="fill-indigo-600 stroke-white stroke-[2]" />
                        <circle cx="220" cy="40" r="5" className="fill-indigo-600 stroke-white stroke-[2.5]" />
                        <circle cx="310" cy="80" r="4.5" className="fill-indigo-600 stroke-white stroke-[2]" />

                        {/* Tooltip flotante */}
                        <rect x="200" y="-3" width="40" height="20" rx="6" className="fill-slate-900 text-white shadow-md" />
                        <text x="220" y="10" className="fill-white font-extrabold text-[8px]" textAnchor="middle">16</text>
                        <text x="220" y="24" className="fill-slate-400 font-semibold text-[7px]" textAnchor="middle">12:00</text>
                        
                        {/* Eje de tiempos X */}
                        <text x="10" y="142" className="fill-slate-400 font-bold text-[9px]" textAnchor="middle">00:00</text>
                        <text x="110" y="142" className="fill-slate-400 font-bold text-[9px]" textAnchor="middle">06:00</text>
                        <text x="220" y="142" className="fill-slate-400 font-bold text-[9px]" textAnchor="middle">12:00</text>
                        <text x="310" y="142" className="fill-slate-400 font-bold text-[9px]" textAnchor="middle">18:00</text>
                        <text x="390" y="142" className="fill-slate-400 font-bold text-[9px]" textAnchor="middle">24:00</text>
                      </svg>
                    </div>
                  </div>

                  {/* Fila de 4 minitargetas inferiores (Imagen 1) */}
                  <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-slate-100 select-none">
                    
                    {/* Evaluaciones */}
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-sm font-extrabold text-slate-900 block leading-tight">{stats.atendidosTotal + stats.total}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Evaluaciones</span>
                      </div>
                    </div>

                    {/* Tiempo promedio */}
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-sm font-extrabold text-slate-900 block leading-tight">18 min</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">T. Promedio</span>
                      </div>
                    </div>

                    {/* Casos atendidos */}
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-sm font-extrabold text-slate-900 block leading-tight">92%</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Atendidos</span>
                      </div>
                    </div>

                    {/* En espera */}
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                          <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zM12 11.5l-4-4V4h8v3.5l-4 4z"/>
                        </svg>
                      </div>
                      <div>
                        <span className="text-sm font-extrabold text-slate-900 block leading-tight">{stats.total}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">En espera</span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* ACCIONES RÁPIDAS (Imagen 1 inferior) */}
              <div className="space-y-3 pt-2 select-none">
                <h3 className="text-sm font-extrabold text-slate-900 font-display">Acciones rápidas</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Nuevo Paciente Link */}
                  <div 
                    onClick={() => {
                      setCurrentTab('register');
                      setEvaluationResult(null);
                    }}
                    className="premium-card p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                        <UserPlus className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">Nuevo Paciente</h4>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Registrar una nueva evaluación</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
                  </div>

                  {/* Consultar Pacientes Link */}
                  <div 
                    onClick={() => setCurrentTab('patients')}
                    className="premium-card p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">Ver Pacientes</h4>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Consultar la lista de pacientes</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
                  </div>

                  {/* Reportes Link */}
                  <div 
                    onClick={() => setCurrentTab('reports')}
                    className="premium-card p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 bg-green-50 text-green-600 rounded-xl flex items-center justify-center shrink-0">
                        <TrendingUp className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">Generar Reporte</h4>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Ver estadísticas detalladas</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: NUEVO PACIENTE & IA PREVIEW (MOCKUP EXACTO IMAGEN 2)               */}
          {/* ========================================================================= */}
          {currentTab === 'register' && (
            <div className="space-y-6 fade-in-section">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setCurrentTab('dashboard')}
                    className="w-8 h-8 rounded-xl border border-slate-200 hover:border-slate-350 hover:bg-slate-50 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-none stroke-current stroke-[2.5]">
                      <path d="M19 12H5M12 19l-7-7 7-7"/>
                    </svg>
                  </button>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 font-display">Nuevo Paciente</h2>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">Registra la información del paciente para evaluación</p>
                  </div>
                </div>
              </div>

              {/* Layout de dos columnas: Formulario (Izq 7) + IA Preview (Der 5) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Formulario Izquierda */}
                <div className="lg:col-span-7 space-y-4">
                  
                  <form onSubmit={handleEvaluateTriage} className="space-y-4">
                    
                    {/* 1. Información del Paciente Card */}
                    <div className="premium-card p-6 space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-100 select-none">
                        <User className="w-4.5 h-4.5 text-indigo-600" />
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest font-display">1. Información del Paciente</h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">Nombre completo *</label>
                          <input
                            type="text"
                            value={formData.nombre}
                            onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                            placeholder="Ej. Juan Pérez Gómez"
                            className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-medium ${
                              formErrors.nombre ? 'border-rose-350 bg-rose-50/10' : 'border-slate-200'
                            }`}
                          />
                          {formErrors.nombre && <p className="text-[9px] text-rose-500 mt-1 pl-0.5 font-bold">{formErrors.nombre}</p>}
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">Edad *</label>
                          <input
                            type="number"
                            value={formData.edad}
                            onChange={(e) => setFormData({...formData, edad: e.target.value})}
                            placeholder="Ej. 45"
                            className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-medium ${
                              formErrors.edad ? 'border-rose-350 bg-rose-50/10' : 'border-slate-200'
                            }`}
                          />
                          {formErrors.edad && <p className="text-[9px] text-rose-500 mt-1 pl-0.5 font-bold">{formErrors.edad}</p>}
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">Género *</label>
                          <select
                            value={formData.genero}
                            onChange={(e) => setFormData({...formData, genero: e.target.value})}
                            className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-bold cursor-pointer ${
                              formErrors.genero ? 'border-rose-350' : 'border-slate-200'
                            }`}
                          >
                            <option value="Seleccionar">Seleccionar</option>
                            <option value="Masculino">Masculino</option>
                            <option value="Femenino">Femenino</option>
                            <option value="Otro">Otro</option>
                          </select>
                          {formErrors.genero && <p className="text-[9px] text-rose-500 mt-1 pl-0.5 font-bold">{formErrors.genero}</p>}
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">Documento / ID</label>
                          <input
                            type="text"
                            value={formData.documento}
                            onChange={(e) => setFormData({...formData, documento: e.target.value})}
                            placeholder="Ej. 12345678"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-medium"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">Teléfono</label>
                          <input
                            type="text"
                            value={formData.telefono}
                            onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                            placeholder="Ej. 300 123 4567"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-medium"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">Correo electrónico</label>
                          <input
                            type="email"
                            value={formData.correo}
                            onChange={(e) => setFormData({...formData, correo: e.target.value})}
                            placeholder="Ej. juan@email.com"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-medium"
                          />
                        </div>

                      </div>
                    </div>

                    {/* 2. Síntomas y Signos Card */}
                    <div className="premium-card p-6 space-y-4">
                      
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-100 select-none">
                        <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 text-indigo-600 stroke-[2] fill-none stroke-current">
                          <path d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 9v4M12 17h.01"/>
                        </svg>
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest font-display">2. Síntomas y Signos</h3>
                      </div>

                      {/* Textarea Sintomas */}
                      <div>
                        <div className="flex justify-between items-center pl-0.5 mb-1.5 select-none">
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Síntomas principales *</label>
                          <span className="text-[9px] text-slate-400 font-bold">{formData.sintomas.length}/500</span>
                        </div>
                        <textarea
                          rows="4"
                          maxLength="500"
                          value={formData.sintomas}
                          onChange={(e) => setFormData({...formData, sintomas: e.target.value})}
                          placeholder="Ej. Dolor fuerte en el pecho, dificultad para respirar, mareos, etc."
                          className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all resize-none font-medium leading-relaxed ${
                            formErrors.sintomas ? 'border-rose-350 bg-rose-50/10' : 'border-slate-200'
                          }`}
                        />
                        {formErrors.sintomas && <p className="text-[9px] text-rose-500 mt-1 pl-0.5 font-bold">{formErrors.sintomas}</p>}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Tiempo sintomas */}
                        <div>
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">¿Desde hace cuánto tiempo presenta los síntomas? *</label>
                          <select
                            value={formData.tiempoSintomas}
                            onChange={(e) => setFormData({...formData, tiempoSintomas: e.target.value})}
                            className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-bold cursor-pointer ${
                              formErrors.tiempoSintomas ? 'border-rose-350' : 'border-slate-200'
                            }`}
                          >
                            <option value="Seleccionar tiempo">Seleccionar tiempo</option>
                            <option value="Menos de 30 min">Menos de 30 minutos</option>
                            <option value="De 30 min a 2 horas">De 30 min a 2 horas</option>
                            <option value="De 2 a 12 horas">De 2 a 12 horas</option>
                            <option value="Más de 12 horas">Más de 12 horas</option>
                            <option value="Más de un día">Más de un día</option>
                          </select>
                          {formErrors.tiempoSintomas && <p className="text-[9px] text-rose-500 mt-1 pl-0.5 font-bold">{formErrors.tiempoSintomas}</p>}
                        </div>

                        {/* Slider dolor */}
                        <div className="select-none bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex flex-col justify-center">
                          <div className="flex justify-between items-center text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            <span>Nivel de dolor (1-10) *</span>
                            <span className="text-slate-800 font-extrabold text-xs bg-white px-2 py-0.5 rounded-md shadow-sm border border-slate-100">{formData.pain}</span>
                          </div>
                          
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={formData.pain}
                            onChange={(e) => setFormData({...formData, pain: parseInt(e.target.value)})}
                            className="w-full h-1 mt-3"
                          />
                          <div className="flex justify-between text-[9px] font-bold text-slate-400 mt-1">
                            <span>1</span>
                            <span>10</span>
                          </div>
                        </div>

                      </div>

                      {/* Signos y síntomas adicionales pills interactivos */}
                      <div className="space-y-2 select-none pt-2">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5">Signos y síntomas adicionales</label>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          
                          {/* Fiebre */}
                          <div 
                            onClick={() => setFormData({...formData, fiebre: !formData.fiebre})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              formData.fiebre 
                                ? 'bg-orange-50 border-orange-200 text-orange-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <Thermometer className="w-4 h-4 stroke-[2.5]" />
                              Fiebre
                            </span>
                          </div>

                          {/* Respirar */}
                          <div 
                            onClick={() => setFormData({...formData, dificultadRespiratoria: !formData.dificultadRespiratoria})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              formData.dificultadRespiratoria 
                                ? 'bg-rose-50 border-rose-200 text-rose-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <Wind className="w-4 h-4 stroke-[2.5]" />
                              Dificultad resp.
                            </span>
                          </div>

                          {/* Nauseas */}
                          <div 
                            onClick={() => setFormData({...formData, nauseas: !formData.nauseas})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              formData.nauseas 
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-[2.5] fill-none stroke-current">
                                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM9 9h.01M15 9h.01M9 15c1.5 2 4.5 2 6 0"/>
                              </svg>
                              Náuseas
                            </span>
                          </div>

                          {/* Dolor en el pecho */}
                          <div 
                            onClick={() => setFormData({...formData, dolorPecho: !formData.dolorPecho})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              formData.dolorPecho 
                                ? 'bg-rose-50 border-rose-200 text-rose-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <Heart className="w-4 h-4 stroke-[2.5]" />
                              Dolor pecho
                            </span>
                          </div>

                          {/* Pérdida de conciencia */}
                          <div 
                            onClick={() => setFormData({...formData, perdidaConciencia: !formData.perdidaConciencia})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              formData.perdidaConciencia 
                                ? 'bg-purple-50 border-purple-200 text-purple-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <Brain className="w-4 h-4 stroke-[2.5]" />
                              Pérdida de con.
                            </span>
                          </div>

                          {/* Sangrado */}
                          <div 
                            onClick={() => setFormData({...formData, sangrado: !formData.sangrado})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              formData.sangrado 
                                ? 'bg-rose-50 border-rose-200 text-rose-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <Droplet className="w-4 h-4 stroke-[2.5]" />
                              Sangrado
                            </span>
                          </div>

                          {/* Convulsiones */}
                          <div 
                            onClick={() => setFormData({...formData, convulsiones: !formData.convulsiones})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                              formData.convulsiones 
                                ? 'bg-rose-50 border-rose-200 text-rose-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <Zap className="w-4 h-4 stroke-[2.5]" />
                              Convulsiones
                            </span>
                          </div>

                          {/* Otro */}
                          <div 
                            onClick={() => setFormData({...formData, otroSintoma: !formData.otroSintoma})}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all col-span-2 ${
                              formData.otroSintoma 
                                ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <Plus className="w-4 h-4 stroke-[3]" />
                              Otro síntoma
                            </span>
                          </div>

                        </div>
                      </div>

                      {/* Input de especificidad para Otro Síntoma */}
                      {formData.otroSintoma && (
                        <div className="animate-fadeIn mt-2 select-none">
                          <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5 mb-1.5">Especifica el síntoma adicional</label>
                          <input
                            type="text"
                            value={formData.especificarOtro}
                            onChange={(e) => setFormData({...formData, especificarOtro: e.target.value})}
                            placeholder="Ej. Cefalea intensa, pérdida de la visión..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-medium"
                          />
                        </div>
                      )}

                      {/* Footer Actions del Formulario */}
                      <div className="flex gap-3 pt-4 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleResetForm}
                          className="flex-1 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-slate-350 text-slate-600 font-extrabold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
                          Limpiar formulario
                        </button>
                        
                        <button
                          type="submit"
                          disabled={isEvaluating}
                          className="flex-[2] bg-indigo-600 hover:bg-indigo-700 disabled:opacity-75 text-white font-extrabold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-100"
                        >
                          {isEvaluating ? (
                            <>
                              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span>Clasificando síntomas...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 text-indigo-200 fill-current" />
                              <span>Enviar para evaluación</span>
                            </>
                          )}
                        </button>
                      </div>

                    </div>

                  </form>
                </div>

                {/* Columna Derecha de Previsualización (Largo: 5) */}
                <div className="lg:col-span-5 space-y-4">
                  
                  {/* Vista previa de clasificación IA Card */}
                  <div className="premium-card p-6 flex flex-col justify-between">
                    
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 select-none">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-indigo-600 fill-current" />
                          <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest font-display">Vista previa de clasificación IA</h3>
                        </div>
                      </div>

                      {/* Estado inicial sin evaluación */}
                      {!evaluationResult && !isEvaluating && (
                        <div className="py-10 text-center space-y-4 animate-fadeIn">
                          <div className="w-20 h-24 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center justify-center mx-auto text-slate-400 relative">
                            {/* Medical Heartbeat Clipboard mockup */}
                            <svg viewBox="0 0 24 24" className="w-12 h-12 stroke-[1.2] fill-none stroke-slate-350">
                              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3.5l1 2 1.5-4 1 2H18"/>
                            </svg>
                          </div>
                          <div>
                            <h4 className="text-sm font-extrabold text-slate-800">Sin evaluación aún</h4>
                            <p className="text-[11px] text-slate-400 font-semibold max-w-xs mx-auto leading-relaxed mt-1">
                              Completa el formulario y envía la información para obtener la clasificación automática.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Estado cargando */}
                      {isEvaluating && (
                        <div className="py-14 text-center space-y-4">
                          <div className="w-14 h-14 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Analizando Síntomas con IA</h4>
                            <p className="text-[10px] text-slate-400 font-semibold mt-1">Consultando motor clínico automatizado de triaje...</p>
                          </div>
                        </div>
                      )}

                      {/* Estado completo de la evaluación (Imagen 2 Derecha) */}
                      {evaluationResult && !isEvaluating && (
                        <div className="space-y-4 animate-fadeIn">
                          
                          {/* Gran Triage Banner con nivel de prioridad */}
                          <div className={`p-4 rounded-xl border text-center relative overflow-hidden select-none ${getPriorityBadgeStyles(evaluationResult.prioridad)}`}>
                            <span className="text-[9px] font-extrabold uppercase tracking-widest block opacity-75">Dictamen de Triage Sugerido</span>
                            <span className="text-base font-extrabold block mt-1">
                              Nivel {evaluationResult.nivel} - {evaluationResult.prioridad}
                            </span>
                          </div>

                          <div className="space-y-3.5 pt-2">
                            
                            {/* Nivel de prioridad */}
                            <div className="border-b border-slate-100 pb-2.5 flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Nivel de prioridad</span>
                              <span className={`font-extrabold uppercase text-[10px] ${getPriorityTextColor(evaluationResult.prioridad)}`}>
                                Nivel {evaluationResult.nivel} • {evaluationResult.prioridad}
                              </span>
                            </div>

                            {/* Clasificación */}
                            <div className="border-b border-slate-100 pb-2.5 flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Clasificación</span>
                              <span className="font-extrabold text-slate-800">{evaluationResult.prioridad}</span>
                            </div>

                            {/* Área sugerida */}
                            <div className="border-b border-slate-100 pb-2.5 flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Área sugerida</span>
                              <span className="font-extrabold text-slate-800 flex items-center gap-1">
                                {getAreaIcon(evaluationResult.area)}
                                {evaluationResult.area}
                              </span>
                            </div>

                            {/* Tiempo estimado */}
                            <div className="border-b border-slate-100 pb-2.5 flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Tiempo de atención estimado</span>
                              <span className="font-extrabold text-slate-800">
                                {evaluationResult.prioridad === 'CRÍTICA' ? 'Inmediato (0 min)' :
                                 evaluationResult.prioridad === 'URGENTE' ? '< 30 min' :
                                 evaluationResult.prioridad === 'ESTABLE' ? '< 120 min' : 'Atención General'}
                              </span>
                            </div>

                            {/* Origen del dictamen */}
                            <div className="border-b border-slate-100 pb-2.5 flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Origen del dictamen</span>
                              <span className={`font-extrabold flex items-center gap-1 ${
                                evaluationResult.source === 'n8n_production' 
                                  ? 'text-emerald-600' 
                                  : 'text-amber-600'
                              }`}>
                                {evaluationResult.source === 'n8n_production' ? (
                                  <>
                                    <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse shrink-0" />
                                    IA (Google Gemini)
                                  </>
                                ) : (
                                  <>
                                    <Activity className="w-3 h-3 text-amber-500 shrink-0" />
                                    Simulador Local
                                  </>
                                )}
                              </span>
                            </div>

                            {/* Recomendación */}
                            <div className="space-y-1.5">
                              <span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider block">Directivas de intervención (IA)</span>
                              <div className="bg-indigo-50/50 border border-indigo-100/70 p-3.5 rounded-xl text-xs font-semibold text-slate-700 leading-relaxed">
                                {evaluationResult.recomendacion}
                              </div>
                            </div>

                          </div>

                          {/* Acción Confirmar directa */}
                          <div className="pt-4 border-t border-slate-100 select-none">
                            <button
                              type="button"
                              onClick={handleConfirmAdmission}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-150"
                            >
                              <Check className="w-4 h-4 stroke-[2.5]" />
                              Confirmar ingreso en cola activa
                            </button>
                          </div>

                        </div>
                      )}

                    </div>
                  </div>

                  {/* Advertencia Médica (Info alert azul inferior - Imagen 2) */}
                  <div className="bg-blue-50/70 border border-blue-150 rounded-2xl p-4 flex gap-3 text-[11px] font-semibold text-blue-700 leading-relaxed shadow-sm">
                    <Info className="w-5 h-5 shrink-0 text-blue-600 mt-0.5" />
                    <p>
                      Este sistema es un apoyo automatizado para el personal clínico. La clasificación final y la decisión clínica siempre deben ser evaluadas y validadas por un profesional médico calificado.
                    </p>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: PACIENTES Y FILTROS AVANZADOS (MOCKUP EXACTO IMAGEN 3)              */}
          {/* ========================================================================= */}
          {currentTab === 'patients' && (
            <div className="space-y-6 fade-in-section">
              
              {/* Header con dropdowns */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3 gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 font-display">Pacientes</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5 font-sans">Lista de pacientes registrados y su estado de clasificación</p>
                </div>
                
                {/* Selector "Hoy" y Botón "+ Nuevo Paciente" */}
                <div className="flex items-center gap-3 select-none shrink-0">
                  <div className="relative">
                    <select 
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-350 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-700 cursor-pointer focus:outline-none transition-all flex items-center"
                    >
                      <option value="hoy">Hoy</option>
                      <option value="semana">Esta semana</option>
                      <option value="mes">Este mes</option>
                    </select>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setCurrentTab('register');
                      setEvaluationResult(null);
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-150"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>Nuevo Paciente</span>
                  </button>
                </div>
              </div>

              {/* Fila Horizontal de 5 contadores estadísticos de pacientes (Imagen 3) */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                
                {/* Total */}
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Users className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total</span>
                    <span className="text-base font-extrabold text-slate-900 leading-tight block">{stats.total}</span>
                  </div>
                </div>

                {/* Críticos */}
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Críticos</span>
                    <span className="text-base font-extrabold text-rose-600 leading-tight block">{stats.critico}</span>
                  </div>
                </div>

                {/* Urgentes */}
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Urgentes</span>
                    <span className="text-base font-extrabold text-orange-600 leading-tight block">{stats.urgente}</span>
                  </div>
                </div>

                {/* Estables */}
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estables</span>
                    <span className="text-base font-extrabold text-amber-500 leading-tight block">{stats.estable}</span>
                  </div>
                </div>

                {/* Leves */}
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3 col-span-2 sm:col-span-1">
                  <div className="w-9 h-9 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Leves</span>
                    <span className="text-base font-extrabold text-green-600 leading-tight block">{stats.leve}</span>
                  </div>
                </div>

              </div>

              {/* CARD CENTRAL DE LISTADO Y FILTRADO (Imagen 3 principal) */}
              <div className="premium-card p-6 space-y-4">
                
                {/* Fila de Filtros Avanzados */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 select-none">
                  
                  {/* Buscador secundario */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por nombre, documento o síntomas..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                    />
                  </div>

                  {/* Dropdowns de Filtros */}
                  <div className="flex flex-wrap items-center gap-2">
                    
                    {/* Filtrar por nivel */}
                    <div className="relative">
                      <select
                        value={filterPriority}
                        onChange={(e) => setFilterPriority(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer focus:outline-none focus:bg-white transition-all"
                      >
                        <option value="TODOS">Filtrar por nivel</option>
                        <option value="CRÍTICA">Crítica (Nivel 1)</option>
                        <option value="URGENTE">Urgente (Nivel 2)</option>
                        <option value="ESTABLE">Estable (Nivel 3)</option>
                        <option value="LEVE">Leve (Nivel 4)</option>
                      </select>
                    </div>

                    {/* Filtrar por Especialidad / Area */}
                    <div className="relative">
                      <select
                        value={filterArea}
                        onChange={(e) => setFilterArea(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer focus:outline-none focus:bg-white transition-all"
                      >
                        <option value="TODAS">Especialidad / Área</option>
                        <option value="Cardiología">Cardiología</option>
                        <option value="Traumatología">Traumatología</option>
                        <option value="Neurología">Neurología</option>
                        <option value="Medicina General">Medicina General</option>
                      </select>
                    </div>

                    {/* Ordenar */}
                    <div className="relative">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer focus:outline-none focus:bg-white transition-all"
                      >
                        <option value="reciente">Ordenar: Más reciente</option>
                        <option value="espera">Ordenar: Tiempo en cola</option>
                        <option value="prioridad">Ordenar: Prioridad Clínica</option>
                        <option value="edad_desc">Ordenar: Edad del paciente</option>
                      </select>
                    </div>

                    {/* Botón Filtro Icono */}
                    <button className="p-2 border border-indigo-100 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-600 rounded-xl flex items-center justify-center cursor-pointer transition-all">
                      <ListFilter className="w-4 h-4 stroke-[2.5]" />
                    </button>

                  </div>

                </div>

                {/* Tabla de Pacientes */}
                <div className="overflow-x-auto custom-scrollbar select-none pt-2">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 pl-1">Paciente</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 text-center">Edad</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Nivel</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Área sugerida</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Tiempo en cola</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Estado</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPatients.length > 0 ? (
                        filteredPatients.map((p) => {
                          const initials = (p.nombre || 'Paciente').split(' ').filter(Boolean).map(n => n[0] || '').slice(0, 2).join('').toUpperCase();
                          return (
                            <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/50 cursor-pointer transition-colors">
                              {/* Paciente con Avatar */}
                              <td className="py-3.5 pl-1">
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-[10px] shrink-0 text-white font-display shadow-xs ${
                                    p.prioridad === 'CRÍTICA' ? 'bg-rose-500' :
                                    p.prioridad === 'URGENTE' ? 'bg-orange-500' :
                                    p.prioridad === 'ESTABLE' ? 'bg-amber-500' : 'bg-green-600'
                                  }`}>
                                    {initials}
                                  </div>
                                  <div>
                                    <span className="font-bold text-slate-800 text-xs block leading-tight">{p.nombre}</span>
                                    <span className="text-[9px] text-slate-400 font-bold block mt-0.5">ID: {p.id}</span>
                                  </div>
                                </div>
                              </td>
                              
                              {/* Edad */}
                              <td className="py-3.5 text-center text-slate-600 font-bold text-xs">{p.edad}</td>
                              
                              {/* Nivel badge */}
                              <td className="py-3.5">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase flex items-center gap-1.5 w-fit ${getPriorityBadgeStyles(p.prioridad)}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    p.prioridad === 'CRÍTICA' ? 'bg-rose-500' :
                                    p.prioridad === 'URGENTE' ? 'bg-orange-500' :
                                    p.prioridad === 'ESTABLE' ? 'bg-amber-500' : 'bg-green-500'
                                  }`} />
                                  {p.prioridad === 'CRÍTICA' ? 'Crítico' : 
                                   p.prioridad === 'URGENTE' ? 'Urgente' : 
                                   p.prioridad === 'ESTABLE' ? 'Estable' : 'Leve'}
                                </span>
                              </td>
                              
                              {/* Area */}
                              <td className="py-3.5 font-bold text-slate-700 text-xs">
                                <span className="flex items-center gap-2">
                                  {getAreaIcon(p.area)}
                                  {p.area}
                                </span>
                              </td>
                              
                              {/* Tiempo en cola */}
                              <td className="py-3.5 font-extrabold text-xs">
                                <span className={
                                  p.prioridad === 'CRÍTICA' ? 'text-rose-600' :
                                  p.prioridad === 'URGENTE' ? 'text-orange-500' :
                                  p.prioridad === 'ESTABLE' ? 'text-amber-500' : 'text-green-600'
                                }>
                                  {getWaitTime(p.created_at)}
                                </span>
                              </td>
                              
                              {/* Estado */}
                              <td className="py-3.5">
                                <span className="flex items-center gap-1.5 font-bold text-xs text-slate-700">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                  {p.estado}
                                </span>
                              </td>
                              
                              {/* Acciones */}
                              <td className="py-3.5 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  
                                  {/* Ver Ficha */}
                                  <button 
                                    onClick={() => setSelectedDetailsPatient(p)}
                                    className="p-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>

                                  {/* Imprimir Comprobante */}
                                  <button 
                                    onClick={() => {
                                      setSelectedTicketPatient(p);
                                      setShowTicketModal(true);
                                    }}
                                    className="p-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                  </button>

                                  {/* Alta medica */}
                                  <button 
                                    onClick={(e) => handleDischargePatient(p.id, e)}
                                    className="p-1.5 border border-green-200 hover:border-green-300 hover:bg-green-50/50 text-green-600 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  </button>

                                  {/* Delete register */}
                                  <button 
                                    onClick={(e) => handleRemoveFromList(p.id, e)}
                                    className="p-1.5 border border-slate-200 hover:border-rose-300 hover:bg-rose-50/50 hover:text-rose-600 text-slate-400 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>

                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="7" className="py-12 text-center">
                            <AlertTriangle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                            <h4 className="text-xs font-extrabold text-slate-500">Sin resultados de búsqueda</h4>
                            <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
                              Ningún registro de paciente activo coincide con las palabras clave o los filtros aplicados.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Footer del Listado con Paginación */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-slate-100 gap-3 select-none">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Mostrando {filteredPatients.length} a {filteredPatients.length} de {filteredPatients.length} pacientes
                  </span>

                  {/* Paginación mock de Imagen 3 */}
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                    <button className="w-8 h-8 rounded-xl border border-slate-200 text-slate-400 flex items-center justify-center cursor-not-allowed">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[2.5]">
                        <path d="M15 19l-7-7 7-7"/>
                      </svg>
                    </button>
                    
                    <button className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">1</button>
                    <button className="w-8 h-8 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center cursor-pointer">2</button>
                    <button className="w-8 h-8 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center cursor-pointer">3</button>
                    <span className="px-1 text-slate-350 select-none">...</span>
                    <button className="w-8 h-8 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center cursor-pointer">6</button>

                    <button className="w-8 h-8 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center cursor-pointer">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[2.5]">
                        <path d="M9 5l7 7-7 7"/>
                      </svg>
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: HISTORIAL DE ALTAS (POLISHED TAB COMPLEMENTARIA)                   */}
          {/* ========================================================================= */}
          {currentTab === 'history' && (
            <div className="space-y-6 fade-in-section">
              
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 font-display">Historial de altas</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">Archivo histórico de valoraciones y pacientes dados de alta</p>
                </div>
              </div>

              {/* Grid principal */}
              <div className="premium-card p-6 space-y-4">
                
                {/* Cabecera Filtros */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por paciente o síntomas..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-800 focus:bg-white transition-all"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <button className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 flex items-center gap-1.5 transition-colors cursor-pointer">
                      <FileSpreadsheet className="w-4 h-4 text-green-600" />
                      Excel
                    </button>
                    <button className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 flex items-center gap-1.5 transition-colors cursor-pointer">
                      <FileText className="w-4 h-4 text-rose-500" />
                      PDF
                    </button>
                  </div>
                </div>

                {/* Tabla Historial */}
                <div className="overflow-x-auto custom-scrollbar select-none">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 pl-1">Paciente</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 text-center">Edad</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Triage</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Área de Derivación</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3">Dolor</th>
                        <th className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider pb-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {historyPatients.length > 0 ? (
                        historyPatients.map((p) => (
                          <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                            <td className="py-3.5 pl-1">
                              <span className="font-bold text-slate-800 text-xs block leading-tight">{p.nombre}</span>
                              <span className="text-[9px] text-slate-400 block mt-0.5">ID: {p.id}</span>
                            </td>
                            <td className="py-3.5 text-center text-slate-600 font-bold text-xs">{p.edad}</td>
                            <td className="py-3.5">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${getPriorityBadgeStyles(p.prioridad)}`}>
                                Nivel {p.nivel} - {p.prioridad}
                              </span>
                            </td>
                            <td className="py-3.5 font-bold text-slate-700 text-xs">{p.area}</td>
                            <td className="py-3.5 font-extrabold text-xs text-slate-600">{p.dolor} / 10</td>
                            <td className="py-3.5 text-right">
                              <div className="flex justify-end gap-1.5 pr-1">
                                <button 
                                  onClick={() => setSelectedDetailsPatient(p)}
                                  className="p-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => {
                                    setSelectedTicketPatient(p);
                                    setShowTicketModal(true);
                                  }}
                                  className="p-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="py-12 text-center">
                            <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                            <h4 className="text-xs font-extrabold text-slate-500">Sin historial de altas aún</h4>
                            <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
                              Los registros clínicos de pacientes dados de alta o atendidos en el día aparecerán archivados aquí.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: REPORTES (ESTADISTICAS CLÍNICAS DE ALTA FIDELIDAD)                 */}
          {/* ========================================================================= */}
          {currentTab === 'reports' && (
            <div className="space-y-6 fade-in-section">
              
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 font-display">Reportes analíticos</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">Indicadores generales y desempeño de atención del hospital</p>
                </div>
              </div>

              {/* Fila superior de mini KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <div className="premium-card p-5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pacientes Atendidos Hoy</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-extrabold text-slate-900 leading-tight font-display">{stats.atendidosTotal}</span>
                    <span className="text-xs font-bold text-green-600 flex items-center gap-0.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                      +14%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 font-semibold">Frente a la media de la semana anterior</p>
                </div>

                <div className="premium-card p-5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tiempo Promedio de Admisión</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-extrabold text-slate-900 leading-tight font-display">1.8 min</span>
                    <span className="text-xs font-bold text-green-600 flex items-center gap-0.5">
                      -2.1%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 font-semibold">Triage automatizado redujo latencias en un 33%</p>
                </div>

                <div className="premium-card p-5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tasa de derivación a Shockroom</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-extrabold text-slate-900 leading-tight font-display">8.3%</span>
                    <span className="text-xs font-bold text-slate-500">
                      Estable
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 font-semibold">Total de ingresos Críticos de Nivel 1</p>
                </div>

              </div>

              {/* Reportes de Distribución de Triajes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 select-none">
                
                {/* Distribución por nivel */}
                <div className="premium-card p-6">
                  <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-3 mb-4 font-display">Distribución de casos clínicos por Triage</h3>
                  
                  <div className="space-y-4 pt-1">
                    
                    {/* Críticos */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-rose-600">Nivel 1 - Crítica</span>
                        <span className="text-slate-800">8.3% (2 casos)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-rose-500 h-2 rounded-full" style={{ width: '8.3%' }}></div>
                      </div>
                    </div>

                    {/* Urgentes */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-orange-500">Nivel 2 - Urgente</span>
                        <span className="text-slate-800">20.8% (5 casos)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-orange-500 h-2 rounded-full" style={{ width: '20.8%' }}></div>
                      </div>
                    </div>

                    {/* Estables */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-amber-500">Nivel 3 - Estable</span>
                        <span className="text-slate-800">33.3% (8 casos)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-amber-500 h-2 rounded-full" style={{ width: '33.3%' }}></div>
                      </div>
                    </div>

                    {/* Leves */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-green-600">Nivel 4 - Leve</span>
                        <span className="text-slate-800">37.6% (9 casos)</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '37.6%' }}></div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Casos por Especialidad / Área */}
                <div className="premium-card p-6">
                  <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-3 mb-4 font-display">Ingresos por Especialidades y Áreas</h3>
                  
                  <div className="space-y-4 pt-1">
                    
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-rose-600">
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          Cardiología
                        </span>
                        <span className="text-slate-800">12%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-rose-500 h-2 rounded-full" style={{ width: '12%' }}></div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-amber-600">
                          <Bone className="w-3.5 h-3.5" />
                          Traumatología
                        </span>
                        <span className="text-slate-800">28%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-amber-600 h-2 rounded-full" style={{ width: '28%' }}></div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-indigo-600">
                          <Brain className="w-3.5 h-3.5" />
                          Neurología
                        </span>
                        <span className="text-slate-800">15%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-indigo-500 h-2 rounded-full" style={{ width: '15%' }}></div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-blue-600">
                          <Stethoscope className="w-3.5 h-3.5" />
                          Medicina General
                        </span>
                        <span className="text-slate-800">45%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: CONFIGURACIÓN (INTERACTIVA DE ALTA CALIDAD)                         */}
          {/* ========================================================================= */}
          {currentTab === 'config' && (
            <div className="space-y-6 fade-in-section">
              
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 font-display">Configuración</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">Control del Webhook de n8n, simulador y directivas de triaje</p>
                </div>
              </div>

              {/* Formulario de Configuraciones */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start select-none">
                
                {/* Conexión de Servidores e IA */}
                <div className="lg:col-span-8 premium-card p-6 space-y-5">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                    <Settings className="w-4.5 h-4.5 text-indigo-600" />
                    <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest font-display">Ajustes Generales del Ecosistema</h3>
                  </div>
                  {/* Webhook Url input */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block pl-0.5">Webhook de n8n para clasificación</label>
                    <input
                      type="text"
                      value={configWebhookUrl}
                      onChange={(e) => setConfigWebhookUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-bold focus:bg-white focus:ring-2 focus:ring-indigo-150 transition-all font-mono"
                    />
                    <p className="text-[9px] text-slate-400 font-semibold pl-0.5 leading-normal">
                      Dirección física donde se aloja el workflow de n8n que recibe el POST con los datos clínicos y devuelve la evaluación de OpenAI.
                    </p>
                  </div>

                  {/* Interruptor de Simulador Local */}
                  <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">Motor de Reglas Clínicas Local (Simulador)</h4>
                      <p className="text-[10px] text-slate-400 font-semibold leading-normal max-w-md">
                        Si está activo, omitirá la conexión directa a n8n y utilizará el motor de reglas clínicas programado en local. Desactívalo para habilitar el flujo inteligente de n8n.
                      </p>
                    </div>

                    {/* Botón selector tipo switch */}
                    <div 
                      onClick={() => setConfigUseLocalMock(!configUseLocalMock)}
                      className={`w-12 h-6.5 rounded-full p-1 cursor-pointer flex items-center transition-all duration-300 ${
                        configUseLocalMock ? 'bg-indigo-600 justify-end' : 'bg-slate-350 justify-start'
                      }`}
                    >
                      <div className="w-4.5 h-4.5 bg-white rounded-full shadow-md"></div>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      localStorage.setItem('triage_n8n_webhook_url', configWebhookUrl);
                      localStorage.setItem('triage_use_local_mock', configUseLocalMock ? 'true' : 'false');
                      alert('¡Configuraciones guardadas localmente con éxito! Los diagnósticos usarán el canal seleccionado en tiempo real.');
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 px-6 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-100"
                  >
                    Guardar configuraciones
                  </button>

                </div>

                {/* Directivas Informativas */}
                <div className="lg:col-span-4 bg-indigo-50/70 border border-indigo-150 rounded-2xl p-5 space-y-3.5 text-xs font-semibold text-indigo-800 leading-relaxed shadow-sm">
                  <h4 className="text-xs font-extrabold text-indigo-900 uppercase tracking-wide">Directivas de Triaje Hospitalario</h4>
                  <p>
                    La asignación de colores y prioridades está construida bajo los parámetros internacionales estandarizados del <strong>Protocolo de Mánchester</strong>.
                  </p>
                  <ul className="space-y-1.5 list-disc pl-4 text-[11px] font-bold text-indigo-700">
                    <li>Nivel 1 (Rojo): Riesgo de vida inmediato.</li>
                    <li>Nivel 2 (Naranja): Urgencia severa.</li>
                    <li>Nivel 3 (Amarillo): Urgencia moderada.</li>
                    <li>Nivel 4 (Verde): Triage clínico leve.</li>
                  </ul>
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

      {/* 3. MODAL COMPROBANTE TÉRMICO CLÍNICO (MOCKUP EXACTO IMAGEN 2 / TICKET COMPLETO) */}
      {showTicketModal && selectedTicketPatient && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fadeIn select-none selection:bg-slate-200">
          <div className="w-full max-w-[290px] bg-white rounded-2xl p-6 font-mono text-[10px] space-y-4.5 shadow-2xl border border-slate-200 relative print-area">
            
            {/* Cabezal de ticket */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-repeat-x bg-[linear-gradient(135deg,transparent_33.3%,#e2e8f0_33.3%,#e2e8f0_66.6%,transparent_66.6%)] bg-[size:6px_6px]"></div>

            <div className="text-center border-b border-dashed border-slate-300 pb-3.5 pt-2">
              <h2 className="text-xs font-black uppercase tracking-tight text-slate-900 leading-none">MediTriage AI</h2>
              <span className="text-[8px] text-slate-400 block mt-1.5">HOSPITAL CLÍNICO DE ADMISIÓN</span>
            </div>

            <div className="space-y-3 text-slate-800">
              <div>
                <span className="text-slate-400 block uppercase text-[8px] font-bold">Paciente:</span>
                <span className="font-extrabold uppercase text-slate-950 text-xs">{selectedTicketPatient.nombre}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 block uppercase text-[8px] font-bold">Edad/Género:</span>
                  <span className="font-extrabold">{selectedTicketPatient.edad} años / {(selectedTicketPatient.genero || 'Seleccionar').substring(0,1)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase text-[8px] font-bold">T. en Cola:</span>
                  <span className="font-extrabold">{getWaitTime(selectedTicketPatient.created_at)}</span>
                </div>
              </div>

              <div className="border-t border-b border-dashed border-slate-300 py-2.5">
                <span className="text-slate-400 block uppercase text-[8px] font-bold">Triage Asignado:</span>
                <span className="font-black text-slate-950 uppercase text-xs block mt-0.5">
                  Nivel {selectedTicketPatient.nivel} - {selectedTicketPatient.prioridad}
                </span>
              </div>
              
              <div>
                <span className="text-slate-400 block uppercase text-[8px] font-bold">Área de Derivación:</span>
                <span className="font-extrabold text-slate-950 uppercase text-[9px] block mt-0.5 leading-tight">{selectedTicketPatient.area}</span>
              </div>
            </div>

            <div className="text-[8px] text-slate-400 border-t border-dashed border-slate-200 pt-2.5 text-center leading-normal">
              {new Date(selectedTicketPatient.created_at).toLocaleString('es-ES', { hour12: false })}<br />
              ESTACIÓN DE CONTROL DE TRIAGE
            </div>

            {/* Controles del Modal (Ocultados en impresión) */}
            <div className="flex gap-2 pt-2.5 select-none font-sans print-hidden">
              <button 
                onClick={() => setShowTicketModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold py-2.5 rounded-xl text-[9px] uppercase tracking-wider transition-colors cursor-pointer border border-slate-200"
              >
                Cerrar
              </button>
              
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-2.5 rounded-xl text-[9px] uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 4. MODAL DETALLES DEL CASO CLÍNICO */}
      {selectedDetailsPatient && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fadeIn select-none selection:bg-slate-200">
          <div className="w-full max-w-xl bg-white rounded-2xl p-6 space-y-5 shadow-2xl border border-slate-200">
            
            <div className="flex items-center justify-between border-b border-slate-150 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Registro Médico Detallado</span>
                  <span className={`px-2 py-0.5 rounded-md text-[8px] font-extrabold tracking-wide uppercase flex items-center gap-1 ${
                    selectedDetailsPatient.source === 'n8n_production' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                      : selectedDetailsPatient.source === 'local_ai_rules'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-slate-50 text-slate-600 border border-slate-200'
                  }`}>
                    {selectedDetailsPatient.source === 'n8n_production' ? (
                      <>
                        <Sparkles className="w-2.5 h-2.5 text-emerald-500 animate-pulse shrink-0" />
                        IA (Gemini)
                      </>
                    ) : selectedDetailsPatient.source === 'local_ai_rules' ? (
                      <>
                        <Activity className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                        Reglas Locales
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                        Precargado
                      </>
                    )}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 font-display mt-0.5">{selectedDetailsPatient.nombre}</h3>
              </div>
              
              <button 
                onClick={() => setSelectedDetailsPatient(null)}
                className="w-7 h-7 rounded-lg border border-slate-200 hover:border-slate-350 hover:bg-slate-50 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs font-semibold">
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-150">
                <div>
                  <span className="text-[8px] uppercase text-slate-400 block font-bold">Identificación</span>
                  <span className="text-slate-800 font-extrabold text-[11px] block mt-0.5">ID: {selectedDetailsPatient.id}</span>
                </div>
                <div>
                  <span className="text-[8px] uppercase text-slate-400 block font-bold">Edad / Género</span>
                  <span className="text-slate-800 font-extrabold text-[11px] block mt-0.5">{selectedDetailsPatient.edad}a / {selectedDetailsPatient.genero}</span>
                </div>
                <div>
                  <span className="text-[8px] uppercase text-slate-400 block font-bold">Nivel / Triage</span>
                  <span className={`text-[11px] block mt-0.5 uppercase ${getPriorityTextColor(selectedDetailsPatient.prioridad)}`}>
                    Nivel {selectedDetailsPatient.nivel}
                  </span>
                </div>
                <div>
                  <span className="text-[8px] uppercase text-slate-400 block font-bold">Espera Activa</span>
                  <span className="text-slate-800 font-extrabold text-[11px] block mt-0.5">{getWaitTime(selectedDetailsPatient.created_at)}</span>
                </div>
              </div>

              {/* Sintomas */}
              <div className="space-y-1.5">
                <span className="text-[8px] uppercase text-slate-400 block font-bold">Cuadro Sintomático</span>
                <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-slate-700 leading-relaxed font-medium text-[11px]">
                  {selectedDetailsPatient.sintomas}
                </div>
              </div>

              {/* Recomendacion de IA */}
              <div className="space-y-1.5">
                <span className="text-[8px] uppercase text-slate-400 block font-bold">Directiva y Protocolos de Triage Asignados</span>
                <div className="bg-indigo-50/70 border border-indigo-150 p-3.5 rounded-xl text-slate-700 leading-relaxed font-medium text-[11px]">
                  {selectedDetailsPatient.recomendacion}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[8px] uppercase text-slate-400 block font-bold">Nivel de dolor asignado</span>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xs font-bold text-slate-800 shrink-0">{selectedDetailsPatient.dolor} / 10</span>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden flex gap-0.5">
                      {[...Array(10)].map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-full flex-1 ${
                            idx < selectedDetailsPatient.dolor
                              ? selectedDetailsPatient.dolor >= 8 ? 'bg-rose-500' : selectedDetailsPatient.dolor >= 5 ? 'bg-orange-500' : 'bg-green-500'
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-[8px] uppercase text-slate-400 block font-bold">Área de Derivación sugerida</span>
                  <span className="font-extrabold text-slate-800 text-xs mt-1 flex items-center gap-1.5">
                    {getAreaIcon(selectedDetailsPatient.area)}
                    {selectedDetailsPatient.area}
                  </span>
                </div>
              </div>

            </div>

            {/* Footer de Detalles */}
            <div className="flex gap-2 pt-4 border-t border-slate-150 font-sans select-none">
              
              <button 
                onClick={() => {
                  setSelectedTicketPatient(selectedDetailsPatient);
                  setShowTicketModal(true);
                }}
                className="flex-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-extrabold py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                Comprobante
              </button>

              {selectedDetailsPatient.estado === 'En espera' && (
                <button 
                  onClick={() => {
                    handleDischargePatient(selectedDetailsPatient.id);
                    setSelectedDetailsPatient(null);
                  }}
                  className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-150"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  Dar de Alta de la cola
                </button>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
