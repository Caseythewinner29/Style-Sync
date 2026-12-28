import React from 'react';
import { localClient } from '@/api/localClient';
import { toast } from "sonner";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Trash2, Calendar, Sparkles } from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { motion, AnimatePresence } from "framer-motion";

export default function SavedOutfits() {
    const queryClient = useQueryClient();

    const { data: outfits = [], isLoading: outfitsLoading } = useQuery({
        queryKey: ['outfits'],
        queryFn: () => localClient.entities.Outfit.filter({ saved: true }, '-created_date'),
    });

    const { data: clothes = [] } = useQuery({
        queryKey: ['clothes'],
        queryFn: () => localClient.entities.ClothingItem.list('-created_date'),
    });

    const clothesMap = clothes.reduce((acc, item) => {
        acc[item.id] = item;
        return acc;
    }, {});

    const handleDelete = async (outfitId) => {
        try {
            await localClient.entities.Outfit.delete(outfitId);
            queryClient.invalidateQueries({ queryKey: ['outfits'] });
        } catch (error) {
            toast.error(error.message || "That outfit could not be deleted.");
        }
    };

    const handleMarkWorn = async (outfit) => {
        try {
            await localClient.entities.Outfit.update(outfit.id, {
                worn_date: new Date().toISOString().split('T')[0]
            });
            queryClient.invalidateQueries({ queryKey: ['outfits'] });
        } catch (error) {
            toast.error(error.message || "That outfit could not be updated.");
        }
    };

    const categoryIcons = {
        tops: "👕",
        bottoms: "👖",
        dresses: "👗",
        outerwear: "🧥",
        shoes: "👟",
        accessories: "👜"
    };

    return (
        <div className="bg-[#FAF9F6]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-stone-900">Saved Outfits</h1>
                        <p className="text-stone-500 mt-1">{outfits.length} outfit{outfits.length !== 1 ? 's' : ''} saved</p>
                    </div>
                    <Link to={createPageUrl("StyleMe")}>
                        <Button className="bg-stone-800 hover:bg-stone-700">
                            <Sparkles className="w-4 h-4 mr-2" />
                            Create New
                        </Button>
                    </Link>
                </div>

                {outfitsLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {Array(4).fill(0).map((_, i) => (
                            <div key={i} className="h-64 bg-stone-200 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : outfits.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-stone-100 flex items-center justify-center">
                            <Heart className="w-10 h-10 text-stone-300" />
                        </div>
                        <h3 className="text-lg font-medium text-stone-600">No saved outfits yet</h3>
                        <p className="text-stone-400 mt-1 mb-4">
                            Generate and save outfits to see them here
                        </p>
                        <Link to={createPageUrl("StyleMe")}>
                            <Button className="bg-stone-800 hover:bg-stone-700">
                                Generate Your First Outfit
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <AnimatePresence>
                            {outfits.map((outfit) => {
                                const outfitItems = outfit.items?.map(id => clothesMap[id]).filter(Boolean) || [];
                                
                                return (
                                    <motion.div
                                        key={outfit.id}
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                    >
                                        <Card className="overflow-hidden">
                                            <div className="p-5">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div>
                                                        <h3 className="font-semibold text-stone-900">{outfit.name || "Unnamed Outfit"}</h3>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            {outfit.occasion && (
                                                                <Badge variant="secondary" className="capitalize">
                                                                    {outfit.occasion}
                                                                </Badge>
                                                            )}
                                                            {outfit.worn_date && (
                                                                <span className="text-xs text-stone-400 flex items-center gap-1">
                                                                    <Calendar className="w-3 h-3" />
                                                                    Worn {format(new Date(outfit.worn_date), 'MMM d')}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-stone-400 hover:text-[#a15c4d]"
                                                        onClick={() => handleDelete(outfit.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>

                                                <div className="flex gap-2 overflow-x-auto pb-2">
                                                    {outfitItems.map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-stone-100"
                                                        >
                                                            {item.image_url ? (
                                                                <img 
                                                                    src={item.image_url} 
                                                                    alt={item.name}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <span className="text-2xl opacity-30">
                                                                        {categoryIcons[item.category]}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="flex gap-2 mt-4">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="flex-1"
                                                        onClick={() => handleMarkWorn(outfit)}
                                                    >
                                                        <Calendar className="w-4 h-4 mr-2" />
                                                        {outfit.worn_date ? "Update Worn Date" : "Mark as Worn Today"}
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>
        </div>
    );
}