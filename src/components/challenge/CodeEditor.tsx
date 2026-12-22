import { useMemo } from 'react';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';
import { atmosphereOf } from '../../data/atmospheres';
import { mix } from '../../art/iso';

interface CodeEditorProps {
  zoneId: string;
  value: string;
  onChange: (value: string) => void;
  readOnly: boolean;
}

const extensions = [
  javascript(),
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({ 'aria-label': 'Tu código' }),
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

export function CodeEditor({ zoneId, value, onChange, readOnly }: CodeEditorProps) {
  const theme = useMemo(() => themeFor(zoneId), [zoneId]);
  return (
    <CodeMirror
      className="code-editor"
      value={value}
      onChange={onChange}
      editable={!readOnly}
      theme={theme}
      extensions={extensions}
      basicSetup={{ lineNumbers: true, foldGutter: false, closeBrackets: false }}
      height="100%"
    />
  );
}
