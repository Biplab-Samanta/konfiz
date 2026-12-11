
import React, { useEffect, useState } from "react";
import { API_URL } from "../../config/api.js";
import "../../style/admin_enquiry/category.css";

const Category = () => {
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState("");
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [newSubcategory, setNewSubcategory] = useState("");

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // =====================================
    // FETCH CATEGORIES
    // =====================================

    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/categories`,
                {
                    credentials: "include"
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to load categories.");
            }

            setCategories(result.categories || []);
        } catch (err) {
            console.error("Category fetch error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // =====================================
    // ADD MAIN CATEGORY
    // =====================================

    const addCategory = async () => {
        const name = newCategory.trim();

        if (!name) {
            alert("Please enter category name.");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/categories`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({ name })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to add category.");
            }

            setCategories(previous => [
                ...previous,
                result.category
            ]);

            setSelectedCategoryId(String(result.category._id));
            setNewCategory("");

        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // =====================================
    // ADD SUBCATEGORY
    // =====================================

    const addSubcategory = async () => {
        const name = newSubcategory.trim();

        if (!selectedCategoryId) {
            alert("Please select a category.");
            return;
        }

        if (!name) {
            alert("Please enter subcategory name.");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/categories/${selectedCategoryId}/subcategories`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({ name })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to add subcategory.");
            }

            setCategories(previous =>
                previous.map(category =>
                    String(category._id) === selectedCategoryId
                        ? result.category
                        : category
                )
            );

            setNewSubcategory("");

        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // =====================================
    // DELETE MAIN CATEGORY
    // =====================================

    const deleteCategory = async (categoryId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmed) return;

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/categories/${categoryId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to delete category.");
            }

            setCategories(previous =>
                previous.filter(
                    category => String(category._id) !== categoryId
                )
            );

            if (selectedCategoryId === categoryId) {
                setSelectedCategoryId("");
            }

        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // =====================================
    // DELETE SUBCATEGORY
    // =====================================

    const deleteSubcategory = async (categoryId, subcategoryId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this subcategory?"
        );

        if (!confirmed) return;

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/categories/${categoryId}/subcategories/${subcategoryId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to delete subcategory.");
            }

            setCategories(previous =>
                previous.map(category =>
                    String(category._id) === categoryId
                        ? result.category
                        : category
                )
            );

        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    const selectedCategory = categories.find(
        category => String(category._id) === selectedCategoryId
    );

    // =====================================
    // UI
    // =====================================

    return (
        <div className="category-management">

            <div className="admin-page-header">
                <h2>Category Management</h2>
                <p>Manage your KONFiZ product categories.</p>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                    <button type="button" onClick={fetchCategories}>
                        Retry
                    </button>
                </div>
            )}

            <section className="category-form-section">
                <h3>Add Main Category</h3>

                <div className="category-input-row">
                    <input
                        type="text"
                        value={newCategory}
                        onChange={e => setNewCategory(e.target.value)}
                        placeholder="Enter category name"
                    />

                    <button
                        type="button"
                        onClick={addCategory}
                        disabled={saving}
                    >
                        Add Category
                    </button>
                </div>
            </section>

            <section className="subcategory-form-section">
                <h3>Add Subcategory</h3>

                <div className="category-input-row">
                    <select
                        value={selectedCategoryId}
                        onChange={e => setSelectedCategoryId(e.target.value)}
                    >
                        <option value="">Select Category</option>

                        {categories.map(category => (
                            <option
                                key={category._id}
                                value={category._id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <input
                        type="text"
                        value={newSubcategory}
                        onChange={e => setNewSubcategory(e.target.value)}
                        placeholder="Enter subcategory name"
                    />

                    <button
                        type="button"
                        onClick={addSubcategory}
                        disabled={saving}
                    >
                        Add Subcategory
                    </button>
                </div>
            </section>

            <section className="category-list-section">
                <h3>Available Categories</h3>

                {loading ? (
                    <p>Loading categories...</p>
                ) : categories.length === 0 ? (
                    <p>No categories available.</p>
                ) : (
                    categories.map(category => (
                        <div
                            className="category-card"
                            key={category._id}
                        >
                            <div className="category-card-header">
                                <h4>{category.name}</h4>

                                <button
                                    type="button"
                                    onClick={() =>
                                        deleteCategory(String(category._id))
                                    }
                                    disabled={saving}
                                >
                                    Delete
                                </button>
                            </div>

                            <div className="subcategory-list">
                                {(category.subcategories || []).map(sub => (
                                    <div
                                        className="subcategory-item"
                                        key={sub._id}
                                    >
                                        <span>{sub.name}</span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                deleteSubcategory(
                                                    String(category._id),
                                                    String(sub._id)
                                                )
                                            }
                                            disabled={saving}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}

                                {category.subcategories?.length === 0 && (
                                    <small>No subcategories added.</small>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </section>

        </div>
    );
};

export default Category;
