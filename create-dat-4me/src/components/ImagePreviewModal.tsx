import { X, Download, ZoomIn } from 'lucide-react';

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageName: string;
  createdAt: string;
  onDownload: () => void;
}

export default function ImagePreviewModal({
  isOpen,
  onClose,
  imageUrl,
  imageName,
  createdAt,
  onDownload
}: ImagePreviewModalProps) {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={handleBackdropClick}
    >
      <div className="relative max-w-6xl max-h-full bg-white dark:bg-slate-900 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/60 to-transparent p-4">
          <div className="flex items-center justify-between">
            <div className="text-white">
              <h3 className="text-lg font-semibold">{imageName}</h3>
              <p className="text-sm text-white/80">
                Created on {new Date(createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onDownload}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm"
                title="Download Image"
              >
                <Download className="h-5 w-5 text-white" />
              </button>
              <button
                onClick={onClose}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm"
                title="Close"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Image */}
        <div className="flex items-center justify-center min-h-[400px] max-h-[80vh] overflow-hidden">
          <img
            src={imageUrl}
            alt={imageName}
            className="max-w-full max-h-full object-contain cursor-zoom-out"
            onClick={onClose}
            style={{
              filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.3))'
            }}
          />
        </div>

        {/* Zoom hint */}
        <div className="absolute bottom-4 left-4 bg-black/60 text-white px-3 py-1 rounded-lg text-sm backdrop-blur-sm">
          <div className="flex items-center gap-1">
            <ZoomIn className="h-4 w-4" />
            Click image or backdrop to close
          </div>
        </div>
      </div>
    </div>
  );
}