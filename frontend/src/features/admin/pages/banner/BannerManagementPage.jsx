import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Eye,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ImageUploadField from "../../components/ImageUploadField";
import {
  createBanner,
  deleteBanner,
  getBannerPage,
  updateBanner,
} from "../../api/bannerApi";
import { getCategories } from "../../api/categoryApi";
import { getBannerImageUrl } from "../../../banner/api/bannerApi";
import AdminPagination from "../../components/AdminPagination";

const BANNER_PAGE_SIZE = 50;

const emptyForm = {
  category: "",
  eyebrow: "",
  title: "",
  highlight: "",
  description: "",
  image_alt: "",
  action_text: "",
  target_url: "",
  is_active: true,
  display_order: 0,
  start_date: "",
  end_date: "",
};

const toDateTimeInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

const toDateTimeValue = (value) =>
  value ? new Date(value).toISOString() : "";

const getFormValues = (banner) => ({
  category: String(banner.category ?? ""),
  eyebrow: banner.eyebrow || "",
  title: banner.title || "",
  highlight: banner.highlight || "",
  description: banner.description || "",
  image_alt: banner.image_alt || "",
  action_text: banner.action_text || "",
  target_url: banner.target_url || "",
  is_active: banner.is_active,
  display_order: banner.display_order ?? 0,
  start_date: toDateTimeInput(banner.start_date),
  end_date: toDateTimeInput(banner.end_date),
});

const formatBannerDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const getCategoryName = (banner, categories) => {
  if (banner.category === null || banner.category === undefined || banner.category === "") {
    return "Storewide";
  }

  return (
    categories.find(
      (category) =>
        String(category.id) === String(banner.category) ||
        category.slug === banner.category ||
        category.name === banner.category,
    )?.name || String(banner.category)
  );
};

function BannerDetailsPanel({ banner, categoryName, onClose, onEdit, onDelete }) {
  return (
    <>
      <button
        type="button"
        aria-label="Close banner details"
        onClick={onClose}
        className="fixed inset-0 z-40 cursor-default bg-slate-950/35"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="banner-details-title"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-slate-200 px-5 py-5 sm:px-7">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Banner details
            </p>
            <h2
              id="banner-details-title"
              className="mt-1 truncate text-xl font-semibold text-slate-950"
            >
              {banner.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close banner details"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
          <img
            src={getBannerImageUrl(banner.image)}
            alt={banner.image_alt || banner.title}
            className="aspect-[16/7] w-full rounded-xl bg-slate-100 object-cover"
          />

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                banner.is_active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {banner.is_active ? "Active" : "Inactive"}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {categoryName}
            </span>
          </div>

          {banner.eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              {banner.eyebrow}
            </p>
          )}
          <section>
            <h3 className="text-lg font-semibold text-slate-950">
              {banner.title}
              {banner.highlight && (
                <span className="ml-1 text-slate-500">{banner.highlight}</span>
              )}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {banner.description || "No description provided."}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CalendarDays size={16} className="text-slate-500" />
              Schedule and placement
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Starts</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {formatBannerDate(banner.start_date) || "Immediately"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Ends</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {formatBannerDate(banner.end_date) || "No end date"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Display order</dt>
                <dd className="mt-1 font-medium text-slate-800">{banner.display_order}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Button</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {banner.action_text || "Not set"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Target URL</dt>
                <dd className="mt-1 break-all font-medium text-slate-800">
                  {banner.target_url || "Not set"}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <footer className="flex gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Pencil size={15} />
            Update banner
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-rose-200 px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
          >
            <Trash2 size={15} />
            Delete
          </button>
        </footer>
      </aside>
    </>
  );
}

export default function BannerManagementPage() {
  const [banners, setBanners] = useState([]);
  const [totalBanners, setTotalBanners] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [categoryLoadError, setCategoryLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [dialog, setDialog] = useState(null);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadBanners = useCallback(async ({ signal, page = currentPage } = {}) => {
    setIsLoading(true);
    setLoadError("");

    try {
      const data = await getBannerPage({ page, signal });
      if (!signal?.aborted) {
        const results = Array.isArray(data) ? data : data.results || [];
        setBanners(results);
        setTotalBanners(data.count ?? results.length);
      }
    } catch (error) {
      if (!signal?.aborted) setLoadError(error.message);
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    const controller = new AbortController();
    loadBanners({ signal: controller.signal });
    return () => controller.abort();
  }, [currentPage, loadBanners]);

  useEffect(() => {
    const controller = new AbortController();
    getCategories({ includeInactive: true, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setCategories(data.filter((category) => !category.parent));
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setCategoryLoadError(error.message);
      });

    return () => controller.abort();
  }, []);

  const openCreateDialog = () => {
    setForm(emptyForm);
    setImageFile(null);
    setDialog({ mode: "create", banner: null });
  };

  const openEditDialog = (banner) => {
    setSelectedBanner(null);
    setForm(getFormValues(banner));
    setImageFile(null);
    setDialog({ mode: "edit", banner });
  };

  const closeDialog = () => {
    setDialog(null);
    setForm(emptyForm);
    setImageFile(null);
  };

  const openBannerDetails = (banner) => setSelectedBanner(banner);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const values = {
      ...form,
      eyebrow: form.eyebrow.trim(),
      title: form.title.trim(),
      highlight: form.highlight.trim(),
      description: form.description.trim(),
      image_alt: form.image_alt.trim(),
      action_text: form.action_text.trim(),
      target_url: form.target_url.trim(),
      display_order: String(Number(form.display_order) || 0),
      start_date: toDateTimeValue(form.start_date),
      end_date: toDateTimeValue(form.end_date),
      image: imageFile,
    };

    if (!values.title || !values.action_text || !values.target_url) {
      toast.error("Title, action text, and target URL are required.");
      return;
    }
    if (dialog.mode === "create" && !imageFile) {
      toast.error("Choose an image for the banner.");
      return;
    }
    if (
      values.start_date &&
      values.end_date &&
      new Date(values.start_date) > new Date(values.end_date)
    ) {
      toast.error("The end date must be after the start date.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (dialog.mode === "create") {
        await createBanner(values);
        toast.success("Banner created.");
      } else {
        setUpdatingId(dialog.banner.id);
        await updateBanner(dialog.banner.id, values);
        toast.success("Banner updated.");
      }
      closeDialog();
      await loadBanners();
    } catch (error) {
      toast.error(`Could not ${dialog.mode === "create" ? "create" : "update"} banner`, {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
      setUpdatingId(null);
    }
  };

  const handleToggleActive = async (banner) => {
    setUpdatingId(banner.id);
    try {
      const updatedBanner = await updateBanner(banner.id, {
        is_active: !banner.is_active,
      });
      setBanners((current) =>
        current.map((item) => (item.id === updatedBanner.id ? updatedBanner : item)),
      );
      toast.success(`Banner ${updatedBanner.is_active ? "activated" : "deactivated"}.`);
    } catch (error) {
      toast.error("Could not update banner status", { description: error.message });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (banner) => {
    if (!window.confirm(`Delete "${banner.title}"? This cannot be undone.`)) return;

    setDeletingId(banner.id);
    try {
      await deleteBanner(banner.id);
      setBanners((current) => current.filter((item) => item.id !== banner.id));
      setTotalBanners((count) => Math.max(0, count - 1));
      setSelectedBanner((current) => (current?.id === banner.id ? null : current));
      toast.success("Banner deleted.");
      if (banners.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        loadBanners();
      }
    } catch (error) {
      toast.error("Could not delete banner", { description: error.message });
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = banners.filter((banner) => banner.is_active).length;
  const totalPages = Math.max(1, Math.ceil(totalBanners / BANNER_PAGE_SIZE));

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Storefront content
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
            Banners
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Create and schedule the promotions shown on your storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateDialog}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Plus size={16} />
          Add banner
        </button>
      </header>

      <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
        {[
          { label: "Total banners", value: totalBanners, tone: "text-slate-950" },
          { label: "Active on page", value: activeCount, tone: "text-emerald-700" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-[145px] flex-1 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3"
          >
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className={`text-base font-semibold ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-4">
          <h2 className="text-base font-semibold text-slate-900">Banner list</h2>
          <p className="mt-1 text-sm text-slate-500">
            Active banners are displayed when their schedule is valid.
          </p>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-slate-500">
            <LoaderCircle className="animate-spin" size={18} />
            Loading banners...
          </div>
        ) : loadError ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle className="text-red-500" size={30} />
            <h2 className="mt-3 font-semibold text-slate-900">Could not load banners</h2>
            <p className="mt-1 text-sm text-slate-500">{loadError}</p>
            <button
              type="button"
              onClick={() => loadBanners()}
              className="mt-4 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Try again
            </button>
          </div>
        ) : banners.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <ImagePlus className="text-slate-300" size={32} />
            <h2 className="mt-3 font-semibold text-slate-900">No banners yet</h2>
            <p className="mt-1 text-sm text-slate-500">
              Add a banner to promote a collection or offer.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Banner</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Schedule</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {banners.map((banner) => (
                  <tr key={banner.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex min-w-56 items-center gap-3">
                        <img
                          src={getBannerImageUrl(banner.image)}
                          alt={banner.image_alt || banner.title}
                          className="h-12 w-20 shrink-0 rounded-lg bg-slate-100 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {banner.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {banner.eyebrow || banner.description || banner.target_url}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {getCategoryName(banner, categories)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {banner.display_order}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {banner.start_date || banner.end_date ? (
                        <div className="space-y-0.5">
                          <p>{formatBannerDate(banner.start_date) || "Immediately"}</p>
                          <p className="text-slate-400">
                            to {formatBannerDate(banner.end_date) || "No end date"}
                          </p>
                        </div>
                      ) : (
                        "Always on"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(banner)}
                        disabled={updatingId === banner.id}
                        aria-pressed={banner.is_active}
                        aria-label={`${banner.is_active ? "Deactivate" : "Activate"} ${banner.title}`}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          banner.is_active
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {updatingId === banner.id && (
                          <LoaderCircle className="animate-spin" size={13} />
                        )}
                        {banner.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openBannerDetails(banner)}
                          aria-label={`View ${banner.title}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditDialog(banner)}
                          aria-label={`Update ${banner.title}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <Pencil size={14} />
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(banner)}
                          disabled={deletingId === banner.id}
                          aria-label={`Delete ${banner.title}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-2.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingId === banner.id ? (
                            <LoaderCircle className="animate-spin" size={14} />
                          ) : (
                            <Trash2 size={14} />
                          )}
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!isLoading && !loadError && totalBanners > 0 && (
          <AdminPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalBanners}
            pageSize={BANNER_PAGE_SIZE}
            itemLabel="banners"
            onPageChange={setCurrentPage}
          />
        )}
      </section>

      {selectedBanner && (
        <BannerDetailsPanel
          banner={selectedBanner}
          categoryName={getCategoryName(selectedBanner, categories)}
          onClose={() => setSelectedBanner(null)}
          onEdit={() => openEditDialog(selectedBanner)}
          onDelete={() => handleDelete(selectedBanner)}
        />
      )}

      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="banner-dialog-title"
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">
                  {dialog.mode === "create" ? "New promotion" : "Update promotion"}
                </p>
                <h2 id="banner-dialog-title" className="mt-2 text-2xl font-bold text-slate-950">
                  {dialog.mode === "create" ? "Add banner" : dialog.banner.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                aria-label="Close banner form"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form className="space-y-5 p-6" onSubmit={handleSubmit}>
              <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_8rem]">
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["eyebrow", "Eyebrow", false],
                    ["title", "Title", true],
                    ["highlight", "Highlighted title", false],
                    ["action_text", "Button text", true],
                    ["target_url", "Target URL", true],
                    ["image_alt", "Image description", false],
                  ].map(([name, label, required]) => (
                    <label key={name} className="text-sm font-medium text-slate-700">
                      {label}{required && " *"}
                      <input
                        type="text"
                        required={required}
                        value={form[name]}
                        onChange={(event) =>
                          setForm((current) => ({ ...current, [name]: event.target.value }))
                        }
                        className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                      />
                    </label>
                  ))}
                  <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                    Category
                    <select
                      value={form.category}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          category: event.target.value,
                        }))
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                    >
                      <option value="">Storewide (no category)</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {categoryLoadError && (
                      <span className="mt-1 block text-xs font-normal text-red-600">
                        Could not load categories: {categoryLoadError}
                      </span>
                    )}
                  </label>
                  <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                    Description
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, description: event.target.value }))
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                    />
                  </label>
                </div>
                <ImageUploadField
                  id="banner-image"
                  label="Banner image"
                  file={imageFile}
                  existingImageUrl={
                    dialog.banner ? getBannerImageUrl(dialog.banner.image) : ""
                  }
                  onChange={setImageFile}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-sm font-medium text-slate-700">
                  Display order
                  <input
                    type="number"
                    min="0"
                    value={form.display_order}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, display_order: event.target.value }))
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Starts at
                  <input
                    type="datetime-local"
                    value={form.start_date}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, start_date: event.target.value }))
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Ends at
                  <input
                    type="datetime-local"
                    value={form.end_date}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, end_date: event.target.value }))
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                  />
                </label>
              </div>

              <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, is_active: event.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                />
                Banner is active
              </label>

              <button
                type="submit"
                disabled={isSubmitting || (dialog.mode === "edit" && updatingId === dialog.banner.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="animate-spin" size={16} />
                    Saving...
                  </>
                ) : (
                  dialog.mode === "create" ? "Create banner" : "Save changes"
                )}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
