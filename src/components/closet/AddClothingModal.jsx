import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { localClient, fileToDataUrl } from '@/api/localClient';
import { Upload, Loader2, Trash2 } from "lucide-react";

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
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [error, setError] = useState("");
    const [imageUrlInput, setImageUrlInput] = useState("");
    const [formData, setFormData] = useState(EMPTY_FORM);

    React.useEffect(() => {
        setError("");
        setConfirmDelete(false);
        setImageUrlInput("");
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

    // Photos stay on this device: the file is downscaled and stored with
    // the item in localStorage (see fileToDataUrl).
    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        setUploading(true);
        setError("");
        try {
            const dataUrl = await fileToDataUrl(file);
            setFormData(prev => ({ ...prev, image_url: dataUrl }));
        } catch (err) {
            setError(err.message || "That photo could not be added.");
        } finally {
            setUploading(false);
        }
    };

    const handleUseImageUrl = () => {
        const url = imageUrlInput.trim();
        if (!url) return;
        if (!/^https?:\/\//i.test(url)) {
            setError("Please paste a full image link starting with https://");
            return;
        }
        setError("");
        setFormData(prev => ({ ...prev, image_url: url }));
        setImageUrlInput("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            if (editItem) {
                await localClient.entities.ClothingItem.update(editItem.id, formData);
            } else {
                await localClient.entities.ClothingItem.create(formData);
            }
            setFormData(EMPTY_FORM);
            onSuccess();
            onClose();
        } catch (err) {
            setError(err.message || "That item could not be saved.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!editItem) return;
        setDeleting(true);
        setError("");
        try {
            await localClient.entities.ClothingItem.delete(editItem.id);
            setFormData(EMPTY_FORM);
            onSuccess();
            onClose();
        } catch (err) {
            setError(err.message || "That item could not be deleted.");
        } finally {
            setDeleting(false);
            setConfirmDelete(false);
        }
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
        setError("");
        setConfirmDelete(false);
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">{editItem ? "Edit Item" : "Add New Item"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5 mt-2">
                    {/* Photo */}
                    <div className="space-y-2">
                        <Label>Photo</Label>
                        {formData.image_url ? (
                            <div className="relative aspect-square w-full max-w-[200px] rounded-xl overflow-hidden bg-stone-100">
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
                            <>
                                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-stone-200 rounded-xl cursor-pointer hover:border-stone-400 transition-colors">
                                    {uploading ? (
                                        <Loader2 className="w-6 h-6 animate-spin text-stone-400" />
                                    ) : (
                                        <>
                                            <Upload className="w-6 h-6 text-stone-400 mb-2" />
                                            <span className="text-sm text-stone-500">Upload photo</span>
                                            <span className="text-xs text-stone-400 mt-1">Stored on this device only</span>
                                        </>
                                    )}
                                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                                </label>
                                <div className="flex gap-2">
                                    <Input
                                        value={imageUrlInput}
                                        onChange={(e) => setImageUrlInput(e.target.value)}
                                        placeholder="…or paste an image link"
                                        className="flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleUseImageUrl}
                                        disabled={!imageUrlInput.trim()}
                                    >
                                        Use link
                                    </Button>
                                </div>
                            </>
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

                    {error && (
                        <p className="text-sm text-[#a15c4d] bg-[#faf7f5] border border-[#eadfd9] rounded-lg px-3 py-2">
                            {error}
                        </p>
                    )}

                    <div className="flex gap-3 pt-4">
                        <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 bg-stone-800 hover:bg-stone-700"
                            disabled={loading || uploading || !formData.name || !formData.category}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : editItem ? "Save Changes" : "Add Item"}
                        </Button>
                    </div>

                    {editItem && (
                        confirmDelete ? (
                            <div className="flex items-center gap-3 rounded-lg border border-[#eadfd9] bg-[#faf7f5] px-3 py-2">
                                <p className="flex-1 text-sm text-stone-600">Delete this item from your closet?</p>
                                <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                                    Keep
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    className="bg-[#a15c4d] hover:bg-[#8c4a3c] text-white"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                                </Button>
                            </div>
                        ) : (
                            <Button
                                type="button"
                                variant="ghost"
                                className="w-full text-stone-400 hover:text-[#a15c4d]"
                                onClick={() => setConfirmDelete(true)}
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete item
                            </Button>
                        )
                    )}
                </form>
            </DialogContent>
        </Dialog>
    );
}
