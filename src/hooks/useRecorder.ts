import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../shared/letter';
import { request } from '../services/api';
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
interface RecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [n: number]: { isFinal: boolean; [n: number]: { transcript: string } };
  };
}
declare global {
  interface Window {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  }
}
export function useRecorder(
  enhanced: boolean,
  language: string,
  onTranscript: (text: string, language?: Language) => void,
) {
  const [status, setStatus] = useState<
    'idle' | 'requesting' | 'listening' | 'silence' | 'stopped' | 'transcribing' | 'error'
  >('idle');
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [interim, setInterim] = useState('');
  const stream = useRef<MediaStream | null>(null),
    context = useRef<AudioContext | null>(null),
    analyser = useRef<AnalyserNode | null>(null),
    recorder = useRef<MediaRecorder | null>(null),
    recognition = useRef<Recognition | null>(null),
    frame = useRef(0),
    session = useRef(0),
    cancelled = useRef(false),
    canvas = useRef<HTMLCanvasElement>(null),
    callback = useRef(onTranscript);
  callback.current = onTranscript;
  const active = status === 'listening' || status === 'silence';
  function release() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    void context.current?.close();
    context.current = null;
    analyser.current = null;
    cancelAnimationFrame(frame.current);
  }
  useEffect(
    () => () => {
      cancelled.current = true;
      session.current++;
      recognition.current?.abort();
      if (recorder.current?.state === 'recording') recorder.current.stop();
      release();
    },
    [],
  );
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [active]);
  useEffect(() => {
    if (seconds >= 180 && active) stop();
  }, [seconds]);
  function draw() {
    const node = analyser.current,
      el = canvas.current;
    if (!node || !el) return;
    const data = new Uint8Array(node.frequencyBinCount),
      ctx = el.getContext('2d');
    let silentFrames = 0;
    function paint() {
      if (!ctx || !analyser.current) return;
      analyser.current.getByteFrequencyData(data);
      ctx.clearRect(0, 0, el!.width, el!.height);
      let energy = 0;
      for (let i = 0; i < 40; i++) {
        const v = data[i * 3] || 0;
        energy += v;
        const h = Math.max(3, (v / 255) * 62);
        ctx.fillStyle = '#214e40';
        ctx.beginPath();
        ctx.roundRect(i * 8 + 4, (80 - h) / 2, 3, h, 2);
        ctx.fill();
      }
      silentFrames = energy < 150 ? silentFrames + 1 : 0;
      setStatus((s) =>
        s === 'listening' || s === 'silence' ? (silentFrames > 100 ? 'silence' : 'listening') : s,
      );
      frame.current = requestAnimationFrame(paint);
    }
    paint();
  }
  async function start() {
    const recordingId = ++session.current;
    setError('');
    setInterim('');
    setSeconds(0);
    setStatus('requesting');
    cancelled.current = false;
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        throw new Error(
          'Microphone access requires HTTPS or localhost. You can type your words below.',
        );
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (cancelled.current || recordingId !== session.current) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = input;
      context.current = new AudioContext();
      await context.current.resume();
      analyser.current = context.current.createAnalyser();
      analyser.current.fftSize = 256;
      context.current.createMediaStreamSource(input).connect(analyser.current);
      if (enhanced) {
        if (!window.MediaRecorder)
          throw new Error(
            'Audio recording is unavailable in this browser. Please use manual input.',
          );
        const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((x) =>
          MediaRecorder.isTypeSupported(x),
        );
        const rec = new MediaRecorder(input, mime ? { mimeType: mime } : undefined);
        recorder.current = rec;
        const chunks: BlobPart[] = [];
        rec.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data);
        };
        rec.onstop = async () => {
          if (cancelled.current || recordingId !== session.current) {
            chunks.length = 0;
            return;
          }
          release();
          const blob = new Blob(chunks, { type: rec.mimeType });
          chunks.length = 0;
          recorder.current = null;
          if (!blob.size) {
            setStatus('error');
            setError('No audio was captured. Please try again.');
            return;
          }
          setStatus('transcribing');
          try {
            const form = new FormData();
            form.append(
              'audio',
              blob,
              `recording.${rec.mimeType.includes('mp4') ? 'mp4' : rec.mimeType.includes('ogg') ? 'ogg' : 'webm'}`,
            );
            form.append('language', language);
            const data = await request<{ text: string; language?: Language }>('transcribe', {
              method: 'POST',
              body: form,
            });
            if (cancelled.current || recordingId !== session.current) return;
            if (!data.text.trim()) throw new Error('No speech was recognised. Please try again.');
            callback.current(data.text, data.language);
            setStatus('stopped');
          } catch (e) {
            if (!cancelled.current && recordingId === session.current) {
              setError(e instanceof Error ? e.message : 'Transcription failed.');
              setStatus('error');
            }
          }
        };
        rec.start();
      } else {
        const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Speech)
          throw new Error(
            'Browser speech recognition is unavailable here. Try Chrome or Edge, or type your words below.',
          );
        const speech = new Speech();
        recognition.current = speech;
        speech.lang = language === 'auto' ? 'en-IN' : `${language}-IN`;
        speech.continuous = true;
        speech.interimResults = true;
        let result = '';
        speech.onresult = (e) => {
          if (cancelled.current || recordingId !== session.current) return;
          let draft = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) result += e.results[i][0].transcript + ' ';
            else draft += e.results[i][0].transcript;
          }
          setInterim(result + draft);
        };
        speech.onerror = (e) => {
          if (cancelled.current || recordingId !== session.current) return;
          if (e.error !== 'aborted') {
            setError(
              e.error === 'not-allowed'
                ? 'Speech access was denied. Allow microphone access or type your words.'
                : `Speech recognition stopped (${e.error}). You can retry or type below.`,
            );
            setStatus('error');
            release();
          }
        };
        speech.onend = () => {
          if (cancelled.current || recordingId !== session.current) return;
          release();
          if (!cancelled.current) {
            if (result.trim()) {
              callback.current(result.trim());
              setStatus((s) => (s === 'error' ? s : 'stopped'));
            } else {
              setError('No speech was recognised. Please try again or type below.');
              setStatus('error');
            }
            setInterim('');
          }
        };
        speech.start();
      }
      setStatus('listening');
      draw();
    } catch (e) {
      if (cancelled.current || recordingId !== session.current) return;
      release();
      setStatus('error');
      setError(
        e instanceof DOMException && e.name === 'NotAllowedError'
          ? 'Microphone access was denied. You can enable it in browser settings or type below.'
          : e instanceof Error
            ? e.message
            : 'The microphone could not start.',
      );
    }
  }
  function stop() {
    if (recorder.current?.state === 'recording') recorder.current.stop();
    else {
      recognition.current?.stop();
      release();
      setStatus('stopped');
    }
  }
  function cancel() {
    cancelled.current = true;
    session.current++;
    if (recorder.current?.state === 'recording') recorder.current.stop();
    recognition.current?.abort();
    release();
    setStatus('idle');
    setInterim('');
    setSeconds(0);
  }
  return { status, error, seconds, interim, canvas, active, start, stop, cancel };
}
