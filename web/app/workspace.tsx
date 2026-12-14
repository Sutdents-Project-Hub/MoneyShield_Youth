"use client";

import { BookOpen, Calculator, Globe2, RotateCcw, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { tr, type Localized } from "@/lib/scenarios";
import { freshWorkspace, restoreWorkspace, storageKey } from "@/lib/storage";
import { focusContent, useContentTransition } from "./navigation";
import { freshBudget } from "./budget-practice";
import { Practice } from "./practice";
import { QuoteTool } from "./quote-tool";

export default function Workspace() {
  const [state, update] = useState(freshWorkspace);
  const [budget, setBudget] = useState(freshBudget);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const reset = useRef<HTMLDialogElement>(null);
  const mainTitle = useRef<HTMLElement>(null);
  const content = useContentTransition(state.view);
  const l = (text: Localized) => tr(state.lang, text);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        update(restoreWorkspace(window.localStorage.getItem(storageKey)));
      } catch {
        setStorageError(true);
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.title = state.lang === "en" ? "MoneyShield Youth · Cash Flow for Young Freelancers" : "MoneyShield Youth · 青年接案現金流";
    if (!ready) return;
    // Persist before the next paint so a quick reload keeps the selected language.
    let failed = false;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      failed = true;
    }
    const frame = requestAnimationFrame(() => setStorageError(failed));
    return () => cancelAnimationFrame(frame);
  }, [ready, state]);

  function focusMain() {
    requestAnimationFrame(() => {
      const title = mainTitle.current?.querySelector("h1");
      if (title) title.tabIndex = -1;
      focusContent(title ?? null);
    });
  }

  function selectView(view: typeof state.view) {
    if (state.view === view) return;
    update((current) => ({ ...current, view }));
    focusMain();
  }

  return (
    <>
      <a className="skip" href="#main-content">{l(["跳至主要內容", "Skip to main content"])}</a>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="wordmark" onClick={() => selectView("practice")} aria-label={l(["MoneyShield Youth 青年接案現金流", "MoneyShield Youth Cash Flow for Young Freelancers"])}>
            <span className="brand-icon"><ShieldCheck size={23} strokeWidth={2.1} /></span>
            <span>MoneyShield <strong>Youth</strong></span>
          </button>
          <nav className="main-nav" aria-label={l(["工作區", "Workspace"])}>
            <button aria-pressed={state.view === "practice"} onClick={() => selectView("practice")}><BookOpen size={17} />{l(["接案練習", "Practice"])}</button>
            <button aria-pressed={state.view === "quote"} onClick={() => selectView("quote")}><Calculator size={17} />{l(["報價工具", "Quote Builder"])}</button>
          </nav>
          <button className="language" lang={state.lang === "en" ? "zh-TW" : "en"} onClick={() => update((current) => ({ ...current, lang: current.lang === "en" ? "zh-TW" : "en" }))}><Globe2 size={17} />{l(["English", "繁體中文"])}</button>
        </div>
      </header>

      <main className="layout" id="main-content" tabIndex={-1} ref={mainTitle}>
        {storageError && <p className="storage-alert" role="status">{l(["瀏覽器無法儲存這次變更。你仍可操作，關閉或重新載入後可能遺失進度。", "Your browser could not save changes. You can keep working, but progress may be lost when you close or reload this tab."])}</p>}
        <div ref={content} className="content-transition">
          {state.view === "practice" ? <Practice state={state} update={update} storageError={storageError} budget={budget} setBudget={setBudget} /> : <QuoteTool state={state} update={update} />}
        </div>
      </main>

      <footer className="footer layout">
        <span>MoneyShield Youth <span className="footer-dot">·</span> NFTE EverBank Smart Hustle Challenge</span>
        <button className="subtle" onClick={() => reset.current?.showModal()}><RotateCcw size={15} />{l(["重設工作區", "Reset workspace"])}</button>
      </footer>

      <dialog className="reset-dialog" ref={reset} aria-labelledby="reset-title">
        <h2 id="reset-title">{l(["重設工作區？", "Reset your workspace?"])}</h2>
        <p>{l(["此瀏覽器的情境進度、比較歷程、報價和設定都會清除。", "Practice progress, saved paths, quote details, and settings will be cleared in this browser."])}</p>
        <div className="dialog-actions">
          <button autoFocus className="secondary" onClick={() => reset.current?.close()}>{l(["取消", "Cancel"])}</button>
          <button className="primary" onClick={() => {
            update(freshWorkspace());
            setBudget(freshBudget());
            reset.current?.close();
            focusMain();
          }}>{l(["確認重設", "Confirm reset"])}</button>
        </div>
      </dialog>
    </>
  );
}
