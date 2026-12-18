import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import type { Product } from "@/lib/products";
import { removeProductImages, uploadProductImages, type ProductInput } from "@/lib/admin-api";

const inputClassName =
  "mt-2 w-full border border-border bg-background px-3 py-3 text-sm outline-none transition-colors focus:border-field";
const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

type ImageDraft = {
  preview: string;
  url?: string;
  file?: File;
};

export function ProductEditor({
  product,
  onClose,
  onSave,
}: {
  product?: Product;
  onClose: () => void;
  onSave: (input: ProductInput, id?: string) => Promise<void>;
}) {
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [colorway, setColorway] = useState(product?.colorway || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(product?.price ? String(product.price) : "");
  const [currency, setCurrency] = useState(product?.currency || "");
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [swatch, setSwatch] = useState(product?.swatch || "#74745d");
  const [edition, setEdition] = useState(product?.edition || "");
  const [featured, setFeatured] = useState(product?.featured || false);
  const [published, setPublished] = useState(product?.published || false);
  const [images, setImages] = useState<ImageDraft[]>(
    product?.images?.map((url) => ({ url, preview: url })) || []
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const objectUrls = useRef(new Set<string>());
  const dialogRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);
  onCloseRef.current = onClose;
  busyRef.current = busy;

  useEffect(() => {
    const urls = objectUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("button, input, textarea")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busyRef.current) {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])"
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, []);

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files || []);
    const invalid = files.find(
      (file) => !acceptedImageTypes.includes(file.type) || file.size > 8 * 1024 * 1024
    );
    if (invalid) {
      setError(`${invalid.name} must be a JPG, PNG, WebP, or AVIF image under 8 MB.`);
      event.currentTarget.value = "";
      return;
    }
    if (images.length + files.length > 10) {
      setError("A product can have at most 10 images.");
      event.currentTarget.value = "";
      return;
    }

    const drafts = files.map((file) => {
      const preview = URL.createObjectURL(file);
      objectUrls.current.add(preview);
      return { file, preview };
    });
    setImages((current) => [...current, ...drafts]);
    setError(null);
    event.currentTarget.value = "";
  };

  const removeImage = (index: number) => {
    const image = images[index];
    if (image?.file) {
      URL.revokeObjectURL(image.preview);
      objectUrls.current.delete(image.preview);
    }
    setImages((current) => current.filter((_, imageIndex) => imageIndex !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const normalizedName = name.trim();
    const normalizedSlug = slugify(slug || normalizedName);
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    if (!normalizedName || !normalizedSlug || !colorway.trim()) {
      setError("Add a product name, URL slug, and colorway.");
      return;
    }
    if (normalizedSlug.length > 100) {
      setError("The URL slug must be 100 characters or fewer.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Set a confirmed price greater than zero before saving.");
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError("Stock must be a whole number of zero or more.");
      return;
    }
    if (images.length === 0) {
      setError("Upload at least one product image.");
      return;
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      setError("Use a three-letter ISO currency code, such as EGP.");
      return;
    }

    setBusy(true);
    let newlyUploaded: string[] = [];
    try {
      const newFiles = images.flatMap((image) => (image.file ? [image.file] : []));
      newlyUploaded = newFiles.length ? await uploadProductImages(newFiles) : [];
      let uploadIndex = 0;
      const imageUrls = images.map((image) => {
        if (image.url) return image.url;
        const url = newlyUploaded[uploadIndex];
        uploadIndex += 1;
        return url;
      });
      const validImageUrls = imageUrls.filter((url): url is string => Boolean(url));
      if (validImageUrls.length !== imageUrls.length) {
        throw new Error("One or more images did not upload. Please try again.");
      }

      const input: ProductInput = {
        slug: normalizedSlug,
        name: normalizedName,
        colorway: colorway.trim(),
        description: description.trim(),
        price: parsedPrice,
        currency,
        stock: parsedStock,
        image: validImageUrls[0],
        images: validImageUrls,
        swatch,
        edition: edition.trim(),
        featured,
        published,
      };
      await onSave(input, product?.id);
    } catch (saveError) {
      if (newlyUploaded.length) {
        try {
          await removeProductImages(newlyUploaded);
        } catch {
          // Any failed-save uploads are harmless but may need manual storage cleanup.
        }
      }
      setError(saveError instanceof Error ? saveError.message : "Could not save this product.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-sm md:items-center md:p-6">
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-editor-title"
        className="max-h-[95vh] w-full max-w-3xl overflow-y-auto bg-background shadow-2xl"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-4 md:px-8">
          <div>
            <p className="eyebrow text-[9px] text-muted-foreground">Catalog management</p>
            <h2 id="product-editor-title" className="display mt-1 text-2xl">
              {product ? "Edit product" : "Add product"}
            </h2>
          </div>
          <button
            onClick={onClose}
            type="button"
            disabled={busy}
            aria-label="Close editor"
            className="p-2 hover:text-clay"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-7 p-5 md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-xs font-medium">
              Product name
              <input
                className={inputClassName}
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={120}
                required
              />
            </label>
            <label className="text-xs font-medium">
              URL slug
              <input
                className={inputClassName}
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                maxLength={100}
                placeholder="field-camo-trouser"
                onBlur={() => {
                  if (!slug.trim()) setSlug(slugify(name));
                }}
                required
              />
            </label>
            <label className="text-xs font-medium">
              Colorway / product option
              <input
                className={inputClassName}
                value={colorway}
                onChange={(event) => setColorway(event.target.value)}
                maxLength={120}
                placeholder="Enter the confirmed option"
                required
              />
            </label>
            <label className="text-xs font-medium">
              Edition label
              <input
                className={inputClassName}
                value={edition}
                onChange={(event) => setEdition(event.target.value)}
                maxLength={50}
                placeholder="Optional"
              />
            </label>
            <label className="text-xs font-medium">
              Confirmed price
              <div className="mt-2 flex border border-border focus-within:border-field">
                <input
                  className="min-w-0 flex-1 bg-background px-3 py-3 text-sm outline-none"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  required
                />
                <input
                  className="w-20 border-l border-border bg-background px-2 text-center text-xs uppercase outline-none"
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value.toUpperCase())}
                  maxLength={3}
                  placeholder="ISO"
                  aria-label="Currency code"
                  required
                />
              </div>
            </label>
            <label className="text-xs font-medium">
              Available stock
              <input
                className={inputClassName}
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                required
              />
            </label>
            <label className="text-xs font-medium">
              Color swatch
              <div className="mt-2 flex h-11 items-center gap-3 border border-border px-3">
                <input
                  type="color"
                  value={swatch}
                  onChange={(event) => setSwatch(event.target.value)}
                  className="h-7 w-9 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-xs uppercase text-muted-foreground">{swatch}</span>
              </div>
            </label>
          </div>

          <label className="block text-xs font-medium">
            Product description
            <textarea
              className={`${inputClassName} min-h-28 resize-y`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={3000}
              placeholder="Enter accurate product details, materials, and care information."
            />
          </label>

          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium">Product images</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPG, PNG, WebP, or AVIF · up to 8 MB each · maximum 10. First image is the cover.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 border border-border px-3 py-2 eyebrow text-[9px] hover:border-field">
                <ImagePlus className="h-4 w-4" />
                Upload images
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  className="sr-only"
                  onChange={handleFiles}
                />
              </label>
            </div>
            {images.length > 0 ? (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {images.map((image, index) => (
                  <div
                    key={`${image.preview}-${index}`}
                    className="relative aspect-[4/5] overflow-hidden bg-secondary"
                  >
                    <img
                      src={image.preview}
                      alt={`Product image ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute bottom-1 left-1 bg-background/90 px-1.5 py-1 text-[8px] uppercase tracking-wider">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-1 top-1 grid h-7 w-7 place-items-center bg-background/90 hover:text-clay"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 grid min-h-36 place-items-center border border-dashed border-border text-sm text-muted-foreground">
                Upload at least one product image.
              </div>
            )}
            <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
              Images removed from a listing remain in storage so past order records keep their
              photos.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-4 border-t border-border pt-5">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="accent-field"
              />
              Feature on Home
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(event) => setPublished(event.target.checked)}
                className="accent-field"
              />
              Publish in Shop
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-5 py-3 eyebrow text-[10px] text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="bg-field px-6 py-3 eyebrow text-[10px] text-background transition-opacity hover:opacity-85 disabled:opacity-50"
            >
              {busy ? "Saving…" : product ? "Save changes" : "Create product"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
