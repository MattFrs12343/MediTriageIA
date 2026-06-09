// Servicio de Triaje Inteligente - MediTriage AI

const getN8NWebhookUrl = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem('triage_n8n_webhook_url') || import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/clasificar';
  }
  return import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/clasificar';
};

/**
 * Clasifica los síntomas del paciente y determina la prioridad del triaje.
 * Intenta contactar con el Webhook de n8n y, si falla o está en modo mock,
 * ejecuta un motor de reglas clínicas simulado de alta fidelidad.
 */
export async function clasificarPaciente(formData) {
  let useLocalMock = import.meta.env.VITE_LOCAL_MOCK_API === 'true';
  if (typeof window !== 'undefined' && window.localStorage) {
    const saved = window.localStorage.getItem('triage_use_local_mock');
    if (saved !== null) {
      useLocalMock = saved === 'true';
    }
  }

  if (!useLocalMock) {
    try {
      const webhookUrl = getN8NWebhookUrl();
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          source: 'n8n_production',
          data: {
            prioridad: data.prioridad || 'ESTABLE',
            nivel: data.nivel || '3',
            area: data.area || 'Consulta General',
            recomendacion: data.recomendacion || 'Evaluación médica estándar.',
          }
        };
      }
    } catch (error) {
      console.warn('Error al conectar con n8n, aplicando motor de reglas clínico simulado:', error);
    }
  }

  // Simulación del motor clínico (Fallback / Modo Local)
  // Esperar 1.5s para simular latencia de red y procesamiento de la IA de OpenAI
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const sintomasLower = formData.sintomas.toLowerCase();
  
  let prioridad = 'LEVE';
  let nivel = '4';
  let area = 'Consulta Externa';
  let recomendacion = 'Paciente con sintomatología no urgente. Se aconseja descanso, hidratación y control sintomático en casa o consulta externa.';

  // Regla 1: CRÍTICA (Riesgo vital inmediato)
  if (
    formData.perdidaConciencia || 
    formData.dificultadRespiratoria && formData.pain >= 8 ||
    sintomasLower.includes('infarto') || 
    sintomasLower.includes('paro') || 
    sintomasLower.includes('ahogo') ||
    sintomasLower.includes('pecho') && formData.pain >= 8
  ) {
    prioridad = 'CRÍTICA';
    nivel = '1';
    area = 'Shock Room / Reanimación';
    
    if (sintomasLower.includes('pecho') || sintomasLower.includes('infarto')) {
      recomendacion = 'Sospecha de Síndrome Coronario Agudo (Infarto). Tomar electrocardiograma de 12 derivaciones en menos de 10 minutos. Canalizar dos vías periféricas, iniciar oxigenoterapia si sat < 94% y alertar a cardiólogo de guardia.';
    } else if (formData.perdidaConciencia) {
      recomendacion = 'Pérdida de conciencia activa. Mantener vía aérea permeable, control cervical, tomar signos vitales completos, escala de Glasgow y hemoglucotest. Preparar equipo de reanimación cardiopulmonar.';
    } else {
      recomendacion = 'Insuficiencia respiratoria severa. Posible compromiso inminente de la vía aérea. Administrar oxígeno a alto flujo, monitorizar saturación continua y preparar equipo para intubación/soporte ventilatorio.';
    }
  }
  // Regla 2: URGENTE (Cuadro agudo sin riesgo vital inmediato)
  else if (
    formData.dificultadRespiratoria ||
    formData.pain >= 7 ||
    (formData.fiebre && formData.pain >= 6) ||
    sintomasLower.includes('fractura') ||
    sintomasLower.includes('apendicitis') ||
    sintomasLower.includes('quemadura') ||
    sintomasLower.includes('hemorragia')
  ) {
    prioridad = 'URGENTE';
    nivel = '2';
    area = 'Emergencia General';

    if (sintomasLower.includes('fractura')) {
      recomendacion = 'Fractura sospechada o evidente. Inmovilizar la extremidad afectada, evaluar pulsos distales, coloración y llenado capilar. Administrar analgesia endovenosa prescrita y solicitar radiografía.';
    } else if (sintomasLower.includes('apendicitis') || sintomasLower.includes('abdomen') || sintomasLower.includes('abdominal')) {
      recomendacion = 'Sospecha de abdomen agudo quirúrgico. Mantener al paciente en ayuno estricto (NPO). Canalizar vía venosa para hidratación salina. Solicitar ecografía abdominal y analítica sanguínea urgente con perfil preoperatorio.';
    } else if (sintomasLower.includes('quemadura')) {
      recomendacion = 'Quemadura térmica/química. Irrigación abundante con solución salina fría, remover ropa no adherida, cubrir con gasas estériles húmedas y evaluar requerimiento de hidratación por fórmula de Parkland.';
    } else {
      recomendacion = 'Paciente con sintomatología aguda severa. Canalizar vía venosa periférica, iniciar control de dolor y monitoreo de signos vitales cada 15 minutos en sala de espera prioritaria.';
    }
  }
  // Regla 3: ESTABLE (Prioridad media, sin compromiso sistémico)
  else if (
    formData.fiebre ||
    formData.nauseas ||
    formData.pain >= 4 ||
    sintomasLower.includes('infeccion') ||
    sintomasLower.includes('gripe') ||
    sintomasLower.includes('orina')
  ) {
    prioridad = 'ESTABLE';
    nivel = '3';
    area = 'Consulta Rápida / Triage';

    if (formData.fiebre) {
      recomendacion = 'Síndrome febril moderado. Administrar antipiréticos vía oral (Paracetamol 1g). Fomentar hidratación oral. Control de temperatura cada 30 minutos hasta estabilizar.';
    } else if (sintomasLower.includes('orina') || sintomasLower.includes('urinaria')) {
      recomendacion = 'Sospecha de infección urinaria. Solicitar muestra de orina para urocultivo y sedimento. Administrar analgésicos de la vía urinaria e hidratación abundante.';
    } else {
      recomendacion = 'Sintomatología moderada y estable. Ubicar al paciente en sala de espera general. Evaluación médica programada dentro del rango de 60 a 120 minutos.';
    }
  }

  return {
    success: true,
    source: 'local_ai_rules',
    data: {
      prioridad,
      nivel,
      area,
      recomendacion
    }
  };
}
