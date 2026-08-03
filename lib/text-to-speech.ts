// Text-to-speech utility using Web Speech API
// Provides cross-browser TTS functionality with fallback support

export interface TTSOptions {
  rate?: number;      // Speech rate (0.1 to 10, default 1)
  pitch?: number;     // Voice pitch (0 to 2, default 1)
  volume?: number;    // Volume (0 to 1, default 1)
  lang?: string;      // Language code (default 'en-US')
}

export class TextToSpeech {
  private synthesis: SpeechSynthesis | null = null;
  private isSupported: boolean = false;

  constructor() {
    // Check if Web Speech API is supported
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
      this.isSupported = true;
    }
  }

  /**
   * Check if TTS is supported in the current browser
   */
  public isAvailable(): boolean {
    return this.isSupported;
  }

  /**
   * Speak the given text using the Web Speech API
   */
  public async speak(text: string, options: TTSOptions = {}): Promise<void> {
    return new Promise(async (resolve, reject) => {
      if (!this.synthesis || !this.isSupported) {
        reject(new Error('Text-to-speech not supported in this browser'));
        return;
      }

      // Cancel any ongoing speech
      this.synthesis.cancel();

      // Wait for voices to load (required for Chrome)
      const voices = await this.waitForVoices();

      // Debug logging
      console.log('TTS: Available voices:', voices.length);
      if (voices.length === 0) {
        console.warn('TTS: No voices available. Trying to speak anyway...');
      }

      // Create utterance
      const utterance = new SpeechSynthesisUtterance(text);

      // Apply options
      utterance.rate = options.rate ?? 0.9;  // Slightly slower for better clarity
      utterance.pitch = options.pitch ?? 1.0;
      utterance.volume = options.volume ?? 1.0;
      utterance.lang = options.lang ?? 'en-US';

      // Try to use a preferred English voice (Chrome fix)
      if (voices.length > 0) {
        const englishVoice = voices.find(voice => voice.lang.startsWith('en')) || voices[0];
        if (englishVoice) {
          utterance.voice = englishVoice;
          console.log('TTS: Using voice:', englishVoice.name, englishVoice.lang);
        }
      }

      // Set up event handlers
      utterance.onend = () => {
        console.log('TTS: Speech ended successfully');
        resolve();
      };
      utterance.onerror = (event) => {
        console.error('TTS: Speech error:', event.error);
        reject(new Error(`Speech error: ${event.error}`));
      };
      utterance.onstart = () => {
        console.log('TTS: Speech started');
      };

      // Speak immediately - Chrome Windows works better without delay
      try {
        this.synthesis.speak(utterance);
        console.log('TTS: speak() called');
      } catch (error) {
        console.error('TTS: Exception during speak():', error);
        reject(error);
      }
    });
  }

  /**
   * Stop any ongoing speech
   */
  public stop(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  /**
   * Pause ongoing speech
   */
  public pause(): void {
    if (this.synthesis) {
      this.synthesis.pause();
    }
  }

  /**
   * Resume paused speech
   */
  public resume(): void {
    if (this.synthesis) {
      this.synthesis.resume();
    }
  }

  /**
   * Get available voices
   */
  public getVoices(): SpeechSynthesisVoice[] {
    if (!this.synthesis) return [];
    return this.synthesis.getVoices();
  }

  /**
   * Wait for voices to load (some browsers load them asynchronously)
   */
  public waitForVoices(): Promise<SpeechSynthesisVoice[]> {
    return new Promise((resolve) => {
      if (!this.synthesis) {
        resolve([]);
        return;
      }

      const voices = this.synthesis.getVoices();
      if (voices.length > 0) {
        resolve(voices);
        return;
      }

      // Wait for voices to load
      this.synthesis.onvoiceschanged = () => {
        resolve(this.synthesis!.getVoices());
      };
    });
  }
}

// Export singleton instance
export const tts = new TextToSpeech();
