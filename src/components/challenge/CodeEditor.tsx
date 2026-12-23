import { useMemo, useRef, type ReactNode } from 'react';
import CodeMirror, { EditorView, type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';
import { atmosphereOf } from '../../data/atmospheres';
import { mix } from '../../art/iso';

interface CodeEditorProps {
  zoneId: string;
  value: string;
  /** Sin onChange es solo de lectura. */
  onChange?: (value: string) => void;
  readOnly?: boolean;
  label?: string;
  /** Nombre que se lee en la pestaña del editor. */
  file: string;
  /** Ctrl+Enter o Cmd+Enter. */
  onSubmit?: () => void;
  /** Controles a la derecha de la pestaña. */
  children?: ReactNode;
}

/** Lo que cuesta encontrar en el teclado de un móvil. */
const SYMBOLS = ['{', '}', '(', ')', '[', ']', '=', '>', '<', '+', '-', '*', '/', '%', '?', ':', ';', '.', ',', '!', '&', '|', "'"];

const extensionsFor = (label: string) => [
  javascript(),
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({ 'aria-label': label }),
];

/** El editor se tiñe con la hora del día de la zona. */
function themeFor(zoneId: string) {
  const { deep, accent } = atmosphereOf(zoneId);
  const background = mix(deep, '#000000', 0.28);
  return createTheme({
    theme: 'dark',
    settings: {
      background,
      foreground: '#f6f2ff',
      caret: accent,
      selection: mix(deep, accent, 0.34),
      selectionMatch: mix(deep, accent, 0.24),
      lineHighlight: '#ffffff0a',
      gutterBackground: background,
      gutterForeground: mix(deep, accent, 0.5),
      gutterActiveForeground: accent,
      gutterBorder: 'transparent',
      fontFamily: "'Martian Mono Variable', monospace",
    },
    styles: [
      { tag: [t.keyword, t.controlKeyword, t.definitionKeyword], color: accent, fontWeight: '700' },
      { tag: t.comment, color: mix(deep, '#ffffff', 0.6) },
      { tag: [t.string, t.special(t.string)], color: '#ffe08a' },
      { tag: [t.number, t.bool, t.null], color: '#ff9db8' },
      { tag: t.function(t.variableName), color: '#8ff0ff' },
      { tag: [t.operator, t.punctuation, t.bracket], color: mix(accent, '#ffffff', 0.45) },
    ],
  });
}

export function CodeEditor({ zoneId, value, onChange, readOnly = !onChange, label = 'Tu código', file, onSubmit, children }: CodeEditorProps) {
  const editor = useRef<ReactCodeMirrorRef>(null);
  const theme = useMemo(() => themeFor(zoneId), [zoneId]);
  const extensions = useMemo(() => extensionsFor(label), [label]);

  function type(symbol: string) {
    const view = editor.current?.view;
    if (!view) return;
    view.dispatch(view.state.replaceSelection(symbol));
    view.focus();
  }

  return (
    <div
      className="editor"
      onKeyDownCapture={(event) => {
        if (!onSubmit || event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
        event.preventDefault();
        event.stopPropagation();
        onSubmit();
      }}
    >
      <div className="editor-bar">
        <span className="editor-file">{file}</span>
        {children}
      </div>
      <CodeMirror
        ref={editor}
        className="code-editor"
        value={value}
        onChange={onChange}
        editable={!readOnly}
        theme={theme}
        extensions={extensions}
        basicSetup={{ lineNumbers: true, foldGutter: false, closeBrackets: false }}
        height="100%"
      />
      {onChange && !readOnly && (
        <div className="symbols" role="group" aria-label="Insertar símbolo">
          {SYMBOLS.map((symbol) => (
            // Sin pointerdown, el editor no pierde el foco ni se cierra el teclado.
            <button key={symbol} type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => type(symbol)}>
              {symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
