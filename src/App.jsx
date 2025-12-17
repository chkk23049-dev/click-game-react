import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const GRID_SIZE = 9;
const GAME_SECONDS = 30;
const HIGH_SCORE_KEY = "click_game_high_score_react_v1";

function loadHighScore() {
  const v = Number(localStorage.getItem(HIGH_SCORE_KEY));
  return Number.isFinite(v) ? v : 0;
}
function saveHighScore(v) {
  localStorage.setItem(HIGH_SCORE_KEY, String(v));
}

export default function App() {
  const cells = useMemo(() => Array.from({ length: GRID_SIZE }, (_, i) => i), []);
  const [score, setScore] = useState(0);
  const [remaining, setRemaining] = useState(GAME_SECONDS);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [running, setRunning] = useState(false);
  const [difficulty, setDifficulty] = useState(650);
  const [hint, setHint] = useState("スタートを押して開始！");
  const [highScore, setHighScore] = useState(loadHighScore());

  const spawnTimerRef = useRef(null);
  const countdownRef = useRef(null);

  const randomIndexExcept = (except) => {
    if (GRID_SIZE <= 1) return 0;
    let idx = Math.floor(Math.random() * GRID_SIZE);
    while (idx === except) idx = Math.floor(Math.random() * GRID_SIZE);
    return idx;
  };

  const clearTimers = () => {
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    spawnTimerRef.current = null;
    countdownRef.current = null;
  };

  const finishAndShowResult = () => {
    clearTimers();
    setRunning(false);
    setActiveIndex(-1);

    setHighScore((prevHigh) => {
      const current = score;
      if (current > prevHigh) {
        saveHighScore(current);
        setHint(`終了！スコア：${current}（🎉ハイスコア更新！）`);
        return current;
      }
      setHint(`終了！スコア：${current}`);
      return prevHigh;
    });
  };

  const startGame = () => {
    if (running) return;
    setScore(0);
    setRemaining(GAME_SECONDS);
    setHint("クリックしてスコアを伸ばそう！");
    setRunning(true);
  };

  const stopGame = () => {
    finishAndShowResult();
  };

  const resetAll = () => {
    clearTimers();
    setRunning(false);
    setScore(0);
    setRemaining(GAME_SECONDS);
    setActiveIndex(-1);
    setHint("スタートを押して開始！");
    setHighScore(loadHighScore());
  };

  useEffect(() => {
    if (!running) return;

    setActiveIndex((prev) => randomIndexExcept(prev));

    spawnTimerRef.current = setInterval(() => {
      setActiveIndex((prev) => randomIndexExcept(prev));
    }, difficulty);

    countdownRef.current = setInterval(() => {
      setRemaining((t) => t - 1);
    }, 1000);

    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, difficulty]);

  useEffect(() => {
    if (!running) return;
    if (remaining > 0) return;
    finishAndShowResult();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, running]);

  const onClickCell = (i) => {
    if (!running) return;
    if (i !== activeIndex) return;
    setScore((s) => s + 1);
    setActiveIndex(-1);
  };

  return (
    <div className="page">
      <header className="container">
        <h1>クリックゲーム</h1>
        <p className="sub">
          制限時間は30秒間！できるだけ多くクリックしてハイスコアを目指そう！
        </p>
      </header>

      <main className="container">
        <section className="panel">
          <div className="stat">
            <div className="label">スコア</div>
            <div className="value">{score}</div>
          </div>
          <div className="stat">
            <div className="label">残り時間</div>
            <div className="value">{remaining}s</div>
          </div>
          <div className="stat">
            <div className="label">★ハイスコア★</div>
            <div className="value">{highScore}</div>
          </div>
        </section>

        <section className="controls">
          <label className="select">
            難易度：
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              disabled={running}
            >
              <option value={900}>かんたん</option>
              <option value={650}>ふつう</option>
              <option value={450}>むずかしい</option>
            </select>
          </label>

          <div className="buttons">
            <button onClick={startGame} disabled={running}>スタート</button>
            <button onClick={stopGame} disabled={!running}>ストップ</button>
            <button onClick={resetAll}>リセット</button>
          </div>
        </section>

        <section className="game">
          <div className="grid" role="grid" aria-label="3x3 grid">
            {cells.map((i) => (
              <div
                key={i}
                className="cell"
                role="gridcell"
                onClick={() => onClickCell(i)}
              >
                {i === activeIndex && <div className="target">●</div>}
              </div>
            ))}
          </div>
          <p className="hint">{hint}</p>
        </section>
      </main>

      <footer className="container foot">
        <small>React（useState / useEffect）で状態管理とタイマー処理を実装</small>
      </footer>
    </div>
  );
}
