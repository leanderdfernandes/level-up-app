// Renders one engine item with the real question kit (engine/public/kit) inside a WebView, so every format works.
// The key never enters the WebView before answering: scoring happens in RN (see app/quiz.js).
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { WebView } from 'react-native-webview';
import html from './engine/kitHtml';
import { H } from './haptics';

export default forwardRef(function QuestionView({ item, mistakes, dark, onReady }, ref) {
  const wv = useRef(null), booted = useRef(false), pending = useRef(null);
  const call = (fn, ...args) => wv.current?.injectJavaScript(`LU.${fn}.apply(null, ${JSON.stringify(args)}); true;`);
  const skip = useRef(true);
  const render = () => { skip.current = true; onReady(false); call('render', item, mistakes, dark); };
  useEffect(() => { if (booted.current) render(); }, [item.id]);
  useImperativeHandle(ref, () => ({
    response: () => new Promise(res => { pending.current = res; call('resp'); }),
    reveal: (res, key, solution) => call('reveal', res, key, solution),
  }));
  const onMessage = e => {
    const m = JSON.parse(e.nativeEvent.data);
    if (m.t === 'boot') { booted.current = true; render(); }
    if (m.t === 'ready') { if (skip.current) skip.current = false; else H.select(); onReady(m.v); } // a tap on an option, tile or chip
    if (m.t === 'resp' && pending.current) { pending.current(m.r); pending.current = null; }
  };
  return <WebView ref={wv} originWhitelist={['*']} source={{ html }} onMessage={onMessage} style={{ flex: 1, backgroundColor: 'transparent' }} />;
});
