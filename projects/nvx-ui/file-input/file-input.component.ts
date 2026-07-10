import { Component, input, signal, forwardRef, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideUpload, LucideX, LucideImage } from '@lucide/angular';
import { CvaBase, TranslationService } from 'nvx-ui/core';

@Component({
  selector: 'app-file-input',
  standalone: true,
  imports: [LucideUpload, LucideX, LucideImage],
  templateUrl: './file-input.component.html',
  styleUrl: './file-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FileInputComponent), multi: true },
  ],
})
export class FileInputComponent extends CvaBase<File | null> {
  protected readonly t = inject(TranslationService);

  /** Comma-separated list of accepted MIME types (maps to the native `<input accept>` attribute). */
  readonly accept = input<string>();

  /** Auto-generated unique id for the hidden file input element. */
  readonly inputId = CvaBase.nextId('file');

  /** The current file value, or null when no file is selected. */
  readonly value = signal<File | null>(null);

  /** Whether a drag operation is currently hovering over the drop zone. */
  readonly dragOver = signal(false);

  /** Data URL for previewing an image file, or null for non-image files. */
  readonly previewUrl = signal<string | null>(null);

  /** The name of the selected file, or an empty string. */
  readonly fileName = computed(() => this.value()?.name ?? '');

  /** Human-readable file size (B, KB, or MB). */
  readonly fileSize = computed(() => {
    const f = this.value();
    if (!f) return '';
    const bytes = f.size;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  });

  /** Whether the `accept` filter restricts to image types only. */
  readonly isImageOnly = computed(() => {
    const a = this.accept();
    return !!a && a.startsWith('image/');
  });

  /**
   * Writes a file value to the control (called by the CVA API). Clears any existing preview.
   * @param v The file to write, or null.
   */
  override writeValue(v: File | null): void {
    this.value.set(v ?? null);
    this.previewUrl.set(null);
  }

  /**
   * Stores the selected file, propagates the change, and loads a preview URL for images.
   * @param f The file to store.
   */
  private setFile(f: File): void {
    this.value.set(f);
    this.onChange(f);
    this.onTouched();

    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => this.previewUrl.set(reader.result as string);
      reader.readAsDataURL(f);
    } else {
      this.previewUrl.set(null);
    }
  }

  /**
   * Handles the native `<input type="file">` change event.
   * @param event The change event.
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const f = input.files?.[0];
    if (f) this.setFile(f);
  }

  /**
   * Handles the `dragover` event on the drop zone. Prevents default and sets the drag-over visual state.
   * @param event The drag event.
   */
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (this.disabled()) return;
    this.dragOver.set(true);
  }

  /**
   * Handles the `dragleave` event on the drop zone. Resets the drag-over visual state.
   * @param event The drag event.
   */
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
  }

  /**
   * Handles the `drop` event on the drop zone. Reads the first dropped file and stores it.
   * @param event The drag event.
   */
  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    if (this.disabled()) return;
    const f = event.dataTransfer?.files?.[0];
    if (f) this.setFile(f);
  }

  /**
   * Removes the current file, clears the preview, and notifies the form control.
   * @param event The mouse event (stopped from propagating to prevent re-triggering the file dialog).
   */
  removeFile(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set(null);
    this.previewUrl.set(null);
    this.onChange(null);
    this.onTouched();
  }
}

