import React, { useState, useRef } from "react";

const TARGET_TIME = 2.5;

const Zhonya = () => {
  const [isStarted, setIsStarted] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState("");
  const timerRef = useRef();

  const startGame = () => {
    setIsStarted(true);
    setResult("");
    setElapsed(0);
    setStartTime(Date.now());
    timerRef.current = setInterval(() => {
      setElapsed(((Date.now() - startTime) / 1000).toFixed(2));
    }, 10);
  };

  const stop = () => {
    if (!isStarted) return;
    clearInterval(timerRef.current);
    setIsStarted(false);
    const diff = Math.abs(elapsed - TARGET_TIME);
    if (diff < 0.1) {
      setResult(`대성공! ${elapsed}초 (±0.1초 이내)`);
    } else if (diff < 0.25) {
      setResult(`성공! ${elapsed}초 (±0.25초 이내)`);
    } else {
      setResult(`실패... ${elapsed}초`);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-yellow-200">
      <h2 className="text-2xl mb-2 font-bold">존야 타이밍 맞추기</h2>
      <div className="mb-2">타겟: 딱 {TARGET_TIME}초에 맞춰 "존야!"를 누르세요.</div>
      <div className="text-4xl font-mono">{isStarted ? elapsed : "0.00"}초</div>
      <button
        className="bg-yellow-500 hover:bg-yellow-600 px-5 py-2 my-3 rounded disabled:bg-gray-300"
        onClick={startGame}
        disabled={isStarted}
      >
        시작
      </button>
      <button
        className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2 rounded disabled:bg-gray-400"
        onClick={stop}
        disabled={!isStarted}
      >
        존야!
      </button>
      <div className="text-lg mt-4">{result}</div>
    </div>
  );
};

export default Zhonya;
