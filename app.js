class FocusFlowTimer {
    constructor() {
        // App state
        this.isRunning = false;
        this.isPaused = false;
        this.mode = 'timer'; // 'timer' or 'stopwatch'
        this.currentDuration = 50; // minutes
        this.remainingTime = 50 * 60; // seconds
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isFlipped = false;
        
        // Settings
        this.theme = 'ocean';
        this.restRatio = 0.4; // 20 minutes rest for 50 minutes work
        
        // Stats (in-memory only)
        this.totalWorkedSeconds = 0;
        this.totalRestEarnedSeconds = 0;
        
        // Initialize after DOM is ready
        this.initializeElements();
        this.initializeEventListeners();
        this.updateDisplay();
        this.applyTheme();
        this.updateStats();
    }
    
    initializeElements() {
        // Timer displays
        this.timeDisplay = document.getElementById('timeDisplay');
        this.rectangleTimeDisplay = document.getElementById('rectangleTimeDisplay');
        this.timerLabel = document.getElementById('timerLabel');
        this.rectangleMode = document.getElementById('rectangleMode');
        
        // Timer containers
        this.timerCircle = document.getElementById('timerCircle');
        this.timerRectangle = document.getElementById('timerRectangle');
        this.progressCircle = document.getElementById('progressCircle');
        this.rectangleProgress = document.getElementById('rectangleProgress');
        
        // Controls
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.durationBtns = document.querySelectorAll('.duration-btn');
        this.modeBtns = document.querySelectorAll('.mode-btn');
        this.customDuration = document.getElementById('customDuration');
        
        // Settings
        this.settingsToggle = document.getElementById('settingsToggle');
        this.settingsContent = document.getElementById('settingsContent');
        this.themeBtns = document.querySelectorAll('.theme-btn');
        this.restMinutes = document.getElementById('restMinutes');
        
        // Stats
        this.totalWorked = document.getElementById('totalWorked');
        this.restEarned = document.getElementById('restEarned');
        this.workFill = document.getElementById('workFill');
        this.restFill = document.getElementById('restFill');
        
        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
    }
    
    initializeEventListeners() {
        // Timer controls
        if (this.startBtn) {
            this.startBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.startTimer();
            });
        }
        
        if (this.pauseBtn) {
            this.pauseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.pauseTimer();
            });
        }
        
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.resetTimer();
            });
        }
        
        // Duration selection
        this.durationBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const duration = parseInt(btn.dataset.duration);
                this.setDuration(duration);
            });
        });
        
        if (this.customDuration) {
            this.customDuration.addEventListener('change', (e) => {
                const value = parseInt(e.target.value);
                if (value && value > 0 && value <= 120) {
                    this.setDuration(value);
                }
            });
        }
        
        // Mode selection
        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.setMode(btn.dataset.mode);
            });
        });
        
        // Settings
        if (this.settingsToggle) {
            this.settingsToggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.toggleSettings();
            });
        }
        
        this.themeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.setTheme(btn.dataset.theme);
            });
        });
        
        if (this.restMinutes) {
            this.restMinutes.addEventListener('change', (e) => {
                const value = parseInt(e.target.value);
                if (value && value >= 5 && value <= 30) {
                    this.restRatio = value / 50;
                    this.showToast('Rest time updated!', 'success');
                }
            });
        }
    }
    
    setDuration(minutes) {
        if (this.isRunning) {
            this.showToast('Cannot change duration while timer is running!', 'warning');
            return;
        }
        
        this.currentDuration = minutes;
        this.remainingTime = minutes * 60;
        this.elapsedTime = 0;
        
        // Update active button
        this.durationBtns.forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`[data-duration="${minutes}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            if (this.customDuration) this.customDuration.value = '';
        } else {
            if (this.customDuration) this.customDuration.value = minutes;
        }
        
        this.updateDisplay();
        this.showToast(`Duration set to ${minutes} minutes`, 'success');
    }
    
    setMode(mode) {
        if (this.isRunning) {
            this.showToast('Cannot change mode while timer is running!', 'warning');
            return;
        }
        
        this.mode = mode;
        
        // Update active button
        this.modeBtns.forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`[data-mode="${mode}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        // Reset timer state
        this.remainingTime = this.currentDuration * 60;
        this.elapsedTime = 0;
        
        this.updateDisplay();
        this.updateModeLabels();
        this.showToast(`Mode changed to ${mode}`, 'success');
    }
    
    setTheme(theme) {
        this.theme = theme;
        
        // Update active theme button
        this.themeBtns.forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`[data-theme="${theme}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        this.applyTheme();
        this.showToast('Theme updated!', 'success');
    }
    
    applyTheme() {
        document.body.setAttribute('data-theme', this.theme);
    }
    
    startTimer() {
        this.isRunning = true;
        this.isPaused = false;
        
        // Flip animation
        if (!this.isFlipped) {
            this.flipToRectangle();
        }
        
        // Update controls
        if (this.startBtn) this.startBtn.classList.add('hidden');
        if (this.pauseBtn) this.pauseBtn.classList.remove('hidden');
        if (this.resetBtn) this.resetBtn.classList.remove('hidden');
        
        // Start interval
        this.timerInterval = setInterval(() => {
            this.tick();
        }, 1000);
        
        this.updateModeLabels();
        this.showToast(`${this.mode === 'timer' ? 'Timer' : 'Stopwatch'} started!`, 'info');
    }
    
    pauseTimer() {
        this.isPaused = true;
        this.isRunning = false;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        // Update controls
        if (this.startBtn) {
            this.startBtn.classList.remove('hidden');
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
        }
        if (this.pauseBtn) this.pauseBtn.classList.add('hidden');
        
        this.showToast('Timer paused', 'info');
    }
    
    resetTimer() {
        this.isRunning = false;
        this.isPaused = false;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        // Reset state
        this.remainingTime = this.currentDuration * 60;
        this.elapsedTime = 0;
        
        // Flip back to circle
        if (this.isFlipped) {
            this.flipToCircle();
        }
        
        // Update controls
        if (this.startBtn) {
            this.startBtn.classList.remove('hidden');
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> Start Focus';
        }
        if (this.pauseBtn) this.pauseBtn.classList.add('hidden');
        if (this.resetBtn) this.resetBtn.classList.add('hidden');
        
        this.updateDisplay();
        this.updateModeLabels();
        this.showToast('Timer reset', 'info');
    }
    
    tick() {
        if (this.mode === 'timer') {
            this.remainingTime--;
            this.elapsedTime++;
            
            if (this.remainingTime <= 0) {
                this.completeTimer();
                return;
            }
        } else {
            // Stopwatch mode
            this.elapsedTime++;
            
            // For progress visualization, we still use the standard duration
            if (this.elapsedTime <= this.currentDuration * 60) {
                this.remainingTime = (this.currentDuration * 60) - this.elapsedTime;
            }
        }
        
        this.updateDisplay();
    }
    
    completeTimer() {
        this.isRunning = false;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        // Add to total stats
        const workedMinutes = this.currentDuration;
        const restMinutes = Math.round(workedMinutes * this.restRatio);
        
        this.totalWorkedSeconds += workedMinutes * 60;
        this.totalRestEarnedSeconds += restMinutes * 60;
        
        // Update stats display
        this.updateStats();
        
        // Reset timer
        this.resetTimer();
        
        // Show completion message
        this.showToast(`Great job! You worked for ${workedMinutes} minutes and earned ${restMinutes} minutes of rest!`, 'success');
    }
    
    flipToRectangle() {
        this.isFlipped = true;
        
        if (this.timerCircle) {
            this.timerCircle.classList.add('flipping');
        }
        
        setTimeout(() => {
            if (this.timerCircle) this.timerCircle.classList.add('hidden');
            if (this.timerRectangle) {
                this.timerRectangle.classList.remove('hidden');
                this.timerRectangle.classList.add('active');
            }
        }, 300);
    }
    
    flipToCircle() {
        this.isFlipped = false;
        
        if (this.timerRectangle) {
            this.timerRectangle.classList.remove('active');
        }
        
        setTimeout(() => {
            if (this.timerRectangle) this.timerRectangle.classList.add('hidden');
            if (this.timerCircle) {
                this.timerCircle.classList.remove('hidden');
                this.timerCircle.classList.remove('flipping');
            }
        }, 300);
    }
    
    updateDisplay() {
        const timeStr = this.formatTime(this.mode === 'timer' ? this.remainingTime : this.elapsedTime);
        
        if (this.timeDisplay) this.timeDisplay.textContent = timeStr;
        if (this.rectangleTimeDisplay) this.rectangleTimeDisplay.textContent = timeStr;
        
        // Update progress
        this.updateProgress();
    }
    
    updateProgress() {
        const totalSeconds = this.currentDuration * 60;
        let progressPercent;
        
        if (this.mode === 'timer') {
            progressPercent = (this.elapsedTime / totalSeconds) * 100;
        } else {
            // For stopwatch, cap at 100% after standard duration
            progressPercent = Math.min((this.elapsedTime / totalSeconds) * 100, 100);
        }
        
        // Update circular progress
        if (this.progressCircle) {
            const circumference = 565.48;
            const offset = circumference - (progressPercent / 100) * circumference;
            this.progressCircle.style.strokeDashoffset = offset;
        }
        
        // Update rectangular progress
        if (this.rectangleProgress) {
            this.rectangleProgress.style.width = `${progressPercent}%`;
        }
    }
    
    updateModeLabels() {
        if (this.isRunning || this.isPaused) {
            if (this.timerLabel) this.timerLabel.textContent = this.mode === 'timer' ? 'Focus Time' : 'Stopwatch';
            if (this.rectangleMode) this.rectangleMode.textContent = this.mode === 'timer' ? 'Focus Mode' : 'Stopwatch Mode';
        } else {
            if (this.timerLabel) this.timerLabel.textContent = 'Ready to Focus';
            if (this.rectangleMode) this.rectangleMode.textContent = 'Focus Mode';
        }
    }
    
    updateStats() {
        if (this.totalWorked) this.totalWorked.textContent = this.formatTimeHours(this.totalWorkedSeconds);
        if (this.restEarned) this.restEarned.textContent = this.formatTimeHours(this.totalRestEarnedSeconds);
        
        // Update progress bars (simple visualization)
        const maxDisplay = Math.max(this.totalWorkedSeconds, this.totalRestEarnedSeconds, 3600); // At least 1 hour scale
        
        const workPercent = (this.totalWorkedSeconds / maxDisplay) * 100;
        const restPercent = (this.totalRestEarnedSeconds / maxDisplay) * 100;
        
        if (this.workFill) this.workFill.style.width = `${workPercent}%`;
        if (this.restFill) this.restFill.style.width = `${restPercent}%`;
    }
    
    toggleSettings() {
        if (this.settingsContent) {
            this.settingsContent.classList.toggle('hidden');
            if (!this.settingsContent.classList.contains('hidden')) {
                this.settingsContent.classList.add('fade-in');
            }
        }
    }
    
    formatTime(seconds) {
        const mins = Math.floor(Math.abs(seconds) / 60);
        const secs = Math.abs(seconds) % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    formatTimeHours(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
    }
    
    showToast(message, type = 'info') {
        if (!this.toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: var(--space-8);">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }
    
    getToastIcon(type) {
        switch (type) {
            case 'success': return 'check-circle';
            case 'warning': return 'exclamation-triangle';
            case 'error': return 'times-circle';
            default: return 'info-circle';
        }
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.focusFlow = new FocusFlowTimer();
    
    // Add some initial guidance
    setTimeout(() => {
        if (window.focusFlow) {
            window.focusFlow.showToast('Welcome to FocusFlow! Set your focus duration and start your productivity journey.', 'info');
        }
    }, 1000);
});

// Prevent page refresh during timer
window.addEventListener('beforeunload', (e) => {
    if (window.focusFlow && window.focusFlow.isRunning) {
        e.preventDefault();
        e.returnValue = '';
        return '';
    }
});

// Handle visibility change (tab switching)
document.addEventListener('visibilitychange', () => {
    if (window.focusFlow && window.focusFlow.isRunning && document.hidden) {
        window.focusFlow.showToast('Timer continues running in background', 'info');
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (!window.focusFlow) return;
    
    // Space bar to start/pause
    if (e.code === 'Space' && !e.target.matches('input, textarea, select')) {
        e.preventDefault();
        if (window.focusFlow.isRunning) {
            window.focusFlow.pauseTimer();
        } else {
            window.focusFlow.startTimer();
        }
    }
    
    // Escape to reset
    if (e.code === 'Escape') {
        window.focusFlow.resetTimer();
    }
});