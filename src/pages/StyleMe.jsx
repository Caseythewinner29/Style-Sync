import React from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Sparkles, Plus, ArrowRight } from "lucide-react";
import OutfitGenerator from "../components/outfit/OutfitGenerator";
import { toast } from "sonner";

export default function StyleMe() {
    const queryClient = useQueryClient();

    const { data: clothes = [], isLoading } = useQuery({
        queryKey: ['clothes'],
        queryFn: () => localClient.entities.ClothingItem.list('-created_date'),
    });

    const canFormOutfit =
        clothes.some((c) => c.category === 'dresses') ||
        (clothes.some((c) => c.category === 'tops') &&
            clothes.some((c) => c.category === 'bottoms'));

    const handleSaveOutfit = () => {
        toast.success("Outfit saved to your collection!");
        queryClient.invalidateQueries({ queryKey: ['outfits'] });
    };

    return (
        <div className="bg-[#FAF9F6]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--si-accent)] mb-4">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900">Style Me</h1>
                    <p className="text-slate-500 mt-2 max-w-md mx-auto">
                        Pick an occasion and Style Sync will put together an outfit from your own closet
                    </p>
                </div>

                {isLoading ? (
                    <div className="animate-pulse space-y-4">
                        <div className="h-32 bg-slate-200 rounded-xl" />
                        <div className="h-64 bg-slate-200 rounded-xl" />
                    </div>
                ) : clothes.length < 3 || !canFormOutfit ? (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
                            <Plus className="w-10 h-10 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-600">Add a few pieces to your closet first</h3>
                        <p className="text-slate-400 mt-1 mb-4">
                            Style Me needs at least 3 items, including a dress or a top and a bottom, before it can put an outfit together
                        </p>
                        <Link to={createPageUrl("Closet")}>
                            <Button className="bg-slate-800 hover:bg-slate-700">
                                Go to Closet
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <OutfitGenerator 
                        clothes={clothes} 
                        onSaveOutfit={handleSaveOutfit}
                    />
                )}
            </div>
        </div>
    );
}