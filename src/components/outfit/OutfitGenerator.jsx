import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { localClient } from '@/api/localClient';
import { pickOutfit } from '@/lib/outfitPicker';
import { Sparkles, RefreshCw, Loader2, Heart, MessageSquare, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const OCCASIONS = ["casual", "work", "formal", "sport", "lounge"];

const STYLE_SUGGESTIONS = [
    "Minimalist and clean", "Bold color", "Business chic", "Soft and light",
    "Earth tones", "Smart casual", "Dressy and polished"
];

export default function OutfitGenerator({ clothes, onSaveOutfit }) {
    const [occasion, setOccasion] = useState("casual");
    const [styleNote, setStyleNote] = useState("");
    const [showStyleInput, setShowStyleInput] = useState(false);
    const [generatedOutfit, setGeneratedOutfit] = useState(null);
    const [notice, setNotice] = useState("");
    const [saving, setSaving] = useState(false);

    // Outfits are picked locally from the closet itself — category structure
    // (dress, or top + bottom, plus shoes/accessory), occasion and season
    // tags, favorites, and color harmony. See src/lib/outfitPicker.js.
    const generateOutfit = () => {
        const outfit = pickOutfit(clothes, {
            occasion,
            styleNote,
            avoidIds: generatedOutfit?.items.map((i) => i.id) || [],
        });
        if (!outfit) {
            setGeneratedOutfit(null);
            setNotice(
                "Add a few pieces to your closet first — Style Me needs a dress, " +
                "or a top and a bottom, before it can put an outfit together."
            );
            return;
        }
        setNotice("");
        setGeneratedOutfit(outfit);
    };

    const handleSaveOutfit = async () => {
        if (!generatedOutfit) return;
        setSaving(true);
        try {
            await localClient.entities.Outfit.create({
                name: generatedOutfit.name,
                items: generatedOutfit.items.map(i => i.id),
                occasion: generatedOutfit.occasion,
                saved: true
            });
            onSaveOutfit?.();
        } catch (error) {
            setNotice(error.message || "That outfit could not be saved.");
        } finally {
            setSaving(false);
        }
    };

    const categoryIcons = {
        tops: "👕", bottoms: "👖", dresses: "👗",
        outerwear: "🧥", shoes: "👟", accessories: "👜"
    };

    return (
        <div className="space-y-6">
            <Card className="bg-white border-stone-200 shadow-sm">
                <CardContent className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-end">
                        <div className="flex-1 space-y-2 w-full">
                            <Label className="text-stone-700">What's the occasion?</Label>
                            <Select value={occasion} onValueChange={setOccasion}>
                                <SelectTrigger className="bg-white border-stone-200 text-stone-800">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {OCCASIONS.map(occ => (
                                        <SelectItem key={occ} value={occ} className="capitalize">{occ}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button
                            onClick={generateOutfit}
                            disabled={clothes.length === 0}
                            className="w-full sm:w-auto bg-stone-800 text-white hover:bg-stone-700"
                        >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Generate Outfit
                        </Button>
                    </div>

                    {/* Style direction toggle */}
                    <button
                        onClick={() => setShowStyleInput(!showStyleInput)}
                        className="flex items-center gap-2 text-stone-500 hover:text-stone-700 transition-colors text-sm"
                    >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {showStyleInput ? "Hide" : "Add a style note (optional)"}
                        {showStyleInput ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <AnimatePresence>
                        {showStyleInput && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden space-y-3"
                            >
                                <Textarea
                                    value={styleNote}
                                    onChange={(e) => setStyleNote(e.target.value)}
                                    placeholder="e.g. minimalist and clean, or one bold color…"
                                    className="bg-white border-stone-200 text-stone-800 placeholder:text-stone-400 resize-none"
                                    rows={2}
                                />
                                <div className="flex flex-wrap gap-2">
                                    {STYLE_SUGGESTIONS.map(s => (
                                        <button
                                            key={s}
                                            onClick={() => setStyleNote(s)}
                                            className="text-xs px-3 py-1 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </CardContent>
            </Card>

            {notice && (
                <div className="text-center py-10 bg-white rounded-2xl border border-stone-200 px-6">
                    <p className="text-stone-600">{notice}</p>
                </div>
            )}

            <AnimatePresence mode="wait">
                {generatedOutfit && (
                    <motion.div
                        key={generatedOutfit.items.map((i) => i.id).join("-")}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-4"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <h3 className="text-xl font-semibold text-stone-800">{generatedOutfit.name}</h3>
                                <p className="text-stone-500 text-sm mt-1 leading-relaxed">{generatedOutfit.explanation}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={generateOutfit}
                                    title="Generate a different outfit"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                </Button>
                                <Button
                                    onClick={handleSaveOutfit}
                                    disabled={saving}
                                    className="bg-stone-800 hover:bg-stone-700"
                                >
                                    {saving ? (
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                        <Heart className="w-4 h-4 mr-2" />
                                    )}
                                    Save
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {generatedOutfit.items.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card className="overflow-hidden bg-white">
                                        <div className="aspect-square bg-stone-100 relative">
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <span className="text-4xl opacity-30">{categoryIcons[item.category]}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-3">
                                            <p className="font-medium text-sm truncate">{item.name}</p>
                                            <p className="text-xs text-stone-500 capitalize">{item.category}</p>
                                        </div>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!generatedOutfit && !notice && (
                <div className="text-center py-16">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-stone-100 flex items-center justify-center">
                        <Sparkles className="w-10 h-10 text-stone-300" />
                    </div>
                    <h3 className="text-lg font-medium text-stone-600">Ready to style you</h3>
                    <p className="text-stone-400 mt-1">Select an occasion and click generate</p>
                </div>
            )}
        </div>
    );
}
