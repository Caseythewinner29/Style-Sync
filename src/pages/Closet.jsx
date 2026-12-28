import React, { useState } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Shirt } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ClothingCard from "../components/closet/ClothingCard";
import AddClothingModal from "../components/closet/AddClothingModal";

const CATEGORIES = ["all", "tops", "bottoms", "dresses", "outerwear", "shoes", "accessories"];

export default function Closet() {
    const [showAddModal, setShowAddModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("all");
    const queryClient = useQueryClient();

    const { data: clothes = [], isLoading } = useQuery({
        queryKey: ['clothes'],
        queryFn: () => localClient.entities.ClothingItem.list('-created_date'),
    });

    const filteredClothes = clothes.filter(item => {
        const matchesSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.color?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === "all" || item.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const categoryCounts = CATEGORIES.reduce((acc, cat) => {
        if (cat === "all") {
            acc[cat] = clothes.length;
        } else {
            acc[cat] = clothes.filter(c => c.category === cat).length;
        }
        return acc;
    }, {});

    return (
        <div className="bg-[#FAF9F6]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-stone-900">My Closet</h1>
                        <p className="text-stone-500 mt-1">{clothes.length} items in your wardrobe</p>
                    </div>
                    <Button 
                        onClick={() => { setEditItem(null); setShowAddModal(true); }}
                        className="bg-stone-800 hover:bg-stone-700"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Item
                    </Button>
                </div>

                {/* Search & Filters */}
                <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -transtone-y-1/2 w-4 h-4 text-stone-400" />
                            <Input
                                placeholder="Search your closet..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 border-stone-200"
                            />
                        </div>
                    </div>
                    
                    <div className="mt-4 overflow-x-auto">
                        <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                            <TabsList className="bg-stone-100 p-1">
                                {CATEGORIES.map(cat => (
                                    <TabsTrigger 
                                        key={cat} 
                                        value={cat}
                                        className="capitalize data-[state=active]:bg-white"
                                    >
                                        {cat}
                                        <span className="ml-1.5 text-xs text-stone-400">
                                            {categoryCounts[cat]}
                                        </span>
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                    </div>
                </div>

                {/* Clothing Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {Array(10).fill(0).map((_, i) => (
                            <div key={i} className="aspect-square bg-stone-200 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : filteredClothes.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-stone-100 flex items-center justify-center">
                            <Shirt className="w-12 h-12 text-stone-300" />
                        </div>
                        <h3 className="text-lg font-medium text-stone-600">
                            {searchQuery || activeCategory !== "all" ? "No items found" : "Your closet is empty"}
                        </h3>
                        <p className="text-stone-400 mt-1">
                            {searchQuery || activeCategory !== "all" 
                                ? "Try adjusting your filters" 
                                : "Add a few pieces you own — a top, a bottom, shoes — and Style Me can start putting outfits together"}
                        </p>
                        {!searchQuery && activeCategory === "all" && (
                            <Button 
                                onClick={() => { setEditItem(null); setShowAddModal(true); }}
                                className="mt-4 bg-stone-800 hover:bg-stone-700"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Your First Item
                            </Button>
                        )}
                    </div>
                ) : (
                    <motion.div 
                        layout
                        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
                    >
                        <AnimatePresence>
                            {filteredClothes.map((item) => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                >
                                    <ClothingCard item={item} onEdit={(item) => { setEditItem(item); setShowAddModal(true); }} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>

            <AddClothingModal 
                open={showAddModal}
                editItem={editItem}
                onClose={() => { setShowAddModal(false); setEditItem(null); }}
                onSuccess={() => queryClient.invalidateQueries({ queryKey: ['clothes'] })}
            />
        </div>
    );
}