import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { cn } from "@/lib/utils";
import { Shirt, Sparkles, Heart, Menu, X, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

const navItems = [
    { name: "Closet", icon: Shirt, page: "Closet" },
    { name: "Style Me", icon: Sparkles, page: "StyleMe" },
    { name: "Saved", icon: Heart, page: "SavedOutfits" },
    { name: "Settings", icon: Settings, page: "Settings" },
];

const THEMES = {
    slate:   { primary: "#0f172a", accent: "#6366f1",  bg: "#F6F8FC", nav: "rgba(246,248,252,0.88)", border: "#D7E2F0" },
    rose:    { primary: "#881337", accent: "#f43f5e",  bg: "#fff1f2", nav: "rgba(255,241,242,0.9)", border: "#fecdd3" },
    emerald: { primary: "#064e3b", accent: "#10b981",  bg: "#f0fdf4", nav: "rgba(240,253,244,0.9)", border: "#bbf7d0" },
    violet:  { primary: "#2e1065", accent: "#8b5cf6",  bg: "#faf5ff", nav: "rgba(250,245,255,0.9)", border: "#ddd6fe" },
    amber:   { primary: "#78350f", accent: "#f59e0b",  bg: "#fffbeb", nav: "rgba(255,251,235,0.9)", border: "#fde68a" },
    sky:     { primary: "#0c4a6e", accent: "#0ea5e9",  bg: "#f0f9ff", nav: "rgba(240,249,255,0.9)", border: "#bae6fd" },
};

const EXTRA_THEMES = {
    blush: { primary: "#6b2f4a", accent: "#ec4899", bg: "#fdf2f8", nav: "rgba(253,242,248,0.9)", border: "#fbcfe8" },
    sand:  { primary: "#44403c", accent: "#d97706", bg: "#fafaf9", nav: "rgba(250,250,249,0.9)", border: "#e7e5e4" },
    dusk:  { primary: "#1e1b4b", accent: "#818cf8", bg: "#f5f5f5", nav: "rgba(245,245,245,0.9)", border: "#e0e0e0" },
};

const FONTS = {
    inter: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    mono: "'Courier New', Courier, monospace",
    display: "'Trebuchet MS', sans-serif",
};

function getSettings() {
    return {
        theme: localStorage.getItem('si_theme') || 'slate',
        font: localStorage.getItem('si_font') || 'inter',
        card: localStorage.getItem('si_card') || 'rounded',
        nav: localStorage.getItem('si_nav') || 'icons_text',
    };
}

export default function Layout({ children, currentPageName }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [settings, setSettings] = useState(getSettings);

    useEffect(() => {
        const handler = () => setSettings(getSettings());
        window.addEventListener('si_settings_changed', handler);
        return () => window.removeEventListener('si_settings_changed', handler);
    }, []);

    const theme = THEMES[settings.theme] || EXTRA_THEMES[settings.theme] || THEMES.slate;
    const fontFamily = FONTS[settings.font] || FONTS.inter;
    const navStyle = settings.nav || 'icons_text';

    const brand = (
        <>
            <div
                className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: theme.primary }}>
                <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg" style={{ color: theme.primary }}>Style Sync</span>
        </>
    );

    return (
        <div style={{ backgroundColor: theme.bg, fontFamily }} className="min-h-screen flex flex-col text-slate-800">
            <style>{`
                :root {
                    --si-primary: ${theme.primary};
                    --si-accent: ${theme.accent};
                    --si-bg: ${theme.bg};
                }
                body { background: ${theme.bg}; }
                .si-btn-primary { background-color: ${theme.primary} !important; }
                .si-btn-primary:hover { opacity: 0.85 !important; }
                .si-accent-text { color: ${theme.accent} !important; }
                ${(!THEMES[settings.theme] && !EXTRA_THEMES[settings.theme]) || settings.theme === 'slate' ? `
                .bg-white { background-color: #EDF2F9 !important; }
                .bg-slate-50 { background-color: #F6F8FC !important; }
                .bg-slate-100 { background-color: #EDF2F9 !important; }
                .border-slate-100, .border-slate-200 { border-color: #D7E2F0 !important; }
                ` : ''}
            `}</style>

            {/* Desktop Nav */}
            <nav
                className="hidden md:block fixed top-0 left-0 right-0 z-50 backdrop-blur-lg border-b"
                style={{ backgroundColor: theme.nav, borderColor: theme.border }}
            >
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center justify-between h-16">
                        <Link to={createPageUrl("Closet")} className="flex items-center gap-2">
                            {brand}
                        </Link>

                        <div className="flex items-center gap-1">
                            {navItems.map((item) => (
                                <Link key={item.page} to={createPageUrl(item.page)}>
                                    <Button
                                        variant="ghost"
                                        className={cn("gap-2 transition-colors")}
                                        style={currentPageName === item.page
                                            ? { backgroundColor: `${theme.primary}15`, color: theme.primary }
                                            : { color: '#64748b' }
                                        }
                                    >
                                        {navStyle !== 'text_only' && <item.icon className="w-4 h-4" />}
                                        {navStyle !== 'icons_only' && item.name}
                                    </Button>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Nav */}
            <nav
                className="md:hidden fixed top-0 left-0 right-0 z-50 backdrop-blur-lg border-b"
                style={{ backgroundColor: theme.nav, borderColor: theme.border }}
            >
                <div className="flex items-center justify-between h-14 px-4">
                    <Link to={createPageUrl("Closet")} className="flex items-center gap-2">
                        {brand}
                    </Link>
                    <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </Button>
                </div>

                {mobileMenuOpen && (
                    <div className="absolute top-14 left-0 right-0 border-b p-2" style={{ backgroundColor: theme.nav, borderColor: theme.border }}>
                        {navItems.map((item) => (
                            <Link
                                key={item.page}
                                to={createPageUrl(item.page)}
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <Button
                                    variant="ghost"
                                    className="w-full justify-start gap-2"
                                    style={currentPageName === item.page
                                        ? { backgroundColor: `${theme.primary}15`, color: theme.primary }
                                        : { color: '#64748b' }
                                    }
                                >
                                    <item.icon className="w-4 h-4" />
                                    {item.name}
                                </Button>
                            </Link>
                        ))}
                    </div>
                )}
            </nav>

            <main className="pt-14 md:pt-16 flex-1 w-full">
                {children}
            </main>

            <footer className="max-w-7xl w-full mx-auto px-4 pb-8 pt-2 text-center">
                <p className="text-xs text-slate-400">
                    © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
                </p>
            </footer>

            <Toaster />
        </div>
    );
}
