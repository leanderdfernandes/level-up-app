// Web twin of QuestionView.js (react-native-webview doesn't run on web): same page in an iframe, so the flow can be click-tested in a browser.
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import html from './engine/kitHtml';
import { H } from './haptics';

export default forwardRef(function QuestionView({ item, mistakes, dark, onReady }, ref) {
  const fr = useRef(null), booted = useRef(false), pending = useRef(null), cur = useRef(item);
  cur.current = item;
  const call = (fn, ...args) => fr.current?.contentWindow.postMessage(JSON.stringify({ fn, args }), '*');
  const skip = useRef(true);
  const render = () => { skip.current = true; onReady(false); call('render', cur.current, mistakes, dark); };
  useEffect(() => {
    const on = e => {
      if (e.source !== fr.current?.contentWindow) return;
      const m = JSON.parse(e.data);
      if (m.t === 'boot') { booted.current = true; render(); }
      if (m.t === 'ready') { if (skip.current) skip.current = false; else H.select(); onReady(m.v); } // a tap on an option, tile or chip
      if (m.t === 'resp' && pending.current) { pending.current(m.r); pending.current = null; }
    };
    window.addEventListener('message', on); return () => window.removeEventListener('message', on);
  }, []);
  useEffect(() => { if (booted.current) render(); }, [item.id]);
  useImperativeHandle(ref, () => ({
    response: () => new Promise(res => { pending.current = res; call('resp'); }),
    reveal: (res, key, solution) => call('reveal', res, key, solution),
  }));
  return <iframe ref={fr} srcDoc={html} style={{ flex: 1, border: 0, width: '100%', height: '100%', background: 'transparent' }} />;
});
