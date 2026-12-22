import type { CaseResult, TestCase } from '../../types/challenge';
import { formatCall, formatValue } from '../../utils/format';
import { Icon } from '../Icon';

interface TestCasesPanelProps {
  functionName: string;
  testCases: TestCase[];
  /** Resultados del último intento, en el mismo orden que testCases. */
  caseResults: CaseResult[] | null;
  /** Índices de casos ocultos revelados por el hechizo Mano del Recolector. */
  revealedHiddenIndices: number[];
  /** Señala en el enemigo el trozo que corresponde a un caso. */
  onHighlight: (index: number | null) => void;
}

export function TestCasesPanel({ functionName, testCases, caseResults, revealedHiddenIndices, onHighlight }: TestCasesPanelProps) {
  return (
    <ol className="cases" aria-label="Casos de prueba">
      {testCases.map((testCase, i) => {
        const result = caseResults?.[i];
        const secret = testCase.hidden && !revealedHiddenIndices.includes(i);
        const state = result ? (result.passed ? 'case-pass' : 'case-fail') : '';

        return (
          <li
            key={i}
            className={`case ${state}`}
            onPointerEnter={() => onHighlight(i)}
            onPointerLeave={() => onHighlight(null)}
          >
            <span className="case-mark">
              {result ? <Icon name={result.passed ? 'check' : 'close'} /> : i + 1}
              {result && <span className="sr-only">{result.passed ? 'Superado: ' : 'Fallado: '}</span>}
            </span>
            <div className="case-text">
              {secret ? (
                <span className="case-title">Caso oculto</span>
              ) : (
                <>
                  <span className="case-title">{testCase.description ?? `caso ${i + 1}`}</span>
                  <code>
                    {formatCall(functionName, testCase.args)} → {formatValue(testCase.expected)}
                  </code>
                  {result && !result.passed && (
                    <code className="case-actual">
                      {result.errored ? 'lanzó un error' : `devolvió ${formatValue(result.actual)}`}
                    </code>
                  )}
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
