import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderTree,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Save,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ImageUploadField from "../../components/ImageUploadField";
import {
  createCategory,
  getCategories,
  getCategoryPage,
  getCategoryImageUrl,
  updateCategory,
} from "../../api/categoryApi";

const initialForm = {
  name: "",
  parent: "",
  is_active: true,
};

export default function CategoryManagementPage() {
  const [categories, setCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingForm, setEditingForm] = useState({
    name: "",
    parent: "",
    is_active: true,
  });
  const [editingImage, setEditingImage] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [parentOptionsError, setParentOptionsError] = useState("");
  const [isLoadingParentOptions, setIsLoadingParentOptions] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    count: 0,
    totalPages: 1,
    currentPage: 1,
    next: null,
    previous: null,
  });
  const pageSize = 10;

  const loadCategories = useCallback(async ({ signal, page = currentPage } = {}) => {
    setIsLoading(true);
    setLoadError("");

    try {
      const data = await getCategoryPage({
        includeInactive: true,
        page,
        signal,
      });
      setCategories(data.results);
      setPagination({
        count: data.count,
        totalPages: data.total_pages,
        currentPage: data.current_page,
        next: data.next,
        previous: data.previous,
      });
    } catch (error) {
      if (!signal?.aborted) setLoadError(error.message);
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    const controller = new AbortController();
    loadCategories({ signal: controller.signal, page: currentPage });

    return () => controller.abort();
  }, [currentPage, loadCategories]);

  const loadParentOptions = useCallback(async ({ signal } = {}) => {
    setIsLoadingParentOptions(true);
    setParentOptionsError("");
    try {
      setAllCategories(await getCategories({ includeInactive: true, signal }));
    } catch (error) {
      if (!signal?.aborted) setParentOptionsError(error.message);
    } finally {
      if (!signal?.aborted) setIsLoadingParentOptions(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadParentOptions({ signal: controller.signal });

    return () => controller.abort();
  }, [loadParentOptions]);

  const activeCategoryCount = useMemo(
    () => categories.filter((category) => category.is_active).length,
    [categories],
  );
  const inactiveCategoryCount = categories.length - activeCategoryCount;

  const parentOptions = useMemo(() => {
    if (editingCategoryId === null) return allCategories;

    const excludedIds = new Set([Number(editingCategoryId)]);
    let foundDescendant = true;

    while (foundDescendant) {
      foundDescendant = false;
      allCategories.forEach((category) => {
        if (
          excludedIds.has(Number(category.parent)) &&
          !excludedIds.has(Number(category.id))
        ) {
          excludedIds.add(Number(category.id));
          foundDescendant = true;
        }
      });
    }

    return allCategories.filter(
      (category) => !excludedIds.has(Number(category.id)),
    );
  }, [allCategories, editingCategoryId]);

  const resetForm = () => {
    setEditingCategoryId(null);
    setForm(initialForm);
    setImageFile(null);
    setEditingForm(initialForm);
    setEditingImage(null);
  };

  const closeDialog = () => {
    setDialog(null);
    resetForm();
  };

  const openAddDialog = () => {
    resetForm();
    setDialog({ mode: "add" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = form.name.trim();

    if (!name) {
      toast.error("Category name is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const createdCategory = await createCategory({
        name,
        parent: form.parent || null,
        is_active: form.is_active,
        image: imageFile,
      });
      setAllCategories((current) => [createdCategory, ...current]);
      if (currentPage === 1) {
        await loadCategories({ page: 1 });
      } else {
        setCurrentPage(1);
      }
      toast.success("Category added successfully.");

      resetForm();
      setDialog(null);
      event.target.reset();
    } catch (error) {
      toast.error("Could not add category", { description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditDialog = (category) => {
    setEditingCategoryId(category.id);
    setForm({
      name: category.name,
      parent: category.parent ? String(category.parent) : "",
      is_active: category.is_active,
    });
    setImageFile(null);
    setEditingForm({
      name: category.name,
      parent: category.parent ? String(category.parent) : "",
      is_active: category.is_active,
    });
    setEditingImage(null);
    setDialog({ category, mode: "edit" });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    const name = editingForm.name.trim();

    if (!name) {
      toast.error("Category name is required.");
      return;
    }

    setUpdatingId(dialog.category.id);
    try {
      const updatedCategory = await updateCategory(dialog.category.id, {
        ...editingForm,
        name,
        image: editingImage,
      });
      setCategories((current) =>
        current.map((item) =>
          item.id === updatedCategory.id ? updatedCategory : item,
        ),
      );
      setAllCategories((current) =>
        current.map((item) =>
          item.id === updatedCategory.id ? updatedCategory : item,
        ),
      );
      resetForm();
      setDialog(null);
      toast.success("Category updated.");
    } catch (error) {
      toast.error("Could not update category", { description: error.message });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleActive = async (category) => {
    setTogglingId(category.id);
    try {
      const updatedCategory = await updateCategory(category.id, {
        is_active: !category.is_active,
      });
      setCategories((current) =>
        current.map((item) =>
          item.id === updatedCategory.id ? updatedCategory : item,
        ),
      );
      setAllCategories((current) =>
        current.map((item) =>
          item.id === updatedCategory.id ? updatedCategory : item,
        ),
      );
      toast.success(
        `Category ${updatedCategory.is_active ? "activated" : "deactivated"}.`,
      );
    } catch (error) {
      toast.error("Could not update category status", { description: error.message });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize your storefront by category and subcategory.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddDialog}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          <ImagePlus size={16} />
          Add category
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Total categories",
            value: pagination.count,
            tone: "text-slate-950",
          },
          {
            label: "Active on page",
            value: activeCategoryCount,
            tone: "text-emerald-700",
          },
          {
            label: "Inactive on page",
            value: inactiveCategoryCount,
            tone: "text-slate-600",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
          >
            <p className="text-sm font-medium text-slate-500">
              {stat.label}
            </p>
            <p className={`text-xl font-semibold ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Category list</h2>
              <p className="text-xs text-slate-500">Manage storefront categories</p>
            </div>
            <div className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {pagination.count} total
            </div>
          </div>

          {isLoading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-slate-500">
              <LoaderCircle className="animate-spin" size={18} />
              Loading categories...
            </div>
          ) : loadError ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <AlertCircle className="text-red-500" size={30} />
              <h3 className="mt-3 font-semibold text-slate-900">Could not load categories</h3>
              <p className="mt-1 text-sm text-slate-500">{loadError}</p>
              <button
                type="button"
                onClick={() => loadCategories()}
                className="mt-4 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Try again
              </button>
            </div>
          ) : categories.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <ShieldCheck className="text-slate-300" size={32} />
              <h3 className="mt-3 font-semibold text-slate-900">No categories yet</h3>
              <p className="mt-1 text-sm text-slate-500">Add your first category to start organizing products.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                      {category.image ? (
                        <img
                          src={getCategoryImageUrl(category.image)}
                          alt={category.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Tag className="text-slate-400" size={20} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{category.name}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {category.parent_name ? `Under ${category.parent_name}` : "Root category"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`hidden rounded-full px-2 py-1 text-[11px] font-medium sm:inline-flex ${
                        category.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {category.is_active ? "Active" : "Inactive"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDialog({ category, mode: "view" })}
                      aria-label={`View ${category.name}`}
                      title="View category"
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-cyan-300 hover:text-cyan-700"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditDialog(category)}
                      aria-label={`Edit ${category.name}`}
                      title="Edit category"
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-cyan-300 hover:text-cyan-700"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(category)}
                      disabled={togglingId === category.id}
                      aria-pressed={category.is_active}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        category.is_active
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                      }`}
                    >
                      {togglingId === category.id
                        ? "Saving..."
                        : category.is_active
                          ? "Deactivate"
                          : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!isLoading && !loadError && pagination.count > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing{" "}
                {(pagination.currentPage - 1) * pageSize + 1}–
                {Math.min(pagination.currentPage * pageSize, pagination.count)}{" "}
                of {pagination.count} categories
              </p>
              <nav
                className="flex items-center gap-2"
                aria-label="Category pagination"
              >
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={!pagination.previous}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>
                <span className="min-w-16 text-center text-xs text-slate-600">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={!pagination.next}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </nav>
            </div>
          )}
      </section>

      {dialog && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-slate-950/45"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDialog();
            }}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-dialog-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            <header className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <FolderTree size={18} />
                </div>
                <div>
                  <h2 id="category-dialog-title" className="text-lg font-semibold text-slate-950">
                    {dialog.mode === "add"
                      ? "Add category"
                      : dialog.mode === "view"
                        ? dialog.category.name
                        : "Edit category"}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {dialog.mode === "add"
                      ? "Create a category for your storefront."
                      : dialog.mode === "view"
                        ? "Category details"
                        : "Update category details."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                aria-label="Close category panel"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </header>

            {dialog.mode === "view" ? (
              <div className="flex-1 space-y-6 overflow-y-auto p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {dialog.category.image ? (
                      <img
                        src={getCategoryImageUrl(dialog.category.image)}
                        alt={dialog.category.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Tag className="text-slate-400" size={24} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-slate-900">
                      {dialog.category.name}
                    </p>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      Slug: {dialog.category.slug}
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        dialog.category.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {dialog.category.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  <div className="flex justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="text-slate-500">Parent category</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {dialog.category.parent_name || "Root category"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="text-slate-500">Subcategories</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {dialog.category.subcategories?.length ?? 0}
                    </dd>
                  </div>
                </dl>

                {dialog.category.subcategories?.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-slate-800">
                      Subcategories
                    </h3>
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {dialog.category.subcategories.map((subcategory) => (
                        <div
                          key={subcategory.id}
                          className="flex items-center justify-between px-4 py-3 text-sm"
                        >
                          <span className="font-medium text-slate-800">
                            {subcategory.name}
                          </span>
                          <span className="text-xs text-slate-500">
                            {subcategory.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => openEditDialog(dialog.category)}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  <Pencil size={16} />
                  Edit category
                </button>
              </div>
            ) : dialog.mode === "add" ? (
              <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
                <div className="flex-1 space-y-5 overflow-y-auto p-5">
                  <div>
                    <label htmlFor="category-name" className="mb-2 block text-sm font-medium text-slate-700">
                      Category name
                    </label>
                    <input
                      id="category-name"
                      type="text"
                      value={form.name}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, name: event.target.value }))
                      }
                      placeholder="e.g. Home Living"
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="category-parent" className="mb-2 block text-sm font-medium text-slate-700">
                      Parent category
                    </label>
                    <select
                      id="category-parent"
                      value={form.parent}
                      disabled={isLoadingParentOptions || Boolean(parentOptionsError)}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, parent: event.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 disabled:bg-slate-50"
                    >
                      <option value="">Root category</option>
                      {parentOptions.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {parentOptionsError && (
                      <p className="mt-1 text-xs text-red-600">
                        Could not load parent categories.{" "}
                        <button
                          type="button"
                          onClick={() => loadParentOptions()}
                          className="font-semibold underline"
                        >
                          Retry
                        </button>
                      </p>
                    )}
                  </div>
                  <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          is_active: event.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                    />
                    Active category
                  </label>
                  <ImageUploadField
                    id="category-image"
                    label="Category image"
                    file={imageFile}
                    onChange={setImageFile}
                  />
                </div>
                <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
                  <button
                    type="button"
                    onClick={closeDialog}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="animate-spin" size={16} />
                        Adding...
                      </>
                    ) : (
                      <>
                        <ImagePlus size={16} />
                        Add category
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleUpdate}>
                <div className="flex-1 space-y-5 overflow-y-auto p-5">
                  <div>
                    <label htmlFor="edit-category-name" className="mb-2 block text-sm font-medium text-slate-700">
                      Category name
                    </label>
                    <input
                      id="edit-category-name"
                      type="text"
                      value={editingForm.name}
                      onChange={(event) =>
                        setEditingForm((current) => ({ ...current, name: event.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-category-parent" className="mb-2 block text-sm font-medium text-slate-700">
                      Parent category
                    </label>
                    <select
                      id="edit-category-parent"
                      value={editingForm.parent}
                      disabled={isLoadingParentOptions || Boolean(parentOptionsError)}
                      onChange={(event) =>
                        setEditingForm((current) => ({
                          ...current,
                          parent: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 disabled:bg-slate-50"
                    >
                      <option value="">Root category</option>
                      {parentOptions.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {parentOptionsError && (
                      <p className="mt-1 text-xs text-red-600">
                        Could not load parent categories.{" "}
                        <button
                          type="button"
                          onClick={() => loadParentOptions()}
                          className="font-semibold underline"
                        >
                          Retry
                        </button>
                      </p>
                    )}
                  </div>
                  <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={editingForm.is_active}
                      onChange={(event) =>
                        setEditingForm((current) => ({
                          ...current,
                          is_active: event.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                    />
                    Active category
                  </label>
                  <ImageUploadField
                    id="edit-category-image"
                    label="Category image"
                    file={editingImage}
                    existingImageUrl={
                      dialog.category.image
                        ? getCategoryImageUrl(dialog.category.image)
                        : ""
                    }
                    onChange={setEditingImage}
                  />
                </div>
                <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
                  <button
                    type="button"
                    onClick={closeDialog}
                    disabled={updatingId === dialog.category.id}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updatingId === dialog.category.id}
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {updatingId === dialog.category.id ? (
                      <>
                        <LoaderCircle className="animate-spin" size={16} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
