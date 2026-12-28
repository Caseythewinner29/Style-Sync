import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { base44 } from '@/api/base44Client';
import { Upload, Loader2, Link as LinkIcon, Wand2 } from "lucide-react";

const CATEGORIES = ["tops", "bottoms", "dresses", "outerwear", "shoes", "accessories"];
const OCCASIONS = ["casual", "work", "formal", "sport", "lounge"];
const SEASONS = ["spring", "summer", "fall", "winter"];

const EMPTY_FORM = {
    name: "",
    category: "",
    color: "",
    occasion: [],
    season: [],
    brand: "",
    image_url: "",
    favorite: false
};

export default function AddClothingModal({ open, onClose, onSuccess, editItem = null }) {
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [scraping, setScraping] = useState(false);
    const [addMode, setAddMode] = useState("manual");
    const [linkUrl, setLinkUrl] = useState("");
    const [formData, setFormData] = useState(EMPTY_FORM);

    React.useEffect(() => {
        if (editItem) {
            setFormData({
                name: editItem.name || "",
                category: editItem.category || "",
                color: editItem.color || "",
                occasion: editItem.occasion || [],
                season: editItem.season || [],
                brand: editItem.brand || "",
                image_url: editItem.image_url || "",
                favorite: editItem.favorite || false
            });
        } else {
            setFormData(EMPTY_FORM);
        }
    }, [editItem, open]);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setFormData(prev => ({ ...prev, image_url: file_url }));
        setUploading(false);
    };

    const handleImportLink = async () => {
        if (!linkUrl) return;
        setScraping(true);
        const result = await base44.integrations.Core.InvokeLLM({
            prompt: `Extract clothing item details from this product page URL: ${linkUrl}
            
Visit the page and extract:
- Product name
- Brand
- Primary color
- Category (must be one of: tops, bottoms, dresses, outerwear, shoes, accessories)
- Suitable occasions (any of: casual, work, formal, sport, lounge)
- Suitable seasons (any of: spring, summer, fall, winter)
- Main product image URL (the best, largest product image you can find)

Be precise with the category. For example: a t-shirt = tops, jeans = bottoms, sneakers = shoes.`,
            add_context_from_internet: true,
            response_json_schema: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    brand: { type: "string" },
                    color: { type: "string" },
                    category: { type: "string" },
                    occasion: { type: "array", items: { type: "string" } },
                    season: { type: "array", items: { type: "string" } },
                    image_url: { type: "string" }
                }
            }
        });

        setFormData(prev => ({
            ...prev,
            name: result.name || prev.name,
            brand: result.brand || prev.brand,
            color: result.color || prev.color,
            category: CATEGORIES.includes(result.category) ? result.category : prev.category,
            occasion: result.occasion?.filter(o => OCCASIONS.includes(o)) || prev.occasion,
            season: result.season?.filter(s => SEASONS.includes(s)) || prev.season,
            image_url: result.image_url || prev.image_url,
        }));
        setScraping(false);
        setAddMode("manual");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (editItem) {
            await base44.entities.ClothingItem.update(editItem.id, formData);
        } else {
            await base44.entities.ClothingItem.create(formData);
        }
        setLoading(false);
        setFormData(EMPTY_FORM);
        setLinkUrl("");
        onSuccess();
        onClose();
    };

    const toggleArrayItem = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: prev[field].includes(value)
                ? prev[field].filter(v => v !== value)
                : [...prev[field], value]
        }));
    };

    const handleClose = () => {
        setFormData(EMPTY_FORM);
        setLinkUrl("");
        setAddMode("manual");
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">{editItem ? "Edit Item" : "Add New Item"}</DialogTitle>
                </DialogHeader>

                <Tabs value={addMode} onValueChange={setAddMode} className="mt-2">
                    <TabsList className="w-full">
                        <TabsTrigger value="manual" className="flex-1">Manual</TabsTrigger>
                        <TabsTrigger value="link" className="flex-1">Import from Link</TabsTrigger>
                    </TabsList>
                </Tabs>

                {addMode === "link" && (
                    <div className="space-y-3 py-2">
                        <Label>Paste a product link (e.g. Zara, H&M, ASOS...)</Label>
                        <div className="flex gap-2">
                            <Input
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                placeholder="https://www.zara.com/..."
                                className="flex-1"
                            />
                            <Button
                                type="button"
                                onClick={handleImportLink}
                                disabled={scraping || !linkUrl}
                                className="bg-slate-900 hover:bg-slate-800 shrink-0"
                            >
                                {scraping ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Wand2 className="w-4 h-4" />
                                )}
                            </Button>
                        </div>
                        {scraping && (
                            <p className="text-sm text-slate-500 text-center animate-pulse">
                                AI is reading the page and filling in details...
                            </p>
                        )}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5 mt-2">
                    {/* Photo */}
                    <div className="space-y-2">
                        <Label>Photo</Label>
                        {formData.image_url ? (
                            <div className="relative aspect-square w-full max-w-[200px] rounded-xl overflow-hidden">
                                <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="absolute bottom-2 right-2"
                                    onClick={() => setFormData(prev => ({ ...prev, image_url: "" }))}
                                >
                                    Remove
                                </Button>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-slate-400 transition-colors">
                                {uploading ? (
                                    <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                                ) : (
                                    <>
                                        <Upload className="w-6 h-6 text-slate-400 mb-2" />
                                        <span className="text-sm text-slate-500">Upload photo</span>
                                    </>
                                )}
                                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                            </label>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="name">Name *</Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Blue Oxford Shirt"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Category *</Label>
                        <Select
                            value={formData.category}
                            onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                {CATEGORIES.map(cat => (
                                    <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="color">Color</Label>
                            <Input
                                id="color"
                                value={formData.color}
                                onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                                placeholder="Blue"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="brand">Brand</Label>
                            <Input
                                id="brand"
                                value={formData.brand}
                                onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                                placeholder="Zara"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Occasions</Label>
                        <div className="flex flex-wrap gap-2">
                            {OCCASIONS.map(occ => (
                                <Badge
                                    key={occ}
                                    variant={formData.occasion.includes(occ) ? "default" : "outline"}
                                    className="cursor-pointer capitalize"
                                    onClick={() => toggleArrayItem('occasion', occ)}
                                >
                                    {occ}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Seasons</Label>
                        <div className="flex flex-wrap gap-2">
                            {SEASONS.map(season => (
                                <Badge
                                    key={season}
                                    variant={formData.season.includes(season) ? "default" : "outline"}
                                    className="cursor-pointer capitalize"
                                    onClick={() => toggleArrayItem('season', season)}
                                >
                                    {season}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="favorite"
                            checked={formData.favorite}
                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, favorite: checked }))}
                        />
                        <Label htmlFor="favorite" className="cursor-pointer">Mark as favorite</Label>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 bg-slate-900 hover:bg-slate-800"
                            disabled={loading || !formData.name || !formData.category}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : editItem ? "Save Changes" : "Add Item"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}