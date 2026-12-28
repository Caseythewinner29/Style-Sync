import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Sparkles, Plus, ArrowRight } from "lucide-react";
import OutfitGenerator from "../components/outfit/OutfitGenerator";
import { toast } from "sonner";

export default function StyleMe() {
    const queryClient = useQueryClient();
    const [currentUser, setCurrentUser] = React.useState(null);

    React.useEffect(() => {
        base44.auth.me().then(setCurrentUser).catch(() => {});
    }, []);

    const { data: clothes = [], isLoading } = useQuery({
        queryKey: ['clothes', currentUser?.email],
        queryFn: () => base44.entities.ClothingItem.filter({ created_by: currentUser.email }),
        enabled: !!currentUser
    });

    const handleSaveOutfit = () => {
        toast.success("Outfit saved to your collection!");
        queryClient.invalidateQueries({ queryKey: ['outfits'] });
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 mb-4">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900">Style Me</h1>
                    <p className="text-slate-500 mt-2 max-w-md mx-auto">
                        Let AI pick the perfect outfit from your closet based on the occasion
                    </p>
                </div>

                {isLoading ? (
                    <div className="animate-pulse space-y-4">
                        <div className="h-32 bg-slate-200 rounded-xl" />
                        <div className="h-64 bg-slate-200 rounded-xl" />
                    </div>
                ) : clothes.length < 3 ? (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
                            <Plus className="w-10 h-10 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-600">Add more items</h3>
                        <p className="text-slate-400 mt-1 mb-4">
                            You need at least 3 items in your closet to generate outfits
                        </p>
                        <Link to={createPageUrl("Closet")}>
                            <Button className="bg-slate-900 hover:bg-slate-800">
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