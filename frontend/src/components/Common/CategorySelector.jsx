import React, { useState, useEffect } from 'react';

const CategorySelector = ({ selectedCategory, onCategoryChange, description = '' }) => {
    const [categories, setCategories] = useState([]);
    const [suggestedCategory, setSuggestedCategory] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        if (description && description.length > 3) {
            getSuggestion(description);
        }
    }, [description]);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/categories', {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (response.ok) {
                const data = await response.json();
                console.log('Categories fetched:', data);
                setCategories(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    const getSuggestion = async (desc) => {
        try {
            const response = await fetch('/api/categories/suggest', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ description: desc })
            });
            if (response.ok) {
                const data = await response.json();
                setSuggestedCategory(data.suggested_category);
                
                if (!selectedCategory && data.suggested_category) {
                    onCategoryChange(data.suggested_category);
                }
            }
        } catch (error) {
            console.error('Error getting suggestion:', error);
        }
    };

    if (loading) {
        return (
            <div className="category-selector mb-3">
                <label className="form-label">Category</label>
                <select className="form-control" disabled>
                    <option>Loading categories...</option>
                </select>
            </div>
        );
    }

    return (
        <div className="category-selector mb-3">
            <label className="form-label">Category</label>
            <select 
                value={selectedCategory || ''} 
                onChange={(e) => onCategoryChange(e.target.value)}
                className="form-control"
            >
                <option value="">Select Category</option>
                {categories.map(category => (
                    <option key={`category-${category.id}`} value={category.id}>
                        {category.name ? category.name.charAt(0).toUpperCase() + category.name.slice(1) : 'Unknown'}
                    </option>
                ))}
            </select>
            
            {suggestedCategory && selectedCategory == suggestedCategory && (
                <small className="text-success mt-1 d-block">
                    💡 Smart suggestion applied!
                </small>
            )}
        </div>
    );
};

export default CategorySelector;
