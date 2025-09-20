import React, { useState, useEffect } from 'react';

const TagInput = ({ selectedTags = [], onTagsChange }) => {
    const [tags, setTags] = useState([]);
    const [newTag, setNewTag] = useState('');
    const [showCreateTag, setShowCreateTag] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchTags();
    }, []);

    const fetchTags = async () => {
        try {
            const response = await fetch('/api/tags', {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (response.ok) {
                const data = await response.json();
                console.log('Tags fetched:', data);
                setTags(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error('Error fetching tags:', error);
            setTags([]);
        }
    };

    const createTag = async () => {
        if (!newTag.trim() || loading) return;
        
        setLoading(true);
        try {
            const response = await fetch('/api/tags', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ 
                    name: newTag.trim(),
                    color: `#${Math.floor(Math.random()*16777215).toString(16)}`
                })
            });
            
            if (response.ok) {
                const newTagData = await response.json();
                const newTagObj = {
                    id: newTagData.id,
                    name: newTagData.name,
                    color: newTagData.color
                };
                setTags([...tags, newTagObj]);
                onTagsChange([...selectedTags, newTagObj]);
                setNewTag('');
                setShowCreateTag(false);
            }
        } catch (error) {
            console.error('Error creating tag:', error);
        }
        setLoading(false);
    };

    const toggleTag = (tag) => {
        const isSelected = selectedTags.some(t => t.id === tag.id);
        if (isSelected) {
            onTagsChange(selectedTags.filter(t => t.id !== tag.id));
        } else {
            onTagsChange([...selectedTags, tag]);
        }
    };

    return (
        <div className="tag-input mb-3">
            <label className="form-label">Tags (Optional)</label>
            <div className="tag-container" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                {tags.map(tag => (
                    <span 
                        key={`tag-${tag.id}`}
                        className={`tag ${selectedTags.some(t => t.id === tag.id) ? 'selected' : ''}`}
                        style={{ 
                            backgroundColor: selectedTags.some(t => t.id === tag.id) ? (tag.color || '#3498db') : '#f8f9fa',
                            color: selectedTags.some(t => t.id === tag.id) ? 'white' : '#333',
                            padding: '4px 8px',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            border: `1px solid ${tag.color || '#3498db'}`,
                            transition: 'all 0.2s'
                        }}
                        onClick={() => toggleTag(tag)}
                    >
                        {tag.name || 'Unknown'}
                    </span>
                ))}
                
                <button 
                    type="button"
                    className="add-tag-btn"
                    onClick={() => setShowCreateTag(!showCreateTag)}
                    style={{
                        background: 'none',
                        border: '1px dashed #ccc',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        color: '#666'
                    }}
                >
                    + Add Tag
                </button>
            </div>
            
            {showCreateTag && (
                <div className="create-tag-form" style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <input
                        type="text"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="Enter tag name"
                        className="form-control form-control-sm"
                        onKeyPress={(e) => e.key === 'Enter' && createTag()}
                    />
                    <button 
                        onClick={createTag} 
                        disabled={loading}
                        className="btn btn-sm btn-primary"
                    >
                        {loading ? 'Creating...' : 'Create'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default TagInput;
