 (function() {
        'use strict';

        // ----- DOM refs -----
        const textInput = document.getElementById('textInput');
        const charCount = document.getElementById('charCount');
        const speakBtn = document.getElementById('speakBtn');
        const stopBtn = document.getElementById('stopBtn');
        const clearBtn = document.getElementById('clearBtn');
        const voiceSelect = document.getElementById('voiceSelect');
        const rateControl = document.getElementById('rateControl');
        const pitchControl = document.getElementById('pitchControl');
        const rateValue = document.getElementById('rateValue');
        const pitchValue = document.getElementById('pitchValue');
        const statusText = document.getElementById('statusText');
        const statusEl = document.getElementById('status');

        // ----- State -----
        let speechSynth = window.speechSynthesis;
        let currentUtterance = null;
        let availableVoices = [];
        let isSpeaking = false;
        let isPaused = false;

        // ----- Character counter -----
        function updateCharCount() {
            const len = textInput.value.length;
            charCount.textContent = len;
        }
        textInput.addEventListener('input', updateCharCount);
        updateCharCount();

        // ----- Load voices -----
        function loadVoices() {
            return new Promise((resolve) => {
                let voices = speechSynth.getVoices();
                if (voices.length > 0) {
                    resolve(voices);
                    return;
                }
                speechSynth.onvoiceschanged = function() {
                    voices = speechSynth.getVoices();
                    resolve(voices);
                };
                // Fallback: if voices don't load after 2 seconds, try again
                setTimeout(() => {
                    voices = speechSynth.getVoices();
                    if (voices.length > 0) resolve(voices);
                }, 2000);
            });
        }

        function populateVoiceList(voices) {
            availableVoices = voices;
            voiceSelect.innerHTML = '';

            if (!voices || voices.length === 0) {
                voiceSelect.innerHTML = '<option value="">No voices available</option>';
                return;
            }

            // Group by language
            const groups = {};
            voices.forEach(voice => {
                const lang = voice.lang || 'unknown';
                if (!groups[lang]) groups[lang] = [];
                groups[lang].push(voice);
            });

            // Sort languages
            const sortedLangs = Object.keys(groups).sort();

            sortedLangs.forEach(lang => {
                const optgroup = document.createElement('optgroup');
                optgroup.label = lang;

                groups[lang].forEach(voice => {
                    const option = document.createElement('option');
                    option.value = voice.name;
                    option.textContent = voice.name + (voice.default ? ' ⭐' : '');
                    if (voice.default) option.selected = true;
                    optgroup.appendChild(option);
                });

                voiceSelect.appendChild(optgroup);
            });

            // If no default selected, pick first
            if (!voiceSelect.value && voices.length > 0) {
                voiceSelect.value = voices[0].name;
            }
        }

        // Initialize voices
        loadVoices().then(voices => {
            populateVoiceList(voices);
        }).catch(err => {
            console.error('Error loading voices:', err);
            voiceSelect.innerHTML = '<option value="">Error loading voices</option>';
        });

        // ----- Update rate/pitch displays -----
        rateControl.addEventListener('input', function() {
            rateValue.textContent = parseFloat(this.value).toFixed(1) + 'x';
        });

        pitchControl.addEventListener('input', function() {
            pitchValue.textContent = parseFloat(this.value).toFixed(1) + 'x';
        });

        // ----- Set status -----
        function setStatus(text, type = 'idle') {
            statusText.textContent = text;
            statusEl.className = 'status';
            if (type === 'speaking') {
                statusEl.classList.add('speaking');
            } else if (type === 'error') {
                statusEl.classList.add('error');
            }
        }

        // ----- Speak -----
        function speakText() {
            const text = textInput.value.trim();

            if (!text) {
                setStatus('⚠️ Please enter some text to speak', 'error');
                return;
            }

            // Cancel any ongoing speech
            if (speechSynth.speaking) {
                speechSynth.cancel();
            }

            // Create utterance
            const utterance = new SpeechSynthesisUtterance(text);
            currentUtterance = utterance;

            // Set voice
            const selectedVoiceName = voiceSelect.value;
            if (selectedVoiceName) {
                const voice = availableVoices.find(v => v.name === selectedVoiceName);
                if (voice) utterance.voice = voice;
            }

            // Set rate and pitch
            utterance.rate = parseFloat(rateControl.value);
            utterance.pitch = parseFloat(pitchControl.value);

            // Event: start
            utterance.onstart = function() {
                isSpeaking = true;
                speakBtn.disabled = true;
                stopBtn.disabled = false;
                setStatus('🔊 Speaking...', 'speaking');
            };

            // Event: end
            utterance.onend = function() {
                isSpeaking = false;
                speakBtn.disabled = false;
                stopBtn.disabled = true;
                setStatus('✅ Speech complete', 'idle');
                currentUtterance = null;
            };

            // Event: error
            utterance.onerror = function(event) {
                isSpeaking = false;
                speakBtn.disabled = false;
                stopBtn.disabled = true;
                currentUtterance = null;
                if (event.error !== 'canceled') {
                    setStatus('❌ Error: ' + event.error, 'error');
                } else {
                    setStatus('⏹ Speech stopped', 'idle');
                }
            };

            // Speak
            speechSynth.speak(utterance);
        }

        // ----- Stop speech -----
        function stopSpeech() {
            if (speechSynth.speaking) {
                speechSynth.cancel();
            }
            isSpeaking = false;
            speakBtn.disabled = false;
            stopBtn.disabled = true;
            currentUtterance = null;
            setStatus('⏹ Stopped', 'idle');
        }

        // ----- Clear text -----
        function clearText() {
            if (isSpeaking) {
                stopSpeech();
            }
            textInput.value = '';
            updateCharCount();
            textInput.focus();
            setStatus('✕ Cleared', 'idle');
        }

        // ----- Event listeners -----
        speakBtn.addEventListener('click', speakText);

        stopBtn.addEventListener('click', stopSpeech);

        clearBtn.addEventListener('click', clearText);

        // Keyboard shortcut: Ctrl+Enter to speak
        textInput.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                speakText();
            }
        });

        // Re-load voices if they change (e.g., when navigating away/back)
        document.addEventListener('visibilitychange', function() {
            if (!document.hidden) {
                loadVoices().then(voices => {
                    if (voices.length > 0) {
                        populateVoiceList(voices);
                    }
                });
            }
        });

        // Clean up on page unload
        window.addEventListener('beforeunload', function() {
            if (speechSynth.speaking) {
                speechSynth.cancel();
            }
        });

        // Initial status
        setStatus('✨ Ready — press Speak or Ctrl+Enter', 'idle');

        console.log('🔊 Text-to-Speech Converter loaded successfully!');
        console.log('ℹ️  Press Ctrl+Enter to speak from the textarea.');

    })();