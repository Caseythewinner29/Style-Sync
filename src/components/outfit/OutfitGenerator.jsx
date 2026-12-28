import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from '@/api/base44Client';
import { Sparkles, RefreshCw, Loader2, Heart, MessageSquare, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const OCCASIONS = ["casual", "work", "formal", "sport", "lounge"];

const STYLE_SUGGESTIONS = [
    "Minimalist and clean", "Streetwear vibes", "Business chic", "Boho romantic",
    "Edgy and bold", "Soft feminine", "Smart casual", "Resort luxe"
];

export default function OutfitGenerator({ clothes, onSaveOutfit }) {
    const [occasion, setOccasion] = useState("casual");
    const [styleNote, setStyleNote] = useState("");
    const [showStyleInput, setShowStyleInput] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [generatedOutfit, setGeneratedOutfit] = useState(null);
    const [saving, setSaving] = useState(false);

    const generateOutfit = async () => {
        setGenerating(true);
        
        const clothesSummary = clothes.map(c => ({
            id: c.id,
            name: c.name,
            category: c.category,
            color: c.color,
            brand: c.brand,
            occasion: c.occasion,
            season: c.season
        }));

        const result = await base44.integrations.Core.InvokeLLM({
            prompt: `You are a world-class fashion stylist — think the editorial sensibility of a Vogue stylist combined with the practicality of a personal shopper. You understand color theory, silhouette balance, texture play, and how to dress for a room.

The user needs an outfit for: **${occasion}**
${styleNote ? `User's style direction: "${styleNote}"` : ""}

Their wardrobe:
${JSON.stringify(clothesSummary, null, 2)}

━━━ FASHION RULES ━━━

COLOR HARMONY:
• Neutrals (black, white, ivory, grey, navy, beige, tan, camel, cream, stone) anchor any outfit
• Earth tones (brown, rust, terracotta, olive, khaki) harmonize beautifully together and with neutrals
• Monochromatic outfits (one color family, varied tones) always look intentional and polished
• Analogous colors (adjacent on the color wheel: e.g. blue + teal, yellow + orange) are safe and stylish
• ONE statement/bold color piece → everything else must be neutral or closely analogous
• Classic pairings: navy + white, black + camel, grey + burgundy, olive + cream
• AVOID: competing brights together (red + green, purple + orange), unless it's intentional maximalism that the user explicitly asked for

SILHOUETTE & FIT:
• Oversized top → fitted or slim bottom (balance the volume)
• Fitted top → can pair with any bottom silhouette
• Flowy/voluminous pieces → anchor with something structured or fitted
• Avoid two oversized/baggy pieces together (looks shapeless)

TEXTURE & FABRIC MIX:
• Mix textures intentionally: e.g. silk blouse + structured trousers, denim + soft knit
• Match fabric weight to occasion: heavy textures for formal, lightweight for casual/sport

FORMALITY MATCHING:
• Casual: relaxed fabrics, denim, t-shirts, sneakers, hoodies
• Work: tailored pieces, blouses, dress trousers, loafers, blazers
• Formal: elevated fabrics, structured silhouettes, heels or dress shoes
• Sport: activewear, athletic shoes — do NOT mix sport with formal
• Lounge: comfortable but pulled-together, no athletic shoes

SHOE LOGIC:
• Chunky sneakers = casual/streetwear only
• Clean white sneakers = casual/smart casual
• Loafers = work, smart casual, can push formal
• Heels/pumps = formal, work
• Boots (ankle/knee) = versatile, work great for casual/work/formal depending on style
• Sandals = casual/resort only

SELECTION STRUCTURE:
• Pick exactly 1 top OR 1 dress (never both)
• If top → pick exactly 1 bottom
• Outerwear: add only if it genuinely completes the look (not just to add pieces)
• Shoes: include if available and they match
• Max 1 accessory — only if it elevates the look

━━━ RESPONSE ━━━
Give the outfit a creative, evocative name (not just "Casual Look").
Write a 2-3 sentence style explanation that sounds like it came from a real fashion editor — mention specific color pairings, why the silhouettes work, and what feeling the outfit gives.`,
            response_json_schema: {
                type: "object",
                properties: {
                    selected_item_ids: {
                        type: "array",
                        items: { type: "string" }
                    },
                    outfit_name: { type: "string" },
                    style_explanation: { type: "string" }
                }
            }
        });

        const selectedItems = clothes.filter(c => result.selected_item_ids.includes(c.id));
        
        setGeneratedOutfit({
            items: selectedItems,
            name: result.outfit_name,
            explanation: result.style_explanation,
            occasion
        });
        
        setGenerating(false);
    };

    const handleSaveOutfit = async () => {
        if (!generatedOutfit) return;
        setSaving(true);
        await base44.entities.Outfit.create({
            name: generatedOutfit.name,
            items: generatedOutfit.items.map(i => i.id),
            occasion: generatedOutfit.occasion,
            saved: true
        });
        setSaving(false);
        onSaveOutfit?.();
    };

    const categoryIcons = {
        tops: "👕", bottoms: "👖", dresses: "👗",
        outerwear: "🧥", shoes: "👟", accessories: "👜"
    };

    return (
        <div className="space-y-6">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-slate-900 to-slate-800">
                <CardContent className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-end">
                        <div className="flex-1 space-y-2 w-full">
                            <Label className="text-slate-200">What's the occasion?</Label>
                            <Select value={occasion} onValueChange={setOccasion}>
                                <SelectTrigger className="bg-white/10 border-white/20 text-white">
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
                            disabled={generating || clothes.length === 0}
                            className="w-full sm:w-auto bg-white text-slate-900 hover:bg-slate-100"
                        >
                            {generating ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Sparkles className="w-4 h-4 mr-2" />
                            )}
                            Generate Outfit
                        </Button>
                    </div>

                    {/* Style direction toggle */}
                    <button
                        onClick={() => setShowStyleInput(!showStyleInput)}
                        className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm"
                    >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {showStyleInput ? "Hide" : "Tell the AI what look you're going for"}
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
                                    placeholder="e.g. I want something effortlessly cool with a Parisian vibe, not too casual..."
                                    className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 resize-none"
                                    rows={2}
                                />
                                <div className="flex flex-wrap gap-2">
                                    {STYLE_SUGGESTIONS.map(s => (
                                        <button
                                            key={s}
                                            onClick={() => setStyleNote(s)}
                                            className="text-xs px-3 py-1 rounded-full bg-white/10 text-slate-300 hover:bg-white/20 transition-colors"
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

            <AnimatePresence mode="wait">
                {generatedOutfit && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-4"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <h3 className="text-xl font-semibold text-slate-900">{generatedOutfit.name}</h3>
                                <p className="text-slate-500 text-sm mt-1 leading-relaxed">{generatedOutfit.explanation}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={generateOutfit}
                                    disabled={generating}
                                >
                                    <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                                </Button>
                                <Button
                                    onClick={handleSaveOutfit}
                                    disabled={saving}
                                    className="bg-slate-900 hover:bg-slate-800"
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
                                    <Card className="overflow-hidden">
                                        <div className="aspect-square bg-gradient-to-br from-slate-50 to-slate-100 relative">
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
                                            <p className="text-xs text-slate-500 capitalize">{item.category}</p>
                                        </div>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!generatedOutfit && !generating && (
                <div className="text-center py-16">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
                        <Sparkles className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-600">Ready to style you</h3>
                    <p className="text-slate-400 mt-1">Select an occasion and click generate</p>
                </div>
            )}
        </div>
    );
}