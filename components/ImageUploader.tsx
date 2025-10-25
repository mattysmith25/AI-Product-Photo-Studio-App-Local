import React, { useRef } from 'react';
import { UploadIcon } from './IconComponents';

interface ImageUploaderProps {
  label: string;
  onFileChange: (file: File) => void;
  preview: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ label, onFileChange, preview }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileChange(file);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="font-medium text-muted">{label}</label>
      <div
        onClick={handleClick}
        className="w-full h-48 border-2 border-dashed border-border rounded-lg cursor-pointer flex items-center justify-center bg-background/50 hover:border-primary transition-colors duration-200 relative overflow-hidden group"
      >
        <input
          type="file"
          ref={inputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
        />
        {preview ? (
          <img src={`data:image/png;base64,${preview}`} alt={label} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center text-muted flex flex-col items-center gap-2">
            <UploadIcon className="w-8 h-8"/>
            <span>Click to upload</span>
          </div>
        )}
        <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
           <span className="text-white font-semibold">Change Image</span>
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;