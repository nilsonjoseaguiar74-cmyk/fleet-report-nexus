import { useState, useRef, useEffect, useCallback } from "react";
import { Mic, Square, Play, Pause, Trash2, AlertCircle, CheckCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AudioRecorderProps {
  onTranscription: (text: string) => void;
  onAudioReady?: (blob: Blob | null) => void;
  currentText: string;
}

export const AudioRecorder = ({ onTranscription, onAudioReady, currentText }: AudioRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcription, setTranscription] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastResultTimeRef = useRef<number>(0);
  const iosTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRestartTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isStoppingRef = useRef(false);
  const MAX_DURATION = 120; // 2 minutes max

  // Detect platform
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const isPWA = window.matchMedia('(display-mode: standalone)').matches;

  // Check if Speech Recognition is supported
  const isSpeechRecognitionSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  
  // PWA on iOS doesn't support speech recognition well
  const speechRecognitionDisabled = isIOS && isPWA;

  const initializeSpeechRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || speechRecognitionDisabled) return null;

    const recognition = new SpeechRecognition();
    recognition.continuous = !isIOS; // iOS doesn't handle continuous well
    recognition.interimResults = true;
    recognition.lang = "pt-BR";
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      lastResultTimeRef.current = Date.now();
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + " ";
        } else {
          interim += transcript;
        }
      }

      if (final) {
        setTranscription(prev => (prev + final).trim());
      }
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      
      if (event.error === "not-allowed") {
        setError("Permissão de microfone negada para transcrição.");
      } else if (event.error === "no-speech") {
        // Silently restart on iOS
        if (isIOS && !isStoppingRef.current) {
          restartRecognition();
        }
      } else if (event.error === "network") {
        setWarning("Sem conexão. A transcrição não está disponível.");
      } else if (event.error === "aborted") {
        // Normal stop, do nothing
      }
    };

    recognition.onend = () => {
      // On iOS, recognition ends frequently - restart if still recording
      if (isIOS && !isStoppingRef.current && isRecording) {
        restartRecognition();
      }
    };

    return recognition;
  }, [isIOS, speechRecognitionDisabled, isRecording]);

  const restartRecognition = useCallback(() => {
    if (recognitionRestartTimeoutRef.current) {
      clearTimeout(recognitionRestartTimeoutRef.current);
    }

    recognitionRestartTimeoutRef.current = setTimeout(() => {
      if (recognitionRef.current && !isStoppingRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.log("Could not restart recognition:", e);
        }
      }
    }, 100);
  }, []);

  useEffect(() => {
    recognitionRef.current = initializeSpeechRecognition();

    return () => {
      stopRecording();
      if (audioURL) {
        URL.revokeObjectURL(audioURL);
      }
      if (iosTimeoutRef.current) {
        clearTimeout(iosTimeoutRef.current);
      }
      if (recognitionRestartTimeoutRef.current) {
        clearTimeout(recognitionRestartTimeoutRef.current);
      }
    };
  }, []);

  // Update parent when transcription changes
  useEffect(() => {
    if (transcription) {
      onTranscription(currentText ? `${currentText} ${transcription}` : transcription);
    }
  }, [transcription]);

  // Notify parent when audio blob changes
  useEffect(() => {
    if (onAudioReady) {
      onAudioReady(audioBlob);
    }
  }, [audioBlob, onAudioReady]);

  // iOS timeout check - finalize if no results for 750ms
  useEffect(() => {
    if (isIOS && isRecording && !speechRecognitionDisabled) {
      const checkInterval = setInterval(() => {
        const timeSinceLastResult = Date.now() - lastResultTimeRef.current;
        
        // If we have interim results and no new results for 750ms, commit them
        if (interimTranscript && timeSinceLastResult > 750) {
          setTranscription(prev => (prev + " " + interimTranscript).trim());
          setInterimTranscript("");
        }
      }, 200);

      return () => clearInterval(checkInterval);
    }
  }, [isIOS, isRecording, interimTranscript, speechRecognitionDisabled]);

  const startRecording = async () => {
    try {
      setError("");
      setWarning("");
      isStoppingRef.current = false;
      
      // Show warning for PWA on iOS
      if (speechRecognitionDisabled) {
        setWarning("Transcrição não disponível no modo app. O áudio será gravado normalmente.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setAudioURL(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start(1000);
      setIsRecording(true);
      setDuration(0);
      lastResultTimeRef.current = Date.now();

      timerRef.current = setInterval(() => {
        setDuration(prev => {
          if (prev >= MAX_DURATION - 1) {
            stopRecording();
            return MAX_DURATION;
          }
          return prev + 1;
        });
      }, 1000);

      // Start speech recognition (reinitialize on iOS)
      if (!speechRecognitionDisabled) {
        if (isIOS) {
          recognitionRef.current = initializeSpeechRecognition();
        }
        
        if (recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (e) {
            console.log("Recognition start error:", e);
          }
        }
      }
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setError("Erro ao acessar o microfone. Verifique as permissões.");
    }
  };

  const stopRecording = () => {
    isStoppingRef.current = true;

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.log("Recognition already stopped");
      }
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (iosTimeoutRef.current) {
      clearTimeout(iosTimeoutRef.current);
      iosTimeoutRef.current = null;
    }

    if (recognitionRestartTimeoutRef.current) {
      clearTimeout(recognitionRestartTimeoutRef.current);
      recognitionRestartTimeoutRef.current = null;
    }

    // Commit any remaining interim results
    if (interimTranscript) {
      setTranscription(prev => (prev + " " + interimTranscript).trim());
      setInterimTranscript("");
    }

    setIsRecording(false);
  };

  const removeAudio = () => {
    if (audioURL) {
      URL.revokeObjectURL(audioURL);
    }
    setAudioURL(null);
    setAudioBlob(null);
    setTranscription("");
    setDuration(0);
    setIsPlaying(false);
    setWarning("");
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
        {!audioURL ? (
          <>
            <Button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              variant={isRecording ? "destructive" : "outline"}
              size="sm"
              className={`gap-2 w-full sm:w-auto ${isRecording ? "animate-pulse" : ""}`}
            >
              {isRecording ? (
                <>
                  <Square className="h-4 w-4" />
                  <span>Parar Gravação</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  <span>Gravar Áudio</span>
                </>
              )}
            </Button>

            {isRecording && (
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-destructive rounded-full animate-pulse" />
                <span className="font-mono font-medium text-foreground">
                  {formatTime(duration)} / {formatTime(MAX_DURATION)}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2 w-full">
            <audio
              ref={audioRef}
              src={audioURL}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />

            <Button
              type="button"
              onClick={togglePlayback}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>Pausar</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Ouvir</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              onClick={removeAudio}
              variant="ghost"
              size="sm"
              className="gap-2 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              <span>Remover</span>
            </Button>

            <div className="flex items-center gap-1 text-sm text-primary bg-primary/10 px-3 py-1.5 rounded-lg">
              <CheckCircle className="h-4 w-4" />
              <span className="font-medium">{formatTime(duration)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Real-time transcription display */}
      {(isRecording || transcription) && !speechRecognitionDisabled && (
        <div className="p-3 bg-muted/50 border border-border/50 rounded-xl">
          <span className="text-xs font-medium text-muted-foreground uppercase mb-2 block">
            Transcrição {isRecording && "(tempo real)"}
          </span>
          <p className="text-sm text-foreground max-h-32 overflow-y-auto">
            {transcription}
            {interimTranscript && (
              <span className="text-muted-foreground italic"> {interimTranscript}</span>
            )}
            {!transcription && !interimTranscript && isRecording && (
              <span className="text-muted-foreground italic">Aguardando fala...</span>
            )}
          </p>
        </div>
      )}

      {/* Warning message */}
      {warning && (
        <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-400 text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{warning}</span>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Helper text */}
      {!isRecording && !audioURL && !error && (
        <p className="text-xs text-muted-foreground">
          {speechRecognitionDisabled
            ? "Grave um áudio descrevendo a ocorrência. O áudio será salvo automaticamente."
            : isSpeechRecognitionSupported
            ? `Grave um áudio descrevendo a ocorrência. A transcrição será adicionada automaticamente.${isIOS ? " (melhor desempenho em Chrome)" : ""}`
            : "Grave um áudio descrevendo a ocorrência. (Transcrição não disponível neste navegador)"}
        </p>
      )}
    </div>
  );
};

// Add type declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
