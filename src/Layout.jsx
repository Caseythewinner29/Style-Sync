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

// Calm, neutral themes only: warm off-white backgrounds, charcoal text,
// and one muted earthy accent each. No gradients or glows.
const THEMES = {
    sage:  { primary: "#292524", accent: "#4a6fa5", bg: "#FAF9F6", nav: "rgba(250,249,246,0.92)", border: "#e7e5e4" },
    slate: { primary: "#1e293b", accent: "#5b6b73", bg: "#f8f8f7", nav: "rgba(248,248,247,0.92)", border: "#e2e8f0" },
    sand:  { primary: "#44403c", accent: "#8a7d6b", bg: "#faf8f4", nav: "rgba(250,248,244,0.92)", border: "#e7e2d9" },
    clay:  { primary: "#3f2d26", accent: "#a15c4d", bg: "#faf7f5", nav: "rgba(250,247,245,0.92)", border: "#eadfd9" },
    stone: { primary: "#292524", accent: "#78716c", bg: "#fafaf9", nav: "rgba(250,250,249,0.92)", border: "#e7e5e4" },
};

const FONTS = {
    inter: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    mono: "'Courier New', Courier, monospace",
    display: "'Trebuchet MS', sans-serif",
};

function getSettings() {
    return {
        theme: localStorage.getItem('si_theme') || 'sage',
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

    // Older saved theme names that no longer exist fall back to sage.
    const theme = THEMES[settings.theme] || THEMES.sage;
    const fontFamily = FONTS[settings.font] || FONTS.inter;
    const navStyle = settings.nav || 'icons_text';

    const brand = (
        <>
            <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
                style={{ backgroundColor: `${theme.accent}26` }}
                aria-hidden="true"
            >
                👗
            </div>
            <span className="font-bold text-lg" style={{ color: theme.primary }}>Style Sync</span>
        </>
    );

    return (
        <div style={{ backgroundColor: theme.bg, fontFamily }} className="min-h-screen flex flex-col text-stone-800">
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
                                            ? { backgroundColor: `${theme.accent}1f`, color: theme.primary }
                                            : { color: '#78716c' }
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
                                        ? { backgroundColor: `${theme.accent}1f`, color: theme.primary }
                                        : { color: '#78716c' }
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
                <p className="text-xs text-stone-400">
                    © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
                </p>
            </footer>

            <Toaster />
        </div>
    );
}
