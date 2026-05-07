import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, X, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../AuthContext';

interface ProfilePhotoUploadProps {
  currentPhotoURL?: string | null;
  onUploadSuccess: (url: string) => void;
  t: (pt: string, es: string) => string;
}

export const ProfilePhotoUpload: React.FC<ProfilePhotoUploadProps> = ({ 
  currentPhotoURL, 
  onUploadSuccess,
  t 
}) => {
  const { uploadProfilePhoto, uploadProgress } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
        alert(t('Por favor, selecione uma imagem.', 'Por favor, selecione uma imagem.'));
        return;
    }

    const url = URL.createObjectURL(file);
    setPreview({ file, url });
    
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!preview) return;

    setIsUploading(true);
    try {
      const url = await uploadProfilePhoto(preview.file);
      onUploadSuccess(url);
      setPreview(null);
    } catch (error) {
      console.error("Error uploading profile photo:", error);
      alert(t('Erro ao carregar foto.', 'Error al cargar la foto.'));
    } finally {
      setIsUploading(false);
    }
  };

  const cancelPreview = () => {
    if (preview) {
      URL.revokeObjectURL(preview.url);
      setPreview(null);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative group">
        <div className="w-32 h-32 rounded-full border-4 border-incendeia-red p-1 bg-zinc-900 shadow-[0_0_20px_rgba(204,0,0,0.3)] overflow-hidden relative">
          <img 
            src={preview?.url || currentPhotoURL || "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y"} 
            alt="Profile" 
            className="w-full h-full rounded-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Uploading Overlay */}
          <AnimatePresence>
            {isUploading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-20"
              >
                <Loader2 className="w-8 h-8 text-incendeia-orange animate-spin mb-2" />
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-1 max-w-[80%]">
                  <motion.div 
                    className="h-full bg-incendeia-orange"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <span className="text-white text-[10px] font-bold mt-2 font-mono">{Math.round(uploadProgress)}%</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Change Icon Button (Hidden when previewing or uploading) */}
        {!preview && !isUploading && (
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 p-2 bg-incendeia-red text-white rounded-full shadow-lg hover:bg-red-700 transition-all border-2 border-zinc-900 translate-x-1/4 translate-y-1/4 z-10"
          >
            <Camera className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Action Buttons for Preview */}
      <AnimatePresence>
        {preview && !isUploading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex gap-3 mt-2"
          >
            <button 
              onClick={handleUpload}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-green-700 transition-all shadow-[0_5px_15px_rgba(22,163,74,0.3)]"
            >
              <Check className="w-4 h-4" />
              {t('Confirmar', 'Confirmar')}
            </button>
            <button 
              onClick={cancelPreview}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-800 text-zinc-400 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-zinc-700 transition-all"
            >
              <X className="w-4 h-4" />
              {t('Cancelar', 'Cancelar')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileSelect} 
        className="hidden" 
        accept="image/*"
      />

      {!preview && !isUploading && (
        <button 
            onClick={() => fileInputRef.current?.click()}
            className="text-[10px] text-zinc-500 uppercase font-black-ops tracking-widest hover:text-incendeia-red transition-colors"
        >
            {t('Alterar foto de perfil', 'Cambiar foto de perfil')}
        </button>
      )}
    </div>
  );
};
