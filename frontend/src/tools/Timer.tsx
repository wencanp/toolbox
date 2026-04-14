import { useState, useEffect, useRef } from 'react';

const DEFAULT_TIME = 25 * 60;

export default function Timer() {
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_TIME);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [minutes, setMinutes] = useState<string>('25');
  const [seconds, setSeconds] = useState<string>('00');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<number>(DEFAULT_TIME);
  const minutesRef = useRef<HTMLInputElement>(null);
  const secondsRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev: number) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    setMinutes(m.toString().padStart(2, '0'));
    setSeconds(s.toString().padStart(2, '0'));
  }, [timeLeft, isRunning]);

  const clampValue = (value: string): string => {
    const num = parseInt(value, 10);
    if (isNaN(num)) return '00';
    if (num > 59) return '59';
    return num.toString().padStart(2, '0');
  };

  const validateAndUpdate = (value: string, type: 'minutes' | 'seconds', isBlurring: boolean) => {
    const processed = isBlurring ? clampValue(value) : value;
    
    if (type === 'minutes') {
      setMinutes(processed);
      if (isBlurring && processed === '00' && seconds === '00') {
        setSeconds('01');
      }
    } else {
      setSeconds(processed);
      if (isBlurring && processed === '00' && minutes === '00') {
        setMinutes('01');
      }
    }
  };

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (hasStarted) return;
    const value = e.target.value.replace(/\D/g, '');
    validateAndUpdate(value, 'minutes', false);
  };

  const handleSecondsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (hasStarted) return;
    const value = e.target.value.replace(/\D/g, '');
    validateAndUpdate(value, 'seconds', false);
  };

  const handleMinutesBlur = () => {
    validateAndUpdate(minutes, 'minutes', true);
  };

  const handleSecondsBlur = () => {
    validateAndUpdate(seconds, 'seconds', true);
  };

  const handleStartPause = () => {
    if (!isRunning) {
      setHasStarted(true);
      const totalSeconds = parseInt(minutes, 10) * 60 + parseInt(seconds, 10);
      if (totalSeconds > 0) {
        setTimeLeft(totalSeconds);
        setStartTime(totalSeconds);
      }
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(startTime);
    setMinutes(Math.floor(startTime / 60).toString().padStart(2, '0'));
    setSeconds((startTime % 60).toString().padStart(2, '0'));
    setHasStarted(false);
  };

  const canEdit = !hasStarted;

  return (
    <div className="timer-container">
      <div className="timer-display">
        <input
          ref={minutesRef}
          type="text"
          value={minutes}
          onChange={handleMinutesChange}
          onBlur={handleMinutesBlur}
          onFocus={(e) => e.target.select()}
          disabled={!canEdit}
          className={`timer-input ${!canEdit ? 'disabled' : 'active'}`}
          maxLength={2}
        />
        <span className="timer-separator">:</span>
        <input
          ref={secondsRef}
          type="text"
          value={seconds}
          onChange={handleSecondsChange}
          onBlur={handleSecondsBlur}
          onFocus={(e) => e.target.select()}
          disabled={!canEdit}
          className={`timer-input ${!canEdit ? 'disabled' : 'active'}`}
          maxLength={2}
        />
      </div>
      <div className="timer-controls">
        <button onClick={handleStartPause} className="timer-btn">
          {isRunning ? '⏸' : '▶'}
        </button>
        <button onClick={handleReset} className="timer-btn">
          ↻
        </button>
      </div>
    </div>
  );
}