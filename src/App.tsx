import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALGORITHMS } from './data/algorithmCode';
import {
  getOperationCodeSpec,
  getTraversalOptionsForAlgorithm,
} from './data/operationCode';
import { generateSnapshots } from './engine/snapshotGenerator';
import { generateOperationSnapshots } from './engine/operationSnapshots';
import { DEFAULT_ASTAR_WALLS } from './engine/aiSnapshots';
import { runLiveUserCode } from './engine/liveCodeRunner';
import {
  AlgorithmId,
  LanguageId,
  LiveCodeLanguage,
  OperationMode,
  StepSnapshot,
  TraversalKind,
} from './types/dsa';
import { TopControlBar } from './components/TopControlBar';
import { VisualStage } from './components/VisualStage';
import { OperationsToolbar } from './components/OperationsToolbar';
import { CodeStudioPanel } from './components/CodeStudioPanel';
import { MentorPanel } from './components/MentorPanel';

const DEFAULT_ARRAY = [45, 12, 89, 33, 7, 56, 24];

function createRandomArray(length = 7): number[] {
  const unique = new Set<number>();
  while (unique.size < length) {
    unique.add(Math.floor(Math.random() * 92) + 5);
  }
  return Array.from(unique);
}

export default function App() {
  const [algorithmId, setAlgorithmId] = useState<AlgorithmId>('quick-sort');
  const [languageId, setLanguageId] = useState<LanguageId>('python');
  const [arrayValues, setArrayValues] = useState<number[]>(DEFAULT_ARRAY);
  const [binaryTarget, setBinaryTarget] = useState<number>(45);
  const [astarWalls, setAstarWalls] = useState<string[]>(DEFAULT_ASTAR_WALLS);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.0);

  // Operations (Algorithm / Insert / Delete / Traverse)
  const [operationMode, setOperationMode] = useState<OperationMode>('algorithm');
  const [insertValue, setInsertValue] = useState<number>(42);
  const [insertIndex, setInsertIndex] = useState<number>(2);
  const [deleteTarget, setDeleteTarget] = useState<number>(2);
  const [traversalKind, setTraversalKind] = useState<TraversalKind>('linear');

  // Live Code Studio state
  const [codeMode, setCodeMode] = useState<'guided' | 'live'>('guided');
  const [liveLanguage, setLiveLanguage] = useState<LiveCodeLanguage>('python');
  const [liveCode, setLiveCode] = useState<string>(
    ALGORITHMS['quick-sort'].liveStarter.python
  );
  const [liveSnapshots, setLiveSnapshots] = useState<StepSnapshot[] | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  const algorithm = ALGORITHMS[algorithmId];

  // Ensure traversalKind always matches a valid option for the active algorithm
  const validTraversalOptions = useMemo(
    () => getTraversalOptionsForAlgorithm(algorithmId),
    [algorithmId]
  );
  const safeTraversalKind = validTraversalOptions.some((o) => o.id === traversalKind)
    ? traversalKind
    : validTraversalOptions[0].id;

  // Deterministic Guided or Operation Snapshots
  const guidedSnapshots = useMemo(() => {
    if (operationMode !== 'algorithm') {
      return generateOperationSnapshots({
        algorithmId,
        mode: operationMode,
        arrayValues,
        insertValue,
        insertIndex,
        deleteTarget:
          algorithmId === 'avl-tree'
            ? arrayValues.includes(deleteTarget)
              ? deleteTarget
              : arrayValues[0]
            : deleteTarget,
        traversalKind: safeTraversalKind,
        astarWalls,
      });
    }

    return generateSnapshots(algorithmId, arrayValues, {
      binarySearchTarget: binaryTarget,
      astarWalls,
    });
  }, [
    algorithmId,
    operationMode,
    arrayValues,
    insertValue,
    insertIndex,
    deleteTarget,
    safeTraversalKind,
    binaryTarget,
    astarWalls,
  ]);

  const isLiveCustomMode =
    codeMode === 'live' && liveSnapshots !== null && liveSnapshots.length > 0;
  const snapshots = isLiveCustomMode ? liveSnapshots : guidedSnapshots;

  const safeStepIndex = Math.min(currentStepIndex, Math.max(0, snapshots.length - 1));
  const currentSnapshot = snapshots[safeStepIndex];
  const activeCodeLine = currentSnapshot.activeCodeLine[languageId] ?? 1;

  const operationCodeSpec = useMemo(
    () => getOperationCodeSpec(algorithmId, operationMode),
    [algorithmId, operationMode]
  );

  // Automatic playback timer scaled by speed slider
  useEffect(() => {
    if (!isPlaying) return;

    if (safeStepIndex >= snapshots.length - 1) {
      setIsPlaying(false);
      return;
    }

    const delayMs = Math.round(1150 / speed);
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= snapshots.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIndex, snapshots.length, speed]);

  const handleAlgorithmChange = useCallback(
    (nextAlgo: AlgorithmId) => {
      setIsPlaying(false);
      setAlgorithmId(nextAlgo);
      setOperationMode('algorithm');
      setCurrentStepIndex(0);
      setLiveSnapshots(null);
      setLiveError(null);
      setLiveCode(ALGORITHMS[nextAlgo].liveStarter[liveLanguage]);

      const nextTraversals = getTraversalOptionsForAlgorithm(nextAlgo);
      setTraversalKind(nextTraversals[0].id);

      if (nextAlgo === 'avl-tree') {
        setDeleteTarget(arrayValues[0] ?? 45);
      } else {
        setDeleteTarget(2);
      }

      if (nextAlgo === 'binary-search') {
        const sorted = [...arrayValues].sort((a, b) => a - b);
        setBinaryTarget(sorted[Math.floor(sorted.length * 0.6)] ?? sorted[0]);
      }
    },
    [arrayValues, liveLanguage]
  );

  const handleOperationModeChange = useCallback(
    (nextMode: OperationMode) => {
      setIsPlaying(false);
      setOperationMode(nextMode);
      setCurrentStepIndex(0);
      if (nextMode !== 'algorithm') {
        setLiveSnapshots(null);
      }
      if (nextMode === 'delete' && algorithmId === 'avl-tree') {
        setDeleteTarget(arrayValues[0] ?? 45);
      }
    },
    [algorithmId, arrayValues]
  );

  const handleTriggerOperation = useCallback(() => {
    setLiveSnapshots(null);
    setCurrentStepIndex(0);
    setIsPlaying(true);
  }, []);

  const handleCommitMutation = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    if (operationMode === 'insert' && arrayValues.length < 10) {
      if (algorithmId === 'avl-tree' || algorithmId === 'heap-sort') {
        setArrayValues((prev) => [...prev, insertValue]);
      } else {
        const base =
          algorithmId === 'binary-search'
            ? [...arrayValues].sort((a, b) => a - b)
            : [...arrayValues];
        const idx = Math.max(0, Math.min(base.length, insertIndex));
        base.splice(idx, 0, insertValue);
        setArrayValues(base);
      }
    } else if (operationMode === 'delete' && arrayValues.length > 3) {
      if (algorithmId === 'avl-tree') {
        setArrayValues((prev) => prev.filter((v) => v !== deleteTarget));
      } else if (algorithmId === 'heap-sort') {
        const maxVal = Math.max(...arrayValues);
        const removeIdx = arrayValues.indexOf(maxVal);
        setArrayValues((prev) => prev.filter((_, i) => i !== removeIdx));
      } else {
        const base =
          algorithmId === 'binary-search'
            ? [...arrayValues].sort((a, b) => a - b)
            : [...arrayValues];
        const idx = Math.max(0, Math.min(base.length - 1, deleteTarget));
        base.splice(idx, 1);
        setArrayValues(base);
        setDeleteTarget(Math.max(0, idx - 1));
      }
    }
  }, [algorithmId, arrayValues, deleteTarget, insertIndex, insertValue, operationMode]);

  const handleLanguageChange = useCallback(
    (nextLang: LanguageId) => {
      setLanguageId(nextLang);
      if (nextLang === 'python' || nextLang === 'javascript') {
        setLiveLanguage(nextLang);
        if (codeMode === 'guided') {
          setLiveCode(ALGORITHMS[algorithmId].liveStarter[nextLang]);
        }
      }
    },
    [algorithmId, codeMode]
  );

  const handleLiveLanguageChange = useCallback(
    (nextLiveLang: LiveCodeLanguage) => {
      setLiveLanguage(nextLiveLang);
      setLiveCode(ALGORITHMS[algorithmId].liveStarter[nextLiveLang]);
      setLiveError(null);
      setLiveSnapshots(null);
      setCurrentStepIndex(0);
      setIsPlaying(false);
    },
    [algorithmId]
  );

  const handleCodeModeChange = useCallback((nextMode: 'guided' | 'live') => {
    setIsPlaying(false);
    setCodeMode(nextMode);
    setLiveError(null);
    if (nextMode === 'guided') {
      setLiveSnapshots(null);
      setCurrentStepIndex(0);
    }
  }, []);

  const handleResetLiveTemplate = useCallback(() => {
    setLiveCode(ALGORITHMS[algorithmId].liveStarter[liveLanguage]);
    setLiveError(null);
    setLiveSnapshots(null);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [algorithmId, liveLanguage]);

  const handleRunLiveCode = useCallback(() => {
    setIsPlaying(false);
    const inputForRun =
      algorithmId === 'binary-search'
        ? [...arrayValues].sort((a, b) => a - b)
        : arrayValues;

    const result = runLiveUserCode({
      code: liveCode,
      language: liveLanguage,
      initialArray: inputForRun,
      astarWalls,
    });

    if (!result.ok) {
      setLiveError(result.error ?? 'Failed to execute code.');
      return;
    }

    setLiveError(null);
    setOperationMode('algorithm');
    setLiveSnapshots(result.snapshots);
    setCurrentStepIndex(0);
    setIsPlaying(true);
  }, [algorithmId, arrayValues, astarWalls, liveCode, liveLanguage]);

  const handleApplyArray = useCallback(
    (nextValues: number[]) => {
      setIsPlaying(false);
      setArrayValues(nextValues);
      setCurrentStepIndex(0);
      const sorted = [...nextValues].sort((a, b) => a - b);
      setBinaryTarget(sorted[Math.floor(sorted.length * 0.6)] ?? sorted[0]);

      if (codeMode === 'live' && liveSnapshots) {
        const result = runLiveUserCode({
          code: liveCode,
          language: liveLanguage,
          initialArray: algorithmId === 'binary-search' ? sorted : nextValues,
          astarWalls,
        });
        if (result.ok) {
          setLiveSnapshots(result.snapshots);
          setLiveError(null);
        }
      }
    },
    [algorithmId, astarWalls, codeMode, liveCode, liveLanguage, liveSnapshots]
  );

  const handleRandomize = useCallback(() => {
    const nextValues = createRandomArray(arrayValues.length || 7);
    handleApplyArray(nextValues);
  }, [arrayValues.length, handleApplyArray]);

  const handleBinaryTargetChange = useCallback((val: number) => {
    setIsPlaying(false);
    setBinaryTarget(val);
    setCurrentStepIndex(0);
  }, []);

  const handleToggleWall = useCallback((row: number, col: number) => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setLiveSnapshots(null);
    const key = `${row},${col}`;
    setAstarWalls((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }, []);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && safeStepIndex >= snapshots.length - 1) {
        setCurrentStepIndex(0);
      }
      return !prev;
    });
  }, [safeStepIndex, snapshots.length]);

  const handleStepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(snapshots.length - 1, prev + 1));
  }, [snapshots.length]);

  const handleStepBackward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }, []);

  const handleSeek = useCallback((nextIndex: number) => {
    setIsPlaying(false);
    setCurrentStepIndex(nextIndex);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handlePlayPause();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepBackward();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlayPause, handleStepForward, handleStepBackward, handleReset]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1120] text-slate-100 lg:h-screen lg:overflow-hidden">
      {/* Panel 1: Top Control Bar */}
      <TopControlBar
        algorithmId={algorithmId}
        languageId={languageId}
        arrayValues={arrayValues}
        supportsCustomArray={Boolean(algorithm.supportsCustomArray)}
        onAlgorithmChange={handleAlgorithmChange}
        onLanguageChange={handleLanguageChange}
        onApplyArray={handleApplyArray}
        onRandomize={handleRandomize}
      />

      {/* Main 2-Column Synchronized Workspace (60% Stage / 40% Code Studio & Mentor) */}
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Panel 2: Center Stage — Dynamic Visual Canvas (60%) */}
        <VisualStage
          algorithm={algorithm}
          snapshot={currentSnapshot}
          totalSteps={snapshots.length}
          currentStepIndex={safeStepIndex}
          isPlaying={isPlaying}
          speed={speed}
          isLiveCustomMode={isLiveCustomMode}
          operationMode={operationMode}
          operationToolbar={
            <OperationsToolbar
              algorithm={algorithm}
              operationMode={operationMode}
              arrayValues={arrayValues}
              insertValue={insertValue}
              insertIndex={insertIndex}
              deleteTarget={deleteTarget}
              traversalKind={safeTraversalKind}
              onModeChange={handleOperationModeChange}
              onInsertValueChange={(val) => {
                setIsPlaying(false);
                setInsertValue(val);
                setCurrentStepIndex(0);
              }}
              onInsertIndexChange={(idx) => {
                setIsPlaying(false);
                setInsertIndex(idx);
                setCurrentStepIndex(0);
              }}
              onDeleteTargetChange={(target) => {
                setIsPlaying(false);
                setDeleteTarget(target);
                setCurrentStepIndex(0);
              }}
              onTraversalKindChange={(kind) => {
                setIsPlaying(false);
                setTraversalKind(kind);
                setCurrentStepIndex(0);
              }}
              onTriggerOperation={handleTriggerOperation}
              onCommitMutation={handleCommitMutation}
            />
          }
          onPlayPause={handlePlayPause}
          onStepForward={handleStepForward}
          onStepBackward={handleStepBackward}
          onReset={handleReset}
          onSeek={handleSeek}
          onSpeedChange={setSpeed}
          binaryTarget={binaryTarget}
          onBinaryTargetChange={handleBinaryTargetChange}
          onToggleWall={handleToggleWall}
        />

        {/* Panel 3: Right Panel — Live Code Studio & Mentor Guide (40%) */}
        <aside
          aria-label="Synchronized Code Studio and Mentor Guide"
          className="flex min-h-0 flex-col border-t border-slate-800/90 lg:w-[40%] lg:border-t-0"
        >
          <CodeStudioPanel
            algorithm={algorithm}
            operationCodeSpec={operationCodeSpec}
            languageId={languageId}
            activeLine={activeCodeLine}
            customActiveLine={currentSnapshot.customActiveLine}
            codeMode={codeMode}
            liveLanguage={liveLanguage}
            liveCode={liveCode}
            liveError={liveError}
            onCodeModeChange={handleCodeModeChange}
            onLiveLanguageChange={handleLiveLanguageChange}
            onLiveCodeChange={setLiveCode}
            onRunLiveCode={handleRunLiveCode}
            onResetLiveTemplate={handleResetLiveTemplate}
          />
          <MentorPanel snapshot={currentSnapshot} totalSteps={snapshots.length} />
        </aside>
      </main>
    </div>
  );
}
