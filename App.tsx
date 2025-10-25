import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { generateImage, describeImageStyle } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { AspectRatio, CameraPerspective, LightingStyle } from './types';
import { ASPECT_RATIOS, LIGHTING_STYLES, CAMERA_PERSPECTIVES } from './constants';

import ImageUploader from './components/ImageUploader';
import SelectInput from './components/SelectInput';
import Spinner from './components/Spinner';
import { SparklesIcon, PhotoIcon, PaletteIcon, TextIcon, WandIcon, RefreshIcon } from './components/IconComponents';

export default function App() {
  const [productImage, setProductImage] = useState<string | null>(null);
  const [productImageFile, setProductImageFile] = useState<File | null>(null);
  const [styleRefImage, setStyleRefImage] = useState<string | null>(null);
  const [styleRefImageFile, setStyleRefImageFile] = useState<File | null>(null);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [lightingStyle, setLightingStyle] = useState<LightingStyle>(LightingStyle.STUDIO);
  const [cameraPerspective, setCameraPerspective] = useState<CameraPerspective>(CameraPerspective.FRONT_VIEW);
  
  const [prompt, setPrompt] = useState<string>('');
  const [styleDescription, setStyleDescription] = useState<string | null>(null);
  const [isDescribingStyle, setIsDescribingStyle] = useState<boolean>(false);
  const [isPromptManuallyEdited, setIsPromptManuallyEdited] = useState<boolean>(false);

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generatePromptFromSelections = useCallback(() => {
    let generatedPrompt = `A professional, high-resolution product photograph of the subject. The image should be in a ${aspectRatio} aspect ratio. `;
    generatedPrompt += `The lighting is crucial: it must be a classic ${lightingStyle} setup. `;
    generatedPrompt += `The camera perspective should be a clean ${cameraPerspective}. `;

    if (styleRefImage && styleDescription) {
      generatedPrompt += `The overall aesthetic, color palette, and mood should match the following description, which was derived from a style reference image: ${styleDescription}`;
    } else if (styleRefImage && !styleDescription) {
      return;
    } else {
      generatedPrompt += `The overall aesthetic should be modern, clean, and minimalist, focusing entirely on the product.`;
    }
    setPrompt(generatedPrompt);
  }, [aspectRatio, lightingStyle, cameraPerspective, styleRefImage, styleDescription]);

  useEffect(() => {
    if (!isDescribingStyle && !isPromptManuallyEdited) {
      generatePromptFromSelections();
    }
  }, [generatePromptFromSelections, isDescribingStyle, isPromptManuallyEdited]);

  const handleProductImageChange = async (file: File) => {
    setProductImageFile(file);
    const base64 = await fileToBase64(file);
    setProductImage(base64);
  };

  const handleStyleRefImageChange = async (file: File) => {
    setStyleRefImageFile(file);
    const base64 = await fileToBase64(file);
    setStyleRefImage(base64);
    
    setIsPromptManuallyEdited(false); // Reset manual edit state
    setIsDescribingStyle(true);
    setStyleDescription(null);
    setError(null);
    setPrompt("✨ Analyzing style reference image...");

    try {
      const description = await describeImageStyle(file);
      setStyleDescription(description);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? `Failed to analyze style: ${err.message}` : 'An unknown error occurred during style analysis.';
      setError(errorMessage);
      setPrompt(errorMessage + " Please try another image or write a manual prompt.");
    } finally {
      setIsDescribingStyle(false);
    }
  };
  
  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    if (!isPromptManuallyEdited) {
      setIsPromptManuallyEdited(true);
    }
  };

  const handleRegeneratePrompt = () => {
    setIsPromptManuallyEdited(false);
    generatePromptFromSelections();
  };

  const handleGenerateClick = async () => {
    if (!productImageFile || !prompt) {
      setError("Please upload a product image and ensure there's a prompt.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateImage(productImageFile, prompt);
      setGeneratedImage(`data:image/png;base64,${result}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-purple-900/20 to-background text-light font-sans">
      <header className="py-4 px-8 border-b border-border backdrop-blur-sm bg-background/50 sticky top-0 z-10">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <SparklesIcon className="w-8 h-8 text-primary" />
                <div>
                    <h1 className="text-xl font-bold">AI Product Photo Studio</h1>
                    <p className="text-muted text-sm">Custom Product Placement Client App</p>
                </div>
            </div>
        </div>
      </header>
      
      <main className="p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Controls Column */}
          <div className="flex flex-col gap-6 bg-surface p-6 rounded-2xl border border-border backdrop-blur-xl">
            {/* Step 1 */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/20 text-primary p-2 rounded-lg"><PhotoIcon className="w-6 h-6"/></div>
                    <h2 className="text-xl font-semibold">Upload Images</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUploader label="Product Photo" onFileChange={handleProductImageChange} preview={productImage} />
                <ImageUploader label="Style Reference (Optional)" onFileChange={handleStyleRefImageChange} preview={styleRefImage} />
                </div>
            </div>

            <div className="w-full h-[1px] bg-border my-2"></div>

            {/* Step 2 */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/20 text-primary p-2 rounded-lg"><PaletteIcon className="w-6 h-6"/></div>
                    <h2 className="text-xl font-semibold">Define Your Style</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SelectInput label="Aspect Ratio" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)} options={ASPECT_RATIOS} />
                <SelectInput label="Lighting Style" value={lightingStyle} onChange={(e) => setLightingStyle(e.target.value as LightingStyle)} options={LIGHTING_STYLES} />
                <SelectInput label="Camera Perspective" value={cameraPerspective} onChange={(e) => setCameraPerspective(e.target.value as CameraPerspective)} options={CAMERA_PERSPECTIVES} />
                </div>
            </div>

            <div className="w-full h-[1px] bg-border my-2"></div>
            
            {/* Step 3 */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/20 text-primary p-2 rounded-lg"><TextIcon className="w-6 h-6"/></div>
                        <h2 className="text-xl font-semibold">Generated Prompt</h2>
                    </div>
                    <button
                        onClick={handleRegeneratePrompt}
                        disabled={isDescribingStyle}
                        className="flex items-center gap-1.5 text-sm text-secondary hover:underline disabled:text-muted disabled:cursor-not-allowed transition-colors"
                        title="Reset prompt based on current style selections"
                    >
                        <RefreshIcon className="w-4 h-4" />
                        <span>Regenerate</span>
                    </button>
                </div>
                <textarea
                onChange={handlePromptChange}
                value={prompt}
                className="w-full h-32 p-3 bg-background/50 border border-border rounded-lg resize-none focus:ring-2 focus:ring-primary focus:outline-none transition-shadow duration-200"
                placeholder="Your generated prompt will appear here..."
                />
            </div>
            
            <button
              onClick={handleGenerateClick}
              disabled={isLoading || isDescribingStyle || !productImage}
              className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-hover transition-all duration-300 flex items-center justify-center gap-2 disabled:bg-muted disabled:cursor-not-allowed disabled:shadow-none shadow-lg shadow-primary/30 hover:shadow-glow-primary"
            >
              {isLoading ? 'Generating...' : <><WandIcon className="w-5 h-5" /> Generate Image</>}
            </button>
            {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
          </div>

          {/* Output Column */}
          <div className="flex flex-col gap-4 bg-surface p-6 rounded-2xl border border-border backdrop-blur-xl sticky top-24">
            <div className="flex items-center gap-3">
                <div className="bg-secondary/20 text-secondary p-2 rounded-lg"><SparklesIcon className="w-6 h-6"/></div>
                <h2 className="text-xl font-semibold">Your Masterpiece</h2>
            </div>
            <div className="w-full aspect-square bg-background/50 rounded-lg flex items-center justify-center border border-border relative overflow-hidden">
              {isLoading ? (
                <Spinner />
              ) : generatedImage ? (
                <img src={generatedImage} alt="Generated product" className="w-full h-full object-contain rounded-lg" />
              ) : (
                <div className="text-center text-muted flex flex-col items-center gap-4">
                  <PhotoIcon className="w-16 h-16 opacity-50" />
                  <span>Your generated image will appear here.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}