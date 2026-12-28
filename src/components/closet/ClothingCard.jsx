import React from 'react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ClothingCard({ item, onClick, onEdit, selected }) {
    const categoryIcons = {
        tops: "👕",
        bottoms: "👖",
        dresses: "👗",
        outerwear: "🧥",
        shoes: "👟",
        accessories: "👜"
    };

    return (
        <Card 
            onClick={onClick}
            className={cn(
                "group relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
                selected && "ring-2 ring-slate-900 ring-offset-2"
            )}
        >
            <div className="aspect-square bg-gradient-to-br from-slate-50 to-slate-100 relative overflow-hidden">
                {item.image_url ? (
                    <img 
                        src={item.image_url} 
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <span className="text-5xl opacity-30">{categoryIcons[item.category] || "👔"}</span>
                    </div>
                )}
                
                {item.favorite && (
                    <div className="absolute top-3 right-3">
                        <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                    </div>
                )}

                {onEdit && (
                    <Button
                        size="icon"
                        variant="secondary"
                        className="absolute bottom-2 right-2 w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                    >
                        <Pencil className="w-3 h-3" />
                    </Button>
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            
            <div className="p-4">
                <h3 className="font-medium text-slate-900 truncate">{item.name}</h3>
                <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs capitalize">
                        {item.category}
                    </Badge>
                    {item.color && (
                        <div 
                            className="w-4 h-4 rounded-full border border-slate-200"
                            style={{ backgroundColor: item.color.toLowerCase() }}
                        />
                    )}
                </div>
            </div>
        </Card>
    );
}