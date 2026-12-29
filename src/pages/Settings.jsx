import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Palette, Type, LayoutGrid, Sliders, Check, Maximize2, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localClient } from "@/api/localClient";
import { cn } from "@/lib/utils";

const THEMES = [
    { id: "slate",   name: "Midnight",  primary: "#0f172a", accent: "#6366f1", bg: "#f8fafc",  preview: ["#0f172a", "#6366f1", "#f8fafc"] },
    { id: "rose",    name: "Rose",      primary: "#881337", accent: "#f43f5e", bg: "#fff1f2",  preview: ["#881337", "#f43f5e", "#fff1f2"] },
    { id: "emerald", name: "Forest",    primary: "#064e3b", accent: "#10b981", bg: "#f0fdf4",  preview: ["#064e3b", "#10b981", "#f0fdf4"] },
    { id: "violet",  name: "Violet",    primary: "#2e1065", accent: "#8b5cf6", bg: "#faf5ff",  preview: ["#2e1065", "#8b5cf6", "#faf5ff"] },
    { id: "amber",   name: "Caramel",   primary: "#78350f", accent: "#f59e0b", bg: "#fffbeb",  preview: ["#78350f", "#f59e0b", "#fffbeb"] },
    { id: "sky",     name: "Ocean",     primary: "#0c4a6e", accent: "#0ea5e9", bg: "#f0f9ff",  preview: ["#0c4a6e", "#0ea5e9", "#f0f9ff"] },
    { id: "blush",   name: "Blush",     primary: "#6b2f4a", accent: "#ec4899", bg: "#fdf2f8",  preview: ["#6b2f4a", "#ec4899", "#fdf2f8"] },
    { id: "sand",    name: "Sand",      primary: "#44403c", accent: "#d97706", bg: "#fafaf9",  preview: ["#44403c", "#d97706", "#fafaf9"] },
    { id: "dusk",    name: "Dusk",      primary: "#1e1b4b", accent: "#818cf8", bg: "#f5f5f5",  preview: ["#1e1b4b", "#818cf8", "#f5f5f5"] },
];

const FONTS = [
    { id: "inter",   name: "Modern",    preview: "Aa",  style: { fontFamily: "'Inter', sans-serif" } },
    { id: "serif",   name: "Classic",   preview: "Aa",  style: { fontFamily: "Georgia, serif" } },
    { id: "mono",    name: "Minimal",   preview: "Aa",  style: { fontFamily: "'Courier New', monospace" } },
    { id: "display", name: "Display",   preview: "Aa",  style: { fontFamily: "'Trebuchet MS', sans-serif", fontWeight: 700 } },
];

const CARD_STYLES = [
    { id: "rounded", name: "Rounded",  radius: "16px" },
    { id: "sharp",   name: "Sharp",    radius: "4px" },
    { id: "pill",    name: "Soft",     radius: "24px" },
];

const DENSITY_OPTIONS = [
    { id: "compact",  name: "Compact",  desc: "More items, tighter spacing" },
    { id: "normal",   name: "Normal",   desc: "Balanced layout" },
    { id: "airy",     name: "Airy",     desc: "Spacious, editorial feel" },
];

const NAV_STYLES = [
    { id: "icons_text", name: "Icons + Text" },
    { id: "icons_only", name: "Icons Only" },
    { id: "text_only",  name: "Text Only" },
];

export default function Settings() {
    const [selectedTheme,   setSelectedTheme]   = useState(() => localStorage.getItem('si_theme')   || 'slate');
    const [selectedFont,    setSelectedFont]    = useState(() => localStorage.getItem('si_font')    || 'inter');
    const [selectedCard,    setSelectedCard]    = useState(() => localStorage.getItem('si_card')    || 'rounded');
    const [selectedDensity, setSelectedDensity] = useState(() => localStorage.getItem('si_density') || 'normal');
    const [selectedNav,     setSelectedNav]     = useState(() => localStorage.getItem('si_nav')     || 'icons_text');
    const [saved, setSaved] = useState(false);
    const [profileName, setProfileName] = useState("");

    React.useEffect(() => {
        localClient.auth.me().then((profile) => setProfileName(profile.full_name || "")).catch(() => {});
    }, []);

    const handleSave = async () => {
        if (profileName.trim()) {
            await localClient.auth.updateMe({ full_name: profileName.trim() }).catch(() => {});
        }
        localStorage.setItem('si_theme',   selectedTheme);
        localStorage.setItem('si_font',    selectedFont);
        localStorage.setItem('si_card',    selectedCard);
        localStorage.setItem('si_density', selectedDensity);
        localStorage.setItem('si_nav',     selectedNav);
        window.dispatchEvent(new Event('si_settings_changed'));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="bg-[#FAF9F6]">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800">Settings</h1>
                    <p className="text-slate-500 mt-1">Customize the look and feel of Style Sync</p>
                </div>

                <div className="space-y-6">
                    {/* Profile */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <User className="w-5 h-5" /> Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Label htmlFor="profile-name">Name</Label>
                            <Input
                                id="profile-name"
                                value={profileName}
                                onChange={(e) => setProfileName(e.target.value)}
                                placeholder="Your name"
                                className="mt-2"
                            />
                            <p className="text-xs text-slate-400 mt-2">
                                Saved on this device only. There is no account and no login.
                            </p>
                        </CardContent>
                    </Card>

                    {/* Theme */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Palette className="w-5 h-5" /> Color Theme
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                                {THEMES.map(theme => (
                                    <button
                                        key={theme.id}
                                        onClick={() => setSelectedTheme(theme.id)}
                                        className={cn(
                                            "relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                                            selectedTheme === theme.id ? "border-slate-800 bg-slate-50" : "border-slate-100 hover:border-slate-300"
                                        )}
                                    >
                                        <div className="flex gap-1">
                                            {theme.preview.map((color, i) => (
                                                <div key={i} className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
                                            ))}
                                        </div>
                                        <span className="text-xs font-medium text-slate-700">{theme.name}</span>
                                        {selectedTheme === theme.id && (
                                            <div className="absolute top-1 right-1">
                                                <Check className="w-3 h-3 text-slate-800" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Font */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Type className="w-5 h-5" /> Typography
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-4 gap-3">
                                {FONTS.map(font => (
                                    <button
                                        key={font.id}
                                        onClick={() => setSelectedFont(font.id)}
                                        className={cn(
                                            "relative p-4 rounded-xl border-2 transition-all text-left",
                                            selectedFont === font.id ? "border-slate-800 bg-slate-50" : "border-slate-100 hover:border-slate-300"
                                        )}
                                    >
                                        <p className="text-lg font-semibold text-slate-800" style={font.style}>{font.preview}</p>
                                        <p className="text-xs text-slate-500 mt-1">{font.name}</p>
                                        {selectedFont === font.id && (
                                            <div className="absolute top-2 right-2">
                                                <Check className="w-3 h-3 text-slate-800" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Card Style */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <LayoutGrid className="w-5 h-5" /> Card Style
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 gap-3">
                                {CARD_STYLES.map(style => (
                                    <button
                                        key={style.id}
                                        onClick={() => setSelectedCard(style.id)}
                                        className={cn(
                                            "relative p-4 transition-all border-2",
                                            selectedCard === style.id ? "border-slate-800 bg-slate-50" : "border-slate-100 hover:border-slate-300"
                                        )}
                                        style={{ borderRadius: style.radius }}
                                    >
                                        <div className="w-full h-8 bg-slate-200" style={{ borderRadius: style.radius }} />
                                        <p className="text-xs text-slate-600 mt-2">{style.name}</p>
                                        {selectedCard === style.id && (
                                            <div className="absolute top-2 right-2">
                                                <Check className="w-3 h-3 text-slate-800" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Density */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Maximize2 className="w-5 h-5" /> Closet Layout Density
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 gap-3">
                                {DENSITY_OPTIONS.map(d => (
                                    <button
                                        key={d.id}
                                        onClick={() => setSelectedDensity(d.id)}
                                        className={cn(
                                            "relative p-4 rounded-xl border-2 transition-all text-left",
                                            selectedDensity === d.id ? "border-slate-800 bg-slate-50" : "border-slate-100 hover:border-slate-300"
                                        )}
                                    >
                                        <p className="text-sm font-semibold text-slate-800">{d.name}</p>
                                        <p className="text-xs text-slate-400 mt-1">{d.desc}</p>
                                        {selectedDensity === d.id && (
                                            <div className="absolute top-2 right-2">
                                                <Check className="w-3 h-3 text-slate-800" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Nav Style */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Sliders className="w-5 h-5" /> Navigation Style
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 gap-3">
                                {NAV_STYLES.map(n => (
                                    <button
                                        key={n.id}
                                        onClick={() => setSelectedNav(n.id)}
                                        className={cn(
                                            "relative p-4 rounded-xl border-2 transition-all text-left",
                                            selectedNav === n.id ? "border-slate-800 bg-slate-50" : "border-slate-100 hover:border-slate-300"
                                        )}
                                    >
                                        <p className="text-sm font-semibold text-slate-800">{n.name}</p>
                                        {selectedNav === n.id && (
                                            <div className="absolute top-2 right-2">
                                                <Check className="w-3 h-3 text-slate-800" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Button
                        onClick={handleSave}
                        className="w-full bg-slate-800 hover:bg-slate-700 h-12 text-base"
                    >
                        {saved ? (
                            <><Check className="w-4 h-4 mr-2" /> Saved!</>
                        ) : "Save Settings"}
                    </Button>
                </div>
            </div>
        </div>
    );
}