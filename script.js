// ── STATE GERAL ──
let activeFoodItem = null;
let isGolden = false;

// ── STATE MODO MANUAL ──-
let manualTimeSet = 15 * 60;     
let manualTimeSeconds = 15 * 60; 
let tempC = 200; 
let isManualRunning = false;
let manualInterval = null;

// ── STATE MODO AUTOMÁTICO ──
let autoTimeSeconds = 0;
let isAutoRunning = false;
let autoTargetTemp = 200; 
let autoCurrentTemp = 25; 

// Função Auxiliar
function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

// ── TAB SWITCH ──
function switchTab(id, e) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    e.target.classList.add('active');
}

// ==========================================
// MODO MANUAL
// ==========================================
function adjust(type, delta) {
    if (isManualRunning) return; 

    if (type === 'timer') {
        let currentMinutes = Math.floor(manualTimeSet / 60);
        currentMinutes = Math.max(1, Math.min(99, currentMinutes + delta));
        manualTimeSet = currentMinutes * 60;
        manualTimeSeconds = manualTimeSet;
        document.getElementById('timer-val').textContent = formatTime(manualTimeSeconds);
    } else {
        tempC = Math.max(80, Math.min(250, tempC + delta));
        document.getElementById('temp-val').textContent = tempC + '°';
    }
}

function toggleGolden(el) {
    isGolden = !isGolden;
    el.classList.toggle('active', isGolden);
    if (isGolden) showToast('✨ Modo Golden Ativado!'); 
    else showToast('Modo Golden Desativado');
}

function toggleStart() {
    isManualRunning = !isManualRunning;
    const btn = document.getElementById('btn-start-manual');
    const btnCancel = document.getElementById('btn-cancel-manual');
    
    if (isManualRunning) {
        btn.classList.add('running');
        btn.textContent = '⏸ PAUSAR';
        btnCancel.style.display = 'inline-block';
        
        manualInterval = setInterval(() => {
            if (manualTimeSeconds <= 0) {
                cancelManual(); 
                showToast('✓ Preparo Manual Concluído!');
                return;
            }
            manualTimeSeconds--;
            document.getElementById('timer-val').textContent = formatTime(manualTimeSeconds);
        }, 1000);
    } else {
        clearInterval(manualInterval);
        btn.classList.remove('running');
        btn.textContent = '▶ CONTINUAR';
    }
}

function cancelManual() {
    clearInterval(manualInterval);
    isManualRunning = false;
    
    manualTimeSeconds = manualTimeSet; 
    document.getElementById('timer-val').textContent = formatTime(manualTimeSeconds);
    
    const btn = document.getElementById('btn-start-manual');
    btn.classList.remove('running');
    btn.textContent = '▶ INICIAR';
    
    document.getElementById('btn-cancel-manual').style.display = 'none'; 
    showToast('⏹ Preparo manual cancelado');
}


// ==========================================
// MODO AUTOMÁTICO
// ==========================================
function selectMode(el, temp, timeMinutes) {
    // 1. REGRA: Se já tem um item selecionado, bloqueia a troca até cancelar!
    if (activeFoodItem !== null && activeFoodItem !== el) {
        showToast('⏹ Cancele o preparo atual para escolher outro!');
        return;
    }
    
    // Se clicar no mesmo item já ativo, não faz nada
    if (activeFoodItem === el) return;

    document.querySelectorAll('.menu-item, .more-item').forEach(i => i.classList.remove('selected'));
    el.classList.add('selected');
    activeFoodItem = el;

    if (temp && timeMinutes) {
        document.getElementById('spec-temp').value = temp;
        document.getElementById('spec-time').value = timeMinutes;
        updateSpecify();
        
        autoTimeSeconds = timeMinutes * 60;
        autoTargetTemp = parseInt(temp);

        // Atualiza a UI do rodapé
        document.getElementById('auto-footer').style.display = 'flex';
        document.getElementById('auto-status-display').textContent = formatTime(autoTimeSeconds);
        document.getElementById('auto-temp-display').textContent = autoCurrentTemp + '°';
        
        document.getElementById('btn-start-auto').textContent = '▶ INICIAR';
        document.getElementById('btn-start-auto').classList.remove('running');

        showToast(`✓ Selecionado: ${temp}° · ${timeMinutes}min`);
    }
}

function toggleAutoStart() {
    if (!activeFoodItem) return;

    isAutoRunning = !isAutoRunning;
    const btn = document.getElementById('btn-start-auto');

    if (isAutoRunning) {
        btn.classList.add('running');
        btn.textContent = '⏸ PAUSAR';
    } else {
        btn.classList.remove('running');
        btn.textContent = '▶ CONTINUAR';
    }
}

function cancelAuto() {
    isAutoRunning = false;
    
    document.getElementById('auto-footer').style.display = 'none';
    document.querySelectorAll('.menu-item, .more-item').forEach(i => i.classList.remove('selected'));
    
    const btn = document.getElementById('btn-start-auto');
    btn.classList.remove('running');
    btn.textContent = '▶ INICIAR';

    activeFoodItem = null;
    showToast('⏹ Preparo cancelado');
}

// ==========================================
// SISTEMA GLOBAL DE TEMPERATURA E TEMPO (AUTO)
// ==========================================
setInterval(() => {
    // 1. Simulação Térmica
    if (isAutoRunning) {
        if (autoCurrentTemp < autoTargetTemp) {
            autoCurrentTemp += Math.floor(Math.random() * 9) + 4; 
            if (autoCurrentTemp > autoTargetTemp) autoCurrentTemp = autoTargetTemp;
        } else {
            if (Math.random() > 0.6) {
                let variation = Math.floor(Math.random() * 3) - 1; 
                autoCurrentTemp += variation;
                if (autoCurrentTemp > autoTargetTemp + 2) autoCurrentTemp = autoTargetTemp + 2;
                if (autoCurrentTemp < autoTargetTemp - 4) autoCurrentTemp = autoTargetTemp - 4;
            }
        }
    } else {
        // Esfria lentamente (média de 1º a cada 5 segundos)
        if (autoCurrentTemp > 25) {
            if (Math.random() < 0.20) { 
                autoCurrentTemp -= 1; 
            }
            if (autoCurrentTemp < 25) autoCurrentTemp = 25;
        }
    }

    // 2. Atualiza APENAS o rodapé de controle (textos da lista ficam intactos)
    if (document.getElementById('auto-footer').style.display !== 'none') {
        document.getElementById('auto-temp-display').textContent = autoCurrentTemp + '°';
    }

    // 3. Timer Regressivo
    if (isAutoRunning) {
        if (autoTimeSeconds <= 0) {
            cancelAuto();
            showToast('✓ Preparo Automático Concluído!');
        } else {
            autoTimeSeconds--;
            document.getElementById('auto-status-display').textContent = formatTime(autoTimeSeconds);
        }
    }
}, 1000);


// ==========================================
// LÓGICA DO "SPECIFY" / "MORE"
// ==========================================
function toggleSpecify(el) {
    // Bloqueia a abertura se já tem algum item rodando/selecionado
    if (activeFoodItem !== null && activeFoodItem !== el) {
        showToast('⏹ Cancele o preparo atual para configurar!');
        return;
    }

    const specifyOpen = document.getElementById('specify-panel').classList.contains('open');
    document.getElementById('specify-panel').classList.toggle('open', !specifyOpen);
    document.getElementById('specify-chevron').classList.toggle('open', !specifyOpen);
    
    if (!specifyOpen) {
        document.getElementById('more-panel').classList.remove('open');
        document.getElementById('more-chevron').classList.remove('open');
        updateSpecify();
    }
}

function updateSpecify() {
    const t = document.getElementById('spec-temp').value;
    const m = document.getElementById('spec-time').value;
    document.getElementById('spec-temp-val').textContent = t + '°';
    document.getElementById('spec-time-val').textContent = m + 'min';
}

function applySpecify() {
    const specifyRow = document.querySelector('[onclick="toggleSpecify(this)"]');
    
    if (activeFoodItem !== null && activeFoodItem !== specifyRow) {
        showToast('⏹ Cancele o preparo atual antes de aplicar nova configuração!');
        return;
    }

    const t = document.getElementById('spec-temp').value;
    const m = document.getElementById('spec-time').value;
    
    // Atualiza o resumo apenas da aba Specify
    document.getElementById('specify-summary').textContent = t + '° · ' + m + 'min';
    
    // Inicia a seleção usando o item de Specify
    selectMode(specifyRow, t, m);

    document.getElementById('specify-panel').classList.remove('open');
    document.getElementById('specify-chevron').classList.remove('open');
}

function toggleMore(el) {
    // Bloqueia a abertura se já tem algum item rodando/selecionado
    if (activeFoodItem !== null) {
        showToast('⏹ Cancele o preparo atual para ver mais opções!');
        return;
    }

    const moreOpen = document.getElementById('more-panel').classList.contains('open');
    document.getElementById('more-panel').classList.toggle('open', !moreOpen);
    document.getElementById('more-chevron').classList.toggle('open', !moreOpen);
    
    if (!moreOpen) {
        document.getElementById('specify-panel').classList.remove('open');
        document.getElementById('specify-chevron').classList.remove('open');
    }
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
}

updateSpecify();