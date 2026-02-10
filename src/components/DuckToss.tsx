"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface DuckTossProps {
  onToss: () => Promise<boolean>;
  tokenBalance: number;
  tokensPerToss: number;
}

export default function DuckToss({
  onToss,
  tokenBalance,
  tokensPerToss,
}: DuckTossProps) {
  const [arrowPosition, setArrowPosition] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [isTossing, setIsTossing] = useState(false);
  const [score, setScore] = useState(0);
  const [bestDistance, setBestDistance] = useState(0);
  const [resultMessage, setResultMessage] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [duckStyle, setDuckStyle] = useState<React.CSSProperties>({});

  const arrowRef = useRef({ position: 0, direction: 1 });
  const animFrameRef = useRef<number>(0);
  const activeRef = useRef(true);

  // Keep activeRef in sync
  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  // Arrow animation loop
  useEffect(() => {
    const SPEED = 0.5;
    function tick() {
      if (!activeRef.current) {
        animFrameRef.current = requestAnimationFrame(tick);
        return;
      }
      const a = arrowRef.current;
      a.position += a.direction * SPEED;
      if (a.position >= 100) {
        a.position = 100;
        a.direction = -1;
      } else if (a.position <= 0) {
        a.position = 0;
        a.direction = 1;
      }
      setArrowPosition(a.position);
      animFrameRef.current = requestAnimationFrame(tick);
    }
    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  const getAccuracy = (position: number) => {
    const distanceFromCenter = Math.abs(50 - position);
    return Math.max(0, 100 - distanceFromCenter * 2);
  };

  const calculateDistance = (accuracy: number) => {
    return Math.round(1000 * (accuracy / 100));
  };

  const handleToss = useCallback(async () => {
    if (!isActive || isTossing) return;

    setIsTossing(true);
    setIsActive(false);

    // Attempt token transfer before allowing toss
    let allowed = false;
    try {
      allowed = await onToss();
    } catch {
      allowed = false;
    }

    if (!allowed) {
      setIsTossing(false);
      setIsActive(true);
      return;
    }

    const accuracy = getAccuracy(arrowRef.current.position);
    const distance = calculateDistance(accuracy);

    setScore(distance);
    setBestDistance((prev) => Math.max(prev, distance));

    // Result message
    let msg = "";
    if (accuracy >= 95) msg = "PERFECT! 🎯";
    else if (accuracy >= 80) msg = "GREAT! ⭐";
    else if (accuracy >= 60) msg = "GOOD! 👍";
    else if (accuracy >= 40) msg = "OK 😐";
    else msg = "MISS! 😅";

    setResultMessage(msg);
    setShowResult(true);

    // Animate duck
    const throwDist = (accuracy / 100) * 80;
    const throwHeight = (accuracy / 100) * 60;
    setDuckStyle({
      transition: "all 2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      transform: `translate(${throwDist}vw, -${throwHeight}vh) rotate(${throwDist * 5}deg)`,
      opacity: 0,
    });

    // Reset after animation
    setTimeout(() => {
      setDuckStyle({});
      setShowResult(false);
      arrowRef.current.position = Math.random() * 100;
      arrowRef.current.direction = Math.random() > 0.5 ? 1 : -1;
      setIsActive(true);
      setIsTossing(false);
    }, 2500);
  }, [isActive, isTossing, onToss]);

  // Spacebar handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        handleToss();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [handleToss]);

  // Generate yard lines
  const yardLines = [];
  const MAX_YARDS = 3000;
  const STEP = 100;
  for (let yards = STEP; yards <= MAX_YARDS; yards += STEP) {
    const t = yards / MAX_YARDS;
    const bottomPercent = 100 - Math.pow(t, 0.45) * 95;
    const isMajor = yards % 500 === 0;
    yardLines.push(
      <div
        key={yards}
        className={`yard-line${isMajor ? " major" : ""}`}
        style={{ bottom: `${bottomPercent}%` }}
        data-yards={`${yards} yd`}
      >
        <span className="hash left" />
        <span className="hash right" />
      </div>
    );
  }

  const canAffordToss = tokenBalance >= tokensPerToss;

  return (
    <>
      <style>{`
        .dt-container {
          font-family: 'Arial', sans-serif;
          background: #2d5a1b;
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .dt-game {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px;
          position: relative;
        }
        .dt-score-area {
          text-align: center;
          padding: 20px;
          position: relative;
          z-index: 2;
          background: rgba(0, 0, 0, 0.25);
          border-radius: 0 0 15px 15px;
        }
        .dt-score {
          font-size: 48px;
          font-weight: bold;
          color: #fff;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.4);
        }
        .dt-best {
          font-size: 24px;
          color: rgba(255,255,255,0.8);
          margin-top: 10px;
          text-shadow: 1px 1px 3px rgba(0,0,0,0.3);
        }
        .dt-balance-bar {
          font-size: 14px;
          color: rgba(255,255,255,0.7);
          margin-top: 6px;
        }
        .dt-duck-area {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .dt-field-bg {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background:
            repeating-linear-gradient(90deg,
              rgba(0,0,0,0) 0px, rgba(0,0,0,0) 28px,
              rgba(0,0,0,0.03) 28px, rgba(0,0,0,0.03) 56px),
            linear-gradient(to top, #3a7a22 0%, #2d6a1a 30%, #245a14 60%, #1d4a10 100%);
        }
        .dt-field-bg::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image:
            radial-gradient(ellipse 2px 6px at 20% 80%, #4a9030 0%, transparent 100%),
            radial-gradient(ellipse 2px 5px at 50% 85%, #3d8025 0%, transparent 100%),
            radial-gradient(ellipse 1px 7px at 80% 78%, #4a9030 0%, transparent 100%),
            radial-gradient(ellipse 2px 5px at 10% 90%, #3d8025 0%, transparent 100%),
            radial-gradient(ellipse 1px 6px at 65% 92%, #4a9030 0%, transparent 100%),
            radial-gradient(ellipse 2px 4px at 35% 75%, #3d8025 0%, transparent 100%);
          background-size: 60px 40px;
          opacity: 0.6;
          pointer-events: none;
        }
        .dt-yard-lines {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          pointer-events: none;
        }
        .yard-line {
          position: absolute;
          left: 5%; right: 5%;
          height: 2px;
          background: rgba(255, 255, 255, 0.35);
          pointer-events: none;
        }
        .yard-line::before {
          content: attr(data-yards);
          position: absolute;
          left: -2px; top: -8px;
          transform: translateX(-100%);
          font-size: 11px;
          color: rgba(255, 255, 255, 0.5);
          font-weight: bold;
          white-space: nowrap;
        }
        .yard-line::after {
          content: attr(data-yards);
          position: absolute;
          right: -2px; top: -8px;
          transform: translateX(100%);
          font-size: 11px;
          color: rgba(255, 255, 255, 0.5);
          font-weight: bold;
          white-space: nowrap;
        }
        .yard-line.major {
          height: 3px;
          background: rgba(255, 255, 255, 0.55);
        }
        .yard-line.major::before,
        .yard-line.major::after {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.7);
          top: -9px;
        }
        .yard-line .hash {
          position: absolute;
          top: -4px;
          width: 2px;
          height: 10px;
          background: rgba(255, 255, 255, 0.3);
        }
        .yard-line .hash.left { left: 33%; }
        .yard-line .hash.right { left: 66%; }
        .dt-duck {
          font-size: 80px;
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.3));
        }
        .dt-result {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          font-size: 36px;
          font-weight: bold;
          color: #fff;
          text-shadow: 2px 2px 8px rgba(0,0,0,0.5);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s;
        }
        .dt-result.show { opacity: 1; }
        .dt-meter-container {
          background: #2c3e50;
          padding: 30px;
          border-radius: 20px 20px 0 0;
          box-shadow: 0 -5px 20px rgba(0,0,0,0.3);
        }
        .dt-meter-title {
          text-align: center;
          color: white;
          font-size: 24px;
          margin-bottom: 15px;
          font-weight: bold;
        }
        .dt-meter {
          width: 100%;
          max-width: 600px;
          height: 100px;
          background: linear-gradient(to right,
            #e74c3c 0%, #e67e22 20%, #f39c12 40%,
            #2ecc71 47%, #27ae60 50%, #2ecc71 53%,
            #f39c12 60%, #e67e22 80%, #e74c3c 100%);
          border-radius: 10px;
          position: relative;
          margin: 0 auto;
          box-shadow: inset 0 2px 10px rgba(0,0,0,0.3);
        }
        .dt-center-line {
          position: absolute;
          left: 50%; top: 0; bottom: 0;
          width: 4px;
          background: white;
          transform: translateX(-50%);
          box-shadow: 0 0 10px rgba(255,255,255,0.5);
        }
        .dt-arrow {
          position: absolute;
          top: 50%;
          width: 0; height: 0;
          border-left: 20px solid transparent;
          border-right: 20px solid transparent;
          border-top: 40px solid #fff;
          transform: translate(-50%, -50%);
          filter: drop-shadow(0 2px 5px rgba(0,0,0,0.5));
          transition: left 0.05s linear;
        }
        .dt-instructions {
          text-align: center;
          color: white;
          font-size: 20px;
          margin-top: 15px;
          animation: dt-pulse 2s infinite;
        }
        .dt-instructions.warning { color: #e74c3c; animation: none; }
        @keyframes dt-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>

      <div className="dt-container">
        <div
          className="dt-game"
          onClick={canAffordToss ? handleToss : undefined}
          style={{ cursor: canAffordToss ? "pointer" : "default" }}
        >
          <div className="dt-score-area">
            <div className="dt-score">{score} ft</div>
            <div className="dt-best">Best: {bestDistance} ft</div>
            <div className="dt-balance-bar">
              Balance: {tokenBalance} tokens | Cost per toss: {tokensPerToss}
            </div>
          </div>

          <div className="dt-duck-area">
            <div className="dt-field-bg" />
            <div className="dt-yard-lines">{yardLines}</div>
            <div className="dt-duck" style={duckStyle}>
              🦆
            </div>
            <div className={`dt-result${showResult ? " show" : ""}`}>
              {resultMessage}
            </div>
          </div>

          <div className="dt-meter-container">
            <div className="dt-meter-title">POWER METER</div>
            <div className="dt-meter">
              <div className="dt-center-line" />
              <div
                className="dt-arrow"
                style={{ left: `${arrowPosition}%` }}
              />
            </div>
            {canAffordToss ? (
              <div className="dt-instructions">Click to throw!</div>
            ) : (
              <div className="dt-instructions warning">
                Not enough tokens! Need {tokensPerToss} to toss.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
