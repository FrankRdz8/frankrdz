"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Lang = "es" | "en";

const STORAGE_KEY = "lang";
const listeners = new Set<() => void>();
let current: Lang | null = null;

/** Elección guardada del visitante; si no hay, el primer idioma del navegador que tengamos (inglés si no hay ninguno). */
function detectLanguage(): Lang {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "es" || saved === "en") return saved;
    } catch {
        // Almacenamiento bloqueado: se usa el idioma del navegador.
    }
    const preferred = navigator.languages
        .map((l) => l.slice(0, 2).toLowerCase())
        .find((l) => l === "es" || l === "en");
    return preferred === "es" ? "es" : "en";
}

const getSnapshot = (): Lang => (current ??= detectLanguage());
const getServerSnapshot = (): Lang => "es";

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function setLanguage(lang: Lang) {
    current = lang;
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {
        // Sin almacenamiento, la elección dura hasta recargar.
    }
    listeners.forEach((l) => l());
}

export function useLanguage() {
    const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    return [lang, setLanguage] as const;
}
