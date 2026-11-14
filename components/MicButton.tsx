"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

// The browser's built-in speech recognition (Chrome, Edge, Safari). TypeScript doesn't ship
// its types, so only the parts we use are declared here.
type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onend: () => void;
  onerror: (event: { error: string }) => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionConstructor = new () => Recognition;

function getRecognition() {
  const w = window as unknown as Record<
    string,
    RecognitionConstructor | undefined
  >;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

// Support is only knowable in the browser; the server can't know, so it renders the disabled state.
const noopSubscribe = () => () => {};
const isSupported = () => getRecognition() !== undefined;
const isSupportedOnServer = () => false;

// Dictates into a text box: what you say is appended to the current text, and stays editable.
export function MicButton({
  value,
  onChange,
  disabled,
  className,
}: {
  value: string;
  onChange: (text: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const supported = useSyncExternalStore(
    noopSubscribe,
    isSupported,
    isSupportedOnServer,
  );
  const [listening, setListening] = useState(false);
  const [failed, setFailed] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  if (!supported || failed) {
    return (
      <span title="Voice input isn't supported in this browser. Try Chrome or Edge.">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled
          className={className}
          aria-label="Voice input not supported"
        >
          <Mic className="size-4 opacity-40" />
        </Button>
      </span>
    );
  }

  const toggle = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Recognition = getRecognition();
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language;

    const base = value.trim() ? `${value.trim()} ` : "";
    recognition.onresult = (event) => {
      const spoken = Array.from(
        event.results,
        (result) => result[0].transcript,
      ).join("");
      onChange(base + spoken);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = (event) => {
      setListening(false);
      // "network" / "service-not-allowed" = the browser blocks its speech service (e.g. Brave)
      if (event.error === "network" || event.error === "service-not-allowed") {
        setFailed(true);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <Button
      type="button"
      size="icon"
      variant={listening ? "destructive" : "ghost"}
      onClick={toggle}
      disabled={disabled}
      className={className}
      aria-label={listening ? "Stop dictation" : "Dictate"}
      title={listening ? "Stop dictation" : "Dictate"}
    >
      {listening ? <Square className="size-3.5" /> : <Mic className="size-4" />}
    </Button>
  );
}
