import React, { useState, useRef, useEffect, useCallback } from "react";
import smiteImg from "../assets/강타.png";
import dragonImg from "../assets/드래곤.png";

const Smite = () => {
  const [smiteDamage, setSmiteDamage] = useState(600);
  const BASE_HP = 2000;
  const [currentHp, setCurrentHp] = useState(BASE_HP);
  const [isStarted, setIsStarted] = useState(false);
  const [result, setResult] = useState("");
  const intervalRef = useRef(null);

  const decreaseHp = useCallback((hp, damage) => {
    let newHp = hp - damage;
    newHp = Math.floor(newHp / 10) * 10;
    if (newHp < 0) newHp = 0;
    return newHp;
  }, []);

  const startGame = useCallback(() => {
    setCurrentHp(BASE_HP);
    setResult("");
    setIsStarted(true);

    intervalRef.current = setInterval(() => {
      setCurrentHp((prev) => {
        if (prev > 0) {
          const damage = Math.floor(Math.random() * 45) + 20;
          const decreasedHp = decreaseHp(prev, damage);
          if (decreasedHp <= 0) {
            clearInterval(intervalRef.current);
            setIsStarted(false);
            setResult("실패! 적 HP 0이 됨");
            return 0;
          }
          return decreasedHp;
        } else {
          clearInterval(intervalRef.current);
          setIsStarted(false);
          return 0;
        }
      });
    }, 100);
  }, [BASE_HP, decreaseHp]);

  const smiteCheck = useCallback(() => {
    if (!isStarted) return;
    clearInterval(intervalRef.current);
    setIsStarted(false);

    const lowerBound = smiteDamage - 30;
    const upperBound = smiteDamage + 30;

    if (currentHp <= upperBound && currentHp >= lowerBound) {
      setResult("성공! 오브젝트를 먹었습니다!");
    } else {
      setResult("실패! 오브젝트를 빼앗겼습니다!");
    }
  }, [currentHp, isStarted, smiteDamage]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === "d") {
        smiteCheck();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [smiteCheck]);

  const hpPercentage = (currentHp / BASE_HP) * 100;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-800 text-white p-6">
      <h2 className="text-3xl font-bold mb-10">강타 타이밍 맞추기</h2>

      {/* 피해량 선택 + 시작 버튼 - 가로 flex + 간격 */}
      <div className="flex items-center gap-8 mb-14">
        <div className="flex flex-col">
          <label htmlFor="smiteDamageSelect" className="font-semibold mb-2">
            피해량 선택:
          </label>
          <select
            id="smiteDamageSelect"
            className="rounded text-black p-2 w-28"
            value={smiteDamage}
            onChange={(e) => setSmiteDamage(Number(e.target.value))}
            disabled={isStarted}
          >
            <option value={600}>600</option>
            <option value={1000}>1000</option>
          </select>
        </div>

        <button
          className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded font-semibold disabled:bg-gray-700 transition-colors"
          onClick={startGame}
          disabled={isStarted}
          type="button"
        >
          시작
        </button>
      </div>

      {/* 드래곤 이미지 + HP바 영역 - 충분한 margin-bottom */}
      <div className="relative w-[320px] h-[260px] select-none mb-20 flex flex-col items-center">
        <img
          src={dragonImg}
          alt="드래곤"
          className="w-full h-full object-contain rounded"
          draggable={false}
        />
        {/* HP 바 배경 (입체감 있는 빨간색) */}
        <div
          className="absolute left-1/2 transform -translate-x-1/2 top-6 w-5/6 h-10 rounded-lg border border-red-900"
          style={{
            background: "linear-gradient(180deg, #900000, #600000)",
            boxShadow:
              "inset 0 2px 6px rgba(255, 0, 0, 0.8), inset 0 -2px 6px rgba(150, 0, 0, 0.8)",
          }}
        >
          <div
            className="h-full rounded-lg transition-all duration-150 ease-linear"
            style={{
              width: `${hpPercentage}%`,
              background: "linear-gradient(90deg, #ff0000, #b30000)",
              boxShadow: "0 0 10px 3px rgba(255,0,0,0.8)",
            }}
          />
        </div>

        {/* HP 숫자 */}
        <div className="absolute left-1/2 transform -translate-x-1/2 top-0 w-5/6 text-white text-center font-mono font-bold text-lg z-30 select-none pointer-events-none">
          HP: {currentHp} / {BASE_HP}
        </div>
      </div>

      {/* 강타 이미지 + 결과 메시지 영역, 드래곤 이미지보다 충분히 아래 */}
      <div className="flex flex-col items-center mt-20">
        <img
          src={smiteImg}
          alt="강타"
          style={{ width: "60px", height: "60px" }}
          className={`cursor-pointer mb-5 mt-6 transition-transform ${
            isStarted ? "hover:scale-110" : "opacity-50 cursor-not-allowed"
          }`}
          onClick={isStarted ? smiteCheck : undefined}
          title="강타 (D 키 누르거나 이미지 클릭)"
          draggable={false}
        />
        <div className="text-lg min-h-[30px] text-center">{result}</div>
      </div>
    </div>
  );
};

export default Smite;
