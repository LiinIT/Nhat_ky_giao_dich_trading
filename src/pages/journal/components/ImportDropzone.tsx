import { useState, type ChangeEvent, type DragEvent } from 'react';
import { Loader2, UploadCloud } from 'lucide-react';
import { ACCEPTED_IMPORT_EXTENSIONS, loadImportFile, type LoadedImportFile } from '../../../utils/importFile';
import { log } from '../../../lib/logger';

interface ImportDropzoneProps {
  onLoaded: (file: LoadedImportFile | null) => void;
}

export function ImportDropzone({ onLoaded }: ImportDropzoneProps) {
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setIsLoading(true);
    try {
      const loaded = await loadImportFile(file);
      log.i(`[ImportDropzone] ${file.name} → ${loaded.source}/${loaded.format}, ${loaded.rows.length} rows`);
      onLoaded(loaded);
    } catch (loadError) {
      log.w('[ImportDropzone] load failed', loadError);
      setError(loadError instanceof Error ? loadError.message : 'Không đọc được file');
      onLoaded(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
          isDragging ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/60 hover:bg-accent/5'
        }`}
      >
        {isLoading ? <Loader2 className="h-8 w-8 animate-spin text-accent" /> : <UploadCloud className="h-8 w-8 text-accent" />}
        <span className="font-medium">{fileName || 'Kéo thả hoặc chọn file'}</span>
        <span className="text-xs text-muted">Báo cáo MT5 (.html, .xlsx) · Nhật ký (.xlsx, .csv, .tsv, .txt)</span>
        <input
          type="file"
          accept={ACCEPTED_IMPORT_EXTENSIONS}
          className="hidden"
          onChange={(event: ChangeEvent<HTMLInputElement>) => handleFile(event.target.files?.[0])}
        />
      </label>
      {error && <p className="mt-2 text-xs text-loss">{error}</p>}
    </div>
  );
}
