
'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RotateCcw, RotateCw } from 'lucide-react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';

import 'react-image-crop/dist/ReactCrop.css';

interface ImageEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
  onSave: (newSrc: string) => void;
}

// Function to apply edits (resize, rotate, crop) to an image via canvas
async function applyEdits(
  imageSrc: string,
  rotation: number,
  resize: { width: number; height: number },
  crop: Crop | null
): Promise<string> {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => {
    image.onload = resolve;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  const rotated = Math.abs(rotation) === 90 || Math.abs(rotation) === 270;
  const originalWidth = rotated ? image.height : image.width;
  const originalHeight = rotated ? image.width : image.height;
  
  let drawWidth = originalWidth;
  let drawHeight = originalHeight;

  if (resize.width && resize.height) {
    drawWidth = resize.width;
    drawHeight = resize.height;
  } else if (resize.width) {
    drawWidth = resize.width;
    drawHeight = (originalHeight * resize.width) / originalWidth;
  } else if (resize.height) {
    drawHeight = resize.height;
    drawWidth = (originalWidth * resize.height) / originalHeight;
  }
  
  canvas.width = drawWidth;
  canvas.height = drawHeight;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform

  const croppedCanvas = document.createElement('canvas');
  const croppedCtx = croppedCanvas.getContext('2d');
  if (!croppedCtx) throw new Error('Could not get cropped canvas context');

  if (crop && crop.width > 0 && crop.height > 0) {
    const scaleX = drawWidth / originalWidth;
    const scaleY = drawHeight / originalHeight;

    const cropX = crop.x * scaleX;
    const cropY = crop.y * scaleY;
    const cropWidth = crop.width * scaleX;
    const cropHeight = crop.height * scaleY;

    croppedCanvas.width = cropWidth;
    croppedCanvas.height = cropHeight;
    croppedCtx.drawImage(
      canvas,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );
    return croppedCanvas.toDataURL('image/png');
  }

  return canvas.toDataURL('image/png');
}


export function ImageEditorModal({ isOpen, onClose, src, onSave }: ImageEditorModalProps) {
  const [rotation, setRotation] = useState(0);
  const [resize, setResize] = useState<{ width: number | string; height: number | string }>({ width: '', height: '' });
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<Crop>();
  const imgRef = useRef<HTMLImageElement>(null);
  
  const handleRotate = (degrees: number) => {
    setRotation((prev) => (prev + degrees) % 360);
  };
  
  const handleSave = async () => {
    const finalCrop = completedCrop?.width && completedCrop.height ? completedCrop : null;
    const finalResize = { 
        width: typeof resize.width === 'string' ? parseInt(resize.width, 10) : resize.width,
        height: typeof resize.height === 'string' ? parseInt(resize.height, 10) : resize.height,
    };
    
    const newSrc = await applyEdits(src, rotation, finalResize, finalCrop);
    onSave(newSrc);
    onClose();
  };

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    setResize({ width, height });
    setCrop(
      centerCrop(
        makeAspectCrop(
          {
            unit: '%',
            width: 100,
          },
          1,
          width,
          height,
        ),
        width,
        height,
      ),
    )
  }

  useEffect(() => {
    if (isOpen) {
        setRotation(0);
        setResize({ width: '', height: '' });
        setCrop(undefined);
        setCompletedCrop(undefined);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Edit Image</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-[2fr,1fr] gap-8 max-h-[70vh]">
            <div className="bg-muted rounded-md flex items-center justify-center overflow-auto p-4">
                <ReactCrop
                    crop={crop}
                    onChange={c => setCrop(c)}
                    onComplete={(c) => setCompletedCrop(c)}
                >
                    <img 
                        ref={imgRef}
                        src={src} 
                        alt="Image preview"
                        style={{ transform: `rotate(${rotation}deg)` }}
                        onLoad={onImageLoad}
                    />
                </ReactCrop>
            </div>
            
            <div className="space-y-6">
                <Tabs defaultValue="resize" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="resize">Resize & Rotate</TabsTrigger>
                        <TabsTrigger value="crop" onClick={() => setCrop(undefined)}>Crop</TabsTrigger>
                    </TabsList>
                    <TabsContent value="resize" className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label>Resize</Label>
                            <div className="flex items-center gap-2">
                                <Input 
                                    type="number" 
                                    placeholder="Width" 
                                    value={resize.width}
                                    onChange={(e) => setResize(r => ({...r, width: e.target.value}))}
                                />
                                <span>x</span>
                                <Input 
                                    type="number" 
                                    placeholder="Height" 
                                    value={resize.height}
                                    onChange={(e) => setResize(r => ({...r, height: e.target.value}))}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Rotate</Label>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => handleRotate(-90)}><RotateCcw className="mr-2"/>-90°</Button>
                                <Button variant="outline" onClick={() => handleRotate(90)}><RotateCw className="mr-2"/>+90°</Button>
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="crop" className="pt-4">
                        <p className="text-sm text-muted-foreground">Drag on the image to select a crop area. The crop is applied after any resize or rotation.</p>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
        
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSave}>Apply Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
